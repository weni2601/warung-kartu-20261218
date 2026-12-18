// engine-deckbuilder.js — logika murni WARUNG KARTU (tanpa DOM, bisa diuji
// di Node): deck-builder roguelite melayani antrean pelanggan warung kopi
// keliling. Twist: pelanggan loyal yang puas kartunya MASUK KE DECK pemain.
// Tangan 5 kartu, energi 3/giliran, antrean 3 pelanggan berkesabaran.

import { CARDS_72, CARD_BY_ID, STARTER_DECK } from './cards-72.js';
import { CITIES_5 } from './cities-5.js';
import { CUSTOMERS_30 } from './customers-30.js';
import { COMBOS_24, findCombo } from './combos-24.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(rng, arr) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const UPGRADE_POOL = [
  { id: 'kompor', label: 'Kompor Naik Level', note: 'Semua Menu +1 kekuatan selamanya' },
  { id: 'energi', label: 'Gerobak Lebih Ringan', note: '+1 Energi maksimum tiap giliran' },
  { id: 'sabar', label: 'Bangku Empuk', note: 'Pelanggan datang +1 kesabaran' },
  { id: 'bahan', label: 'Bahan Premium', note: 'Semua Bahan +1 kekuatan' },
  { id: 'tip', label: 'Papan Menu Cantik', note: 'Tip pelanggan +3 koin' },
  { id: 'rep', label: 'Ulasan Bagus', note: '+6 Reputasi sekarang' },
];

export function newGame(mode, seed) {
  const rng = makeRng(seed);
  const state = {
    mode, seed, rng,
    phase: 'cityintro', // cityintro|play|reward|thin|upgrade|win|loss
    cityIndex: mode === 'daily' ? Math.abs(seed) % 5 : 0,
    lap: 0,
    deckAll: STARTER_DECK.slice(),
    drawPile: [], discard: [], hand: [], queue: [], equipment: [],
    energy: 3, rep: 20, coins: 0, turn: 1,
    servedCity: 0, servedTotal: 0, target: 7,
    upgrades: {}, recipesFound: [], loyalCollected: [],
    selected: -1, freeMenu: false, toast: '', log: [],
    rewardChoices: [], upgradeChoices: [], stamps: [],
    stats: { combos: 0, expired: 0, loyalAdded: 0, turns: 0 },
    lastEvent: '',
  };
  prepareCity(state);
  return state;
}

export function cityOf(state) { return CITIES_5[state.cityIndex]; }

export function maxEnergy(state) {
  return 3 + (state.upgrades.energi || 0) + (state.equipment.includes('a02') ? 1 : 0);
}

function prepareCity(state) {
  const city = cityOf(state);
  state.target = state.mode === 'daily' ? 12 : city.target + state.lap * 2;
  state.servedCity = 0;
  state.turn = 1;
  state.equipment = [];
  state.discard = [];
  state.hand = [];
  state.drawPile = shuffle(state.rng, state.deckAll);
  state.queue = [];
  state.energy = maxEnergy(state);
  state.selected = -1;
  state.freeMenu = false;
  for (let i = 0; i < 3; i++) state.queue.push(spawnCustomer(state, i === 0));
  drawUpTo(state, 5);
  state.phase = 'cityintro';
}

function spawnCustomer(state, forceLoyal = false) {
  const city = cityOf(state);
  const inQueue = new Set(state.queue.map((q) => q.name));
  let pool = CUSTOMERS_30.filter((c) => !inQueue.has(c.name));
  if (forceLoyal) pool = pool.filter((c) => c.loyalCard);
  // Pelanggan loyal muncul 2x lebih sering agar twist terasa sejak awal.
  const weighted = [];
  for (const c of pool) { weighted.push(c); if (c.loyalCard) weighted.push(c); }
  const base = weighted[Math.floor(state.rng() * weighted.length)];
  const patience = Math.max(2, base.patience + city.patienceBonus
    + (state.upgrades.sabar || 0) + (state.equipment.includes('a03') ? 1 : 0));
  return {
    name: base.name, wants: base.wants.slice(), hue: base.hue,
    loyalCard: base.loyalCard || null,
    patience, maxPatience: patience,
    appetite: base.appetite + city.appetiteBonus + state.lap * 2,
    coins: base.coins,
    trayPower: 0, trayTastes: [], trayBahan: [],
  };
}

