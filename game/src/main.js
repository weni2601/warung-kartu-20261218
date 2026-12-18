// main.js — pengendali WARUNG KARTU: layar judul/album/bantuan, input
// mouse+keyboard, mode demo autopilot (?demo=<seed>) dan panggung
// screenshot (?shot=cover|table|collection|win|loss), semua render asli.

import { CARD_BY_ID } from './cards-72.js';
import {
  newGame, playCard, endTurn, chooseReward, chooseThin, chooseUpgrade,
  startCity, runAutopilot, needsTarget,
} from './engine-deckbuilder.js';
import { drawScene, hitRegions, W, H } from './render-warung.js';
import { sfx, setMuted, isMuted } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const view = {
  screen: 'title', returnTo: 'title',
  state: null, previewState: null, hoverHand: -1,
  floaters: [], time: 0,
};

function dailySeed() {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function makePreview() {
  const preview = newGame('campaign', 20261218);
  preview.hand = ['m02', 'm11', 'b01', 'p01', 'm07'];
  preview.queue[0].name = 'Bu Ratna';
  preview.queue[0].loyalCard = 'p01';
  preview.queue[0].wants = ['manis', 'segar'];
  return preview;
}
view.previewState = makePreview();
view.state = view.previewState;

function startMode(mode, seed) {
  view.state = newGame(mode, seed ?? (mode === 'daily' ? dailySeed() : (Date.now() % 100000) + 1));
  view.screen = 'game';
  sfx('card');
}

function floater(textStr, x, y, color = '#ffd23e') {
  view.floaters.push({ text: textStr, x, y, color, born: view.time });
}

function afterPlay(result, customerIdx) {
  const state = view.state;
  if (!result || !result.ok) { sfx('bad'); return; }
  const cx = 236 + Math.max(0, customerIdx) * 412;
  if (result.kind === 'served') {
    sfx(result.combo ? 'combo' : 'serve');
    if (result.combo) floater(`COMBO ${result.combo.name}!`, cx, 300, '#ffd23e');
    if (result.loyalAdded) {
      sfx('loyal');
      floater('★ Kartu pelanggan MASUK DECK-mu!', 640, 392, '#d9b8ff');
    } else {
      floater('Pelanggan puas!', cx, 300, '#c8f2c0');
    }
    if (state.phase === 'win') sfx('win');
  } else if (result.kind === 'bahan') sfx('bahan');
  else if (result.kind === 'partial') { sfx('card'); floater('Belum puas… tambah sajian!', cx, 300, '#ffb3c6'); }
  else sfx('card');
  if (state.phase === 'loss') sfx('loss');
}

function clickRegion(region) {
  const state = view.state;
  switch (region.id) {
    case 'mode': startMode(region.mode); break;
    case 'album': view.returnTo = view.screen; view.screen = 'album'; break;
    case 'closealbum': view.screen = view.returnTo === 'album' ? 'title' : view.returnTo; break;
    case 'help': view.returnTo = view.screen; view.screen = 'help'; break;
    case 'closehelp': view.screen = view.returnTo === 'help' ? 'title' : view.returnTo; break;
    case 'startcity': startCity(state); sfx('turn'); break;
    case 'endturn': endTurn(state); state.toast = ''; sfx('turn'); if (state.phase === 'loss') sfx('loss'); break;
    case 'reward': chooseReward(state, region.index); sfx('coin'); break;
    case 'thin': chooseThin(state, region.index); sfx('card'); break;
    case 'skipthin': chooseThin(state, -1); sfx('card'); break;
    case 'upgrade': chooseUpgrade(state, region.index); sfx('combo'); break;
    case 'again': startMode(state.mode); break;
    case 'title': view.screen = 'title'; view.previewState = makePreview(); break;
    case 'hand': {
      const card = CARD_BY_ID[state.hand[region.index]];
      if (state.selected === region.index && !needsTarget(card)) {
        afterPlay(playCard(state, region.index), -1);
      } else {
        state.selected = region.index;
        sfx('card');
      }
      break;
    }
    case 'customer': {
      if (state.selected >= 0) {
        const card = CARD_BY_ID[state.hand[state.selected]];
        if (needsTarget(card)) afterPlay(playCard(state, state.selected, region.index), region.index);
      }
      break;
    }
    default: break;
  }
}

function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('click', (event) => {
  const { x, y } = canvasPos(event);
  const region = [...hitRegions].reverse().find((r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  if (region) clickRegion(region);
});

canvas.addEventListener('mousemove', (event) => {
  const { x, y } = canvasPos(event);
  const region = [...hitRegions].reverse().find((r) => r.id === 'hand' && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);
  view.hoverHand = region ? region.index : -1;
});

window.addEventListener('keydown', (event) => {
  const state = view.state;
  const key = event.key.toLowerCase();
  if (key === 'm') { setMuted(!isMuted()); floater(isMuted() ? 'Suara mati' : 'Suara nyala', 640, 120, '#ffffff'); return; }
  if (key === 'c') {
    if (view.screen === 'album') view.screen = view.returnTo;
    else { view.returnTo = view.screen; view.screen = 'album'; }
    return;
  }
  if (key === 'h') {
    if (view.screen === 'help') view.screen = view.returnTo;
    else { view.returnTo = view.screen; view.screen = 'help'; }
    return;
  }
  if (key === 'escape') { view.screen = view.screen === 'title' ? 'title' : view.returnTo; return; }
  if (view.screen === 'title') {
    if (key === '1') startMode('campaign');
    if (key === '2') startMode('daily');
    if (key === '3') startMode('endless');
    return;
  }
  if (view.screen !== 'game') return;
  if (state.phase === 'cityintro' && (key === 'enter' || key === ' ')) { startCity(state); return; }
  if (state.phase !== 'play') return;
  if (key >= '1' && key <= '9') {
    const idx = Number(key) - 1;
    if (idx < state.hand.length) { state.selected = idx; sfx('card'); }
  } else if (['q', 'w', 'e'].includes(key)) {
    const qi = 'qwe'.indexOf(key);
    if (state.selected >= 0 && state.queue[qi]) {
      const card = CARD_BY_ID[state.hand[state.selected]];
      if (needsTarget(card)) afterPlay(playCard(state, state.selected, qi), qi);
    }
  } else if (key === 'enter') {
    if (state.selected >= 0) {
      const card = CARD_BY_ID[state.hand[state.selected]];
      if (!needsTarget(card)) afterPlay(playCard(state, state.selected), -1);
    }
  } else if (key === ' ') {
    event.preventDefault();
    endTurn(state); state.toast = ''; sfx('turn');
    if (state.phase === 'loss') sfx('loss');
  }
});

// ---------- panggung screenshot & demo autopilot ----------
function stageShot(shot) {
  view.time = 1200;
  if (shot === 'cover') {
    view.screen = 'title';
  } else if (shot === 'table') {
    const state = newGame('campaign', 777);
    state.cityIndex = 1; // Yogyakarta
    state.stamps = ['jakarta'];
    state.phase = 'play';
    state.rep = 23; state.coins = 86; state.energy = 2; state.turn = 6;
    state.servedCity = 5; state.servedTotal = 12; state.target = 8;
    state.hand = ['m11', 'm02', 'p01', 'm07', 'b09'];
    state.selected = 0;
    state.equipment = ['a01', 'a03'];
    state.queue[0] = {
      name: 'Bang Ucok', wants: ['pedas', 'gurih'], hue: 10, loyalCard: 'p04',
      patience: 3, maxPatience: 4, appetite: 12, coins: 10,
      trayPower: 4, trayTastes: ['pedas', 'manis'], trayBahan: ['b15'],
    };
    state.queue[1] = {
      name: 'Bu Ratna', wants: ['manis', 'segar'], hue: 330, loyalCard: 'p01',
      patience: 4, maxPatience: 5, appetite: 10, coins: 8,
      trayPower: 0, trayTastes: [], trayBahan: [],
    };
    state.queue[2] = {
      name: 'Kak Dimas', wants: ['pahit', 'gurih'], hue: 210, loyalCard: 'p06',
      patience: 2, maxPatience: 4, appetite: 11, coins: 8,
      trayPower: 3, trayTastes: ['gurih'], trayBahan: ['b02'],
    };
    state.toast = 'Kayu Manis di nampan Bang Ucok — Sarabba Makassar jadi COMBO!';
    view.state = state;
    view.screen = 'game';
  } else if (shot === 'collection') {
    const state = newGame('campaign', 777);
    state.cityIndex = 3;
    state.stamps = ['jakarta', 'yogyakarta', 'surabaya'];
    state.recipesFound = ['c01', 'c02', 'c03', 'c04', 'c05', 'c07', 'c11', 'c13', 'c17'];
    view.state = state;
    view.screen = 'album';
    view.returnTo = 'title';
  } else if (shot === 'win') {
    const result = runAutopilot('campaign', 42);
    view.state = result.state;
    view.screen = 'game';
    window.__WARUNG_RESULT__ = result;
  } else if (shot === 'loss') {
    const state = newGame('campaign', 99);
    state.phase = 'loss';
    state.rep = 0; state.servedTotal = 9; state.coins = 54;
    state.stamps = ['jakarta'];
    view.state = state;
    view.screen = 'game';
  }
}

const shot = params.get('shot');
const demo = params.get('demo');
if (shot) {
  stageShot(shot);
  drawScene(ctx, view);
} else if (demo !== null) {
  const seed = Number(demo) || 1;
  const mode = params.get('mode') || 'campaign';
  const result = runAutopilot(mode, seed);
  view.state = result.state;
  view.screen = 'game';
  view.time = 1200;
  window.__WARUNG_RESULT__ = {
    result: result.result, score: result.score, served: result.served,
    rep: result.rep, coins: result.coins, combos: result.combos,
    recipes: result.recipes, loyal: result.loyal, expired: result.expired,
    deckSize: result.deckSize, stamps: result.stamps, steps: result.steps,
  };
  document.title = `WARUNG-DEMO ${mode} seed=${seed} ${result.result} score=${result.score} served=${result.served} loyal=${result.loyal} combos=${result.combos}`;
  drawScene(ctx, view);
} else {
  const loop = (now) => {
    view.time = now;
    view.floaters = view.floaters.filter((f) => now - f.born < 1700);
    drawScene(ctx, view);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