export function drawCards(state, n, familyOnly = null) {
  let drawn = 0;
  while (drawn < n) {
    if (state.drawPile.length === 0) {
      if (state.discard.length === 0) break;
      state.drawPile = shuffle(state.rng, state.discard);
      state.discard = [];
    }
    if (familyOnly) {
      const idx = state.drawPile.findIndex((id) => CARD_BY_ID[id].family === familyOnly);
      if (idx === -1) break;
      state.hand.push(state.drawPile.splice(idx, 1)[0]);
    } else {
      state.hand.push(state.drawPile.pop());
    }
    drawn++;
  }
  return drawn;
}

function drawUpTo(state, n) {
  if (state.hand.length < n) drawCards(state, n - state.hand.length);
}

function log(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 6);
  state.lastEvent = text;
}

function equipmentMenuBonus(state, card) {
  let bonus = state.upgrades.kompor || 0;
  if (state.equipment.includes('a01')) bonus += 2;
  const tasteTools = { a05: 'manis', a06: 'gurih', a07: 'pahit', a08: 'segar' };
  for (const [tool, taste] of Object.entries(tasteTools)) {
    if (state.equipment.includes(tool) && card.tastes.includes(taste)) bonus += 3;
  }
  if (card.tastes.includes(cityOf(state).specialty)) bonus += 2;
  return bonus;
}

// Perkiraan sajian bila kartu menu/loyal dimainkan ke pelanggan ini.
export function estimateServe(state, card, cust) {
  const power = card.power + equipmentMenuBonus(state, card) + cust.trayPower;
  const tastes = new Set([...card.tastes, ...cust.trayTastes]);
  const match = cust.wants.filter((w) => tastes.has(w)).length;
  const combo = card.family === 'menu' ? findCombo(card.id, cust.trayBahan) : null;
  return { power, match, score: power + match * 3, combo, satisfies: power + match * 3 >= cust.appetite };
}

export function cardCost(state, card) {
  if (card.family === 'menu' && state.freeMenu) return 0;
  return card.cost;
}

export function needsTarget(card) {
  return card.family === 'menu' || card.family === 'bahan'
    || (card.family === 'pelanggan' && card.power > 0);
}

// Mainkan kartu hand[handIdx]; customerIdx wajib untuk kartu bertarget.
export function playCard(state, handIdx, customerIdx = -1) {
  if (state.phase !== 'play') return { ok: false, why: 'bukan fase main' };
  const cardId = state.hand[handIdx];
  if (!cardId) return { ok: false, why: 'kartu tidak ada' };
  const card = CARD_BY_ID[cardId];
  const cost = cardCost(state, card);
  if (cost > state.energy) return { ok: false, why: 'energi kurang' };
  if (needsTarget(card) && !state.queue[customerIdx]) return { ok: false, why: 'pilih pelanggan' };

  state.energy -= cost;
  if (card.family === 'menu') state.freeMenu = false;
  state.hand.splice(handIdx, 1);
  state.selected = -1;
  const cust = state.queue[customerIdx];

  if (card.family === 'bahan') {
    const add = card.power + (state.equipment.includes('a04') ? 2 : 0) + (state.upgrades.bahan || 0);
    cust.trayPower += add;
    cust.trayTastes.push(...card.tastes);
    cust.trayBahan.push(card.id);
    state.discard.push(cardId);
    log(state, `${card.name} ke nampan ${cust.name} (+${add}).`);
    return { ok: true, kind: 'bahan' };
  }

  if (card.family === 'menu' || (card.family === 'pelanggan' && card.power > 0)) {
    return serveCustomer(state, card, cust, customerIdx);
  }

  state.discard.push(cardId);
  if (card.family === 'peralatan') state.equipment.push(cardId);
  applyInstant(state, card);
  log(state, `${card.name}: ${card.text}`);
  checkLoss(state);
  return { ok: true, kind: card.family };
}

function serveCustomer(state, card, cust, customerIdx) {
  const est = estimateServe(state, card, cust);
  state.discard.push(card.id);
  if (!est.satisfies) {
    cust.trayPower = est.power;
    cust.trayTastes.push(...card.tastes);
    log(state, `${cust.name} belum puas: sajian ${est.score}/${cust.appetite}. Tambah lagi!`);
    return { ok: true, kind: 'partial', score: est.score };
  }
  let repGain = est.match === 2 ? 1 : 0; // cocok sempurna memulihkan reputasi
  let coinGain = cust.coins + (state.upgrades.tip || 0) * 3
    + (state.equipment.includes('a12') ? 4 : 0);
  if (est.combo) {
    repGain += est.combo.bonusRep;
    coinGain += est.combo.bonusCoins + (state.equipment.includes('a11') ? 3 : 0);
    state.stats.combos++;
    if (!state.recipesFound.includes(est.combo.id)) state.recipesFound.push(est.combo.id);
    state.toast = `COMBO RESEP: ${est.combo.name}! +${est.combo.bonusRep} reputasi`;
  }
  state.rep = Math.min(30, state.rep + repGain);
  state.coins += coinGain;
  state.servedCity++;
  state.servedTotal++;
  let loyalAdded = null;
  if (cust.loyalCard && !state.deckAll.includes(cust.loyalCard)) {
    // TWIST: kartu pelanggan loyal yang puas MASUK KE DECK pemain
    // (sekali per pelanggan; kunjungan berikutnya memberi tip besar).
    loyalAdded = cust.loyalCard;
    state.deckAll.push(cust.loyalCard);
    state.discard.push(cust.loyalCard);
    state.loyalCollected.push(cust.name);
    state.stats.loyalAdded++;
    state.toast = `${cust.name} puas! Kartunya MASUK KE DECK-mu ★`;
  } else if (cust.loyalCard) {
    state.coins += 6;
    state.toast = `${cust.name} kembali puas — tip loyal +6 koin ★`;
  }
  log(state, `${cust.name} puas oleh ${card.name} (${est.score}/${cust.appetite}) +${repGain} rep, +${coinGain} koin.`);
  state.queue.splice(customerIdx, 1);
  if (state.servedCity >= state.target) { finishCity(state); }
  else state.queue.push(spawnCustomer(state));
  return { ok: true, kind: 'served', combo: est.combo, loyalAdded, score: est.score };
}

function applyInstant(state, card) {
  const allPatience = (n) => state.queue.forEach((c) => { c.patience = Math.max(1, c.patience + n); c.maxPatience = Math.max(c.maxPatience, c.patience); });
  switch (card.id) {
    case 'p01': drawCards(state, 2); break;
    case 'p02': state.energy += 2; break;
    case 'p03': allPatience(2); break;
    case 'p05': state.rep = Math.min(30, state.rep + 4); break;
    case 'p06': drawCards(state, 1); state.energy += 1; break;
    case 'p08': allPatience(1); drawCards(state, 1); break;
    case 'p09': state.coins += 8; break;
    case 'p11': drawCards(state, 2); break;
    case 'p12': state.rep = Math.min(30, state.rep + 3); state.energy += 1; break;
    case 'a09': state.rep = Math.min(30, state.rep + 2); break;
    case 'a10': allPatience(2); break;
    case 'e01': allPatience(1); break;
    case 'e02': state.coins += 10; break;
    case 'e03': drawCards(state, 3); break;
    case 'e04': state.energy += 2; break;
    case 'e05': drawCards(state, 2, 'bahan'); break;
    case 'e06': state.rep = Math.min(30, state.rep + 5); break;
    case 'e07': state.coins += 6; state.rep = Math.min(30, state.rep + 2); break;
    case 'e08': state.freeMenu = true; break;
    case 'e09': state.discard.push(...state.hand); state.hand = []; drawCards(state, 5); break;
    case 'e10': allPatience(2); break;
    case 'e11': state.energy += 1; drawCards(state, 1); break;
    case 'e12': state.coins += 8; allPatience(-1); break;
    default: break; // peralatan pasif: efeknya dibaca dari state.equipment
  }
}

export function endTurn(state) {
  if (state.phase !== 'play') return { ok: false };
  state.stats.turns++;
  const leaving = [];
  for (const cust of state.queue) {
    cust.patience--;
    if (cust.patience <= 0) leaving.push(cust);
  }
  for (const cust of leaving) {
    state.queue.splice(state.queue.indexOf(cust), 1);
    state.rep -= 5;
    state.stats.expired++;
    log(state, `${cust.name} pergi kecewa. Reputasi -5.`);
    if (state.servedCity + state.queue.length < state.target + 2) state.queue.push(spawnCustomer(state));
  }
  while (state.queue.length < 3 && state.servedCity < state.target) state.queue.push(spawnCustomer(state));
  state.turn++;
  state.energy = maxEnergy(state);
  state.selected = -1;
  // Deck-builder klasik: buang sisa tangan, tarik 5 kartu segar.
  state.discard.push(...state.hand);
  state.hand = [];
  drawCards(state, 5);
  checkLoss(state);
  return { ok: true, expired: leaving.length };
}

function checkLoss(state) {
  if (state.rep <= 0 && state.phase === 'play') {
    state.rep = 0;
    state.phase = 'loss';
    log(state, 'Reputasi habis. Warung tutup hari ini.');
  }
}

function finishCity(state) {
  const city = cityOf(state);
  if (!state.stamps.includes(city.id)) state.stamps.push(city.id);
  state.toast = `${city.name} selesai! Stempel ${city.stamp} didapat.`;
  if (state.mode === 'daily') { state.phase = 'win'; return; }
  if (state.mode === 'campaign' && state.cityIndex >= CITIES_5.length - 1) { state.phase = 'win'; return; }
  // Hadiah: pilih 1 dari 3 kartu baru untuk deck.
  const pool = CARDS_72.filter((c) => c.family !== 'pelanggan');
  state.rewardChoices = shuffle(state.rng, pool).slice(0, 3).map((c) => c.id);
  state.phase = 'reward';
}

export function chooseReward(state, idx) {
  if (state.phase !== 'reward' || !state.rewardChoices[idx]) return false;
  state.deckAll.push(state.rewardChoices[idx]);
  log(state, `Kartu baru masuk deck: ${CARD_BY_ID[state.rewardChoices[idx]].name}.`);
  state.phase = 'thin';
  return true;
}

export function chooseThin(state, deckIdx) {
  if (state.phase !== 'thin') return false;
  if (deckIdx >= 0 && state.deckAll.length > 12) {
    const [removed] = state.deckAll.splice(deckIdx, 1);
    log(state, `Membuang ${CARD_BY_ID[removed].name} dari deck.`);
  }
  state.upgradeChoices = shuffle(state.rng, UPGRADE_POOL).slice(0, 3);
  state.phase = 'upgrade';
  return true;
}

export function chooseUpgrade(state, idx) {
  if (state.phase !== 'upgrade' || !state.upgradeChoices[idx]) return false;
  const up = state.upgradeChoices[idx];
  state.upgrades[up.id] = (state.upgrades[up.id] || 0) + 1;
  if (up.id === 'rep') state.rep = Math.min(30, state.rep + 6);
  log(state, `Upgrade: ${up.label}.`);
  state.cityIndex++;
  if (state.cityIndex >= CITIES_5.length) { state.cityIndex = 0; state.lap++; }
  prepareCity(state);
  return true;
}

export function startCity(state) {
  if (state.phase === 'cityintro') state.phase = 'play';
}

export function scoreOf(state) {
  return state.coins + state.rep * 10 + state.servedTotal * 25
    + state.stats.combos * 15 + state.stats.loyalAdded * 20;
}

// ---- Autopilot demo: greedy, dipakai ?demo=<seed> dan uji headless ----
export function autopilotStep(state) {
  if (state.phase === 'cityintro') { startCity(state); return 'start'; }
  if (state.phase === 'reward') {
    let best = 0, bestVal = -1;
    state.rewardChoices.forEach((id, i) => {
      const c = CARD_BY_ID[id];
      const v = c.power + (c.family === 'menu' ? 4 : 0) - c.cost;
      if (v > bestVal) { bestVal = v; best = i; }
    });
    chooseReward(state, best); return 'reward';
  }
  if (state.phase === 'thin') {
    let worst = -1, worstVal = 99;
    state.deckAll.forEach((id, i) => {
      const c = CARD_BY_ID[id];
      const v = c.power + (c.family === 'menu' ? 4 : 0) + (c.family === 'pelanggan' ? 5 : 0);
      if (v < worstVal) { worstVal = v; worst = i; }
    });
    chooseThin(state, worst); return 'thin';
  }
  if (state.phase === 'upgrade') {
    const order = ['energi', 'kompor', 'sabar', 'bahan', 'rep', 'tip'];
    let best = 0;
    state.upgradeChoices.forEach((u, i) => {
      if (order.indexOf(u.id) < order.indexOf(state.upgradeChoices[best].id)) best = i;
    });
    chooseUpgrade(state, best); return 'upgrade';
  }
  if (state.phase !== 'play') return 'done';

  const hand = state.hand.map((id, i) => ({ card: CARD_BY_ID[id], i }));
  // 1) Sajian yang langsung memuaskan (combo didahulukan, sabar terendah).
  let bestServe = null;
  for (const { card, i } of hand) {
    if (!needsTarget(card) || card.family === 'bahan') continue;
    if (cardCost(state, card) > state.energy) continue;
    state.queue.forEach((cust, qi) => {
      const est = estimateServe(state, card, cust);
      if (!est.satisfies) return;
      const value = (est.combo ? 100 : 0) + (10 - cust.patience) * 5 + est.match * 3 - card.cost;
      if (!bestServe || value > bestServe.value) bestServe = { i, qi, value, combo: !!est.combo };
    });
  }
  // 1b) Kalau ada Bahan combo untuk menu di tangan dan energi cukup, pasang dulu.
  if (bestServe && !bestServe.combo) {
    const menuCard = CARD_BY_ID[state.hand[bestServe.i]];
    const cust = state.queue[bestServe.qi];
    const comboBahan = hand.find(({ card }) => card.family === 'bahan'
      && COMBOS_24.some((c) => c.menu === menuCard.id && c.bahan === card.id)
      && cardCost(state, card) + cardCost(state, menuCard) <= state.energy
      && !cust.trayBahan.includes(card.id));
    if (comboBahan) { playCard(state, comboBahan.i, bestServe.qi); return 'bahan-combo'; }
  }
  if (bestServe) { playCard(state, bestServe.i, bestServe.qi); return 'serve'; }

  // 2) Kartu instan gratis/berguna (hindari yang merugikan).
  const hasMenu = hand.some(({ card }) => card.family === 'menu');
  for (const { card, i } of hand) {
    if (needsTarget(card) || cardCost(state, card) > state.energy) continue;
    if (card.id === 'e12' && state.queue.some((c) => c.patience <= 2)) continue;
    if (card.id === 'e09' && hasMenu) continue;
    if (card.family === 'peralatan' && state.equipment.includes(card.id)) continue;
    playCard(state, i); return 'instant';
  }
  // 3) Pasang Bahan ke pelanggan yang seleranya cocok bila ada Menu di tangan.
  if (hasMenu) {
    for (const { card, i } of hand) {
      if (card.family !== 'bahan' || cardCost(state, card) > state.energy) continue;
      let qi = state.queue.findIndex((c) => card.tastes.some((t) => c.wants.includes(t)));
      if (qi === -1) qi = 0;
      playCard(state, i, qi); return 'bahan';
    }
  }
  // 4) Sajian parsial terbaik bila pelanggan hampir pergi / skor dekat.
  let partial = null;
  for (const { card, i } of hand) {
    if (!needsTarget(card) || card.family === 'bahan') continue;
    if (cardCost(state, card) > state.energy) continue;
    state.queue.forEach((cust, qi) => {
      const est = estimateServe(state, card, cust);
      if (est.score >= cust.appetite - 5 || cust.patience <= 1) {
        if (!partial || est.score > partial.score) partial = { i, qi, score: est.score };
      }
    });
  }
  if (partial) { playCard(state, partial.i, partial.qi); return 'partial'; }
  endTurn(state);
  return 'endturn';
}

export function runAutopilot(mode, seed, maxSteps = 3000) {
  const state = newGame(mode, seed);
  let steps = 0;
  while (state.phase !== 'win' && state.phase !== 'loss' && steps < maxSteps) {
    autopilotStep(state);
    steps++;
  }
  return {
    state, steps,
    result: state.phase, score: scoreOf(state),
    served: state.servedTotal, rep: state.rep, coins: state.coins,
    combos: state.stats.combos, recipes: state.recipesFound.length,
    loyal: state.stats.loyalAdded, expired: state.stats.expired,
    deckSize: state.deckAll.length, stamps: state.stamps.length,
  };
}
