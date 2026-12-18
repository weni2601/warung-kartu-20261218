// render-warung.js — semua gambar WARUNG KARTU di canvas 1280x720:
// cover judul+twist, meja antrean pelanggan + tangan kartu, album
// (peta 5 kota + koleksi 72 kartu + buku resep 24), hadiah, menang, kalah.
// Setiap frame mengisi hitRegions untuk klik mouse di main.js.

import { CARDS_72, CARD_BY_ID, FAMILIES, TASTES } from './cards-72.js';
import { CITIES_5, MODES_3 } from './cities-5.js';
import { COMBOS_24 } from './combos-24.js';
import { cityOf, maxEnergy, estimateServe, cardCost, scoreOf, needsTarget } from './engine-deckbuilder.js';

export const W = 1280;
export const H = 720;
export const hitRegions = [];

const FONT = "'Segoe UI', Verdana, 'DejaVu Sans', sans-serif";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function box(ctx, x, y, w, h, fill, stroke, r = 12, lw = 2) {
  rr(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

function text(ctx, str, x, y, size, color = '#2b1c10', align = 'left', bold = true) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? '700' : '400'} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxW, size, color, lineH, align = 'left', bold = false) {
  ctx.font = `${bold ? '700' : '400'} ${size}px ${FONT}`;
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * lineH, size, color, align, bold));
  return lines.length;
}

function region(id, x, y, w, h, data = {}) {
  hitRegions.push({ id, x, y, w, h, ...data });
}

function button(ctx, id, x, y, w, h, label, sub, fill = '#b8452e', data = {}) {
  box(ctx, x, y, w, h, fill, '#5e2415', 14, 3);
  box(ctx, x + 4, y + 4, w - 8, h * 0.45, 'rgba(255,255,255,0.18)', null, 10);
  text(ctx, label, x + w / 2, y + (sub ? h / 2 - 13 : h / 2), 21, '#fff7ea', 'center');
  if (sub) text(ctx, sub, x + w / 2, y + h / 2 + 17, 13.5, '#ffe3c2', 'center', false);
  region(id, x, y, w, h, data);
}

// ---------- latar kota ----------
function drawBackground(ctx, city, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, city.sky[0]);
  grad.addColorStop(0.62, city.sky[1]);
  grad.addColorStop(0.63, city.ground);
  grad.addColorStop(1, '#54371f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  // matahari + awan
  ctx.fillStyle = 'rgba(255,244,200,0.95)';
  ctx.beginPath(); ctx.arc(1150, 92, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (const [cx, cy, s] of [[180, 70, 1], [520, 48, 0.7], [900, 84, 0.85]]) {
    const drift = Math.sin(t / 2600 + cx) * 8;
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 24], [-34, 8, 22]]) {
      ctx.beginPath(); ctx.arc(cx + drift + dx * s, cy + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  }
  drawLandmark(ctx, city);
  // tenda warung bergaris di atas
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 2 ? '#fff3df' : city.awning;
    ctx.beginPath();
    ctx.moveTo(i * 80, 0); ctx.lineTo(i * 80 + 80, 0);
    ctx.lineTo(i * 80 + 68, 34); ctx.lineTo(i * 80 + 12, 34);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = 'rgba(70,40,18,0.85)';
  ctx.fillRect(0, 34, W, 5);
  // meja kayu bawah
  ctx.fillStyle = 'rgba(90,55,28,0.55)';
  ctx.fillRect(0, 452, W, 268);
  ctx.strokeStyle = 'rgba(60,35,15,0.5)'; ctx.lineWidth = 2;
  for (let y = 492; y < H; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}

function drawLandmark(ctx, city) {
  ctx.fillStyle = 'rgba(90,55,35,0.35)';
  const base = 452;
  if (city.id === 'jakarta') { // Monas
    ctx.beginPath(); ctx.moveTo(1058, base); ctx.lineTo(1078, 190); ctx.lineTo(1098, base); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(1078, 178, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(1028, base - 26, 100, 26);
  } else if (city.id === 'yogyakarta') { // Tugu
    ctx.fillRect(1066, 250, 22, base - 250);
    ctx.beginPath(); ctx.moveTo(1052, 252); ctx.lineTo(1077, 196); ctx.lineTo(1102, 252); ctx.closePath(); ctx.fill();
    ctx.fillRect(1038, base - 22, 78, 22);
  } else if (city.id === 'surabaya') { // jembatan
    ctx.fillRect(960, base - 120, 16, 120); ctx.fillRect(1160, base - 120, 16, 120);
    ctx.strokeStyle = 'rgba(90,55,35,0.4)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(900, base - 30); ctx.quadraticCurveTo(1068, base - 150, 1236, base - 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(900, base - 16); ctx.lineTo(1236, base - 16); ctx.stroke();
  } else if (city.id === 'makassar') { // layar perahu Losari
    ctx.beginPath(); ctx.moveTo(1078, 210); ctx.lineTo(1078, base - 40); ctx.lineTo(1160, base - 40); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(1066, 250); ctx.lineTo(1066, base - 40); ctx.lineTo(1000, base - 40); ctx.closePath(); ctx.fill();
    ctx.fillRect(990, base - 40, 190, 16);
  } else { // Istana Maimun: atap berlapis
    for (let i = 0; i < 3; i++) {
      const w = 210 - i * 48, y = base - 60 - i * 52;
      ctx.beginPath(); ctx.moveTo(1078 - w / 2, y); ctx.lineTo(1078, y - 44); ctx.lineTo(1078 + w / 2, y); ctx.closePath(); ctx.fill();
    }
    ctx.fillRect(1008, base - 60, 140, 60);
  }
  // deret rumah toko kiri
  ctx.fillStyle = 'rgba(100,62,38,0.28)';
  for (let i = 0; i < 5; i++) {
    const bw = 92 + (i % 3) * 26, bh = 90 + ((i * 37) % 70);
    ctx.fillRect(18 + i * 118, base - bh, bw, bh);
  }
}

// ---------- kartu ----------
export function drawCard(ctx, x, y, w, h, card, opts = {}) {
  const fam = FAMILIES[card.family];
  ctx.save();
  if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(40,20,5,0.45)'; ctx.shadowBlur = opts.selected ? 22 : 10; ctx.shadowOffsetY = 5;
  box(ctx, x, y, w, h, '#fffaf0', opts.selected ? '#ffd23e' : fam.dark, 14, opts.selected ? 5 : 3);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  // kepala keluarga
  rr(ctx, x + 3, y + 3, w - 6, h * 0.21, 11); ctx.fillStyle = fam.color; ctx.fill();
  ctx.fillRect(x + 3, y + h * 0.15, w - 6, h * 0.06);
  text(ctx, fam.label.toUpperCase(), x + w - 10, y + h * 0.115, Math.max(11, w * 0.082), '#fff7ea', 'right');
  // biaya energi
  ctx.beginPath(); ctx.arc(x + w * 0.17, y + h * 0.115, w * 0.115, 0, Math.PI * 2);
  ctx.fillStyle = opts.unaffordable ? '#9a8f82' : '#ffd23e'; ctx.fill();
  ctx.strokeStyle = '#8a6414'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, String(card.cost), x + w * 0.17, y + h * 0.12, w * 0.15, '#5e4305', 'center');
  // gambar: lingkaran + glif keluarga + pola rasa
  const cy = y + h * 0.40;
  ctx.beginPath(); ctx.arc(x + w / 2, cy, w * 0.27, 0, Math.PI * 2);
  ctx.fillStyle = fam.color + '33'; ctx.fill();
  ctx.strokeStyle = fam.color; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, fam.glyph, x + w / 2, cy + 2, w * 0.34, fam.dark, 'center');
  if (card.power > 0) {
    ctx.beginPath(); ctx.arc(x + w * 0.85, cy + h * 0.015, w * 0.135, 0, Math.PI * 2);
    ctx.fillStyle = '#2e6da4'; ctx.fill(); ctx.strokeStyle = '#173d5c'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, String(card.power), x + w * 0.85, cy + h * 0.02, w * 0.16, '#ffffff', 'center');
  }
  // nama
  wrapText(ctx, card.name, x + w / 2, y + h * 0.60, w - 16, Math.max(12.5, w * 0.092), '#2b1c10', w * 0.102, 'center', true);
  // chip rasa
  const tastes = card.tastes;
  if (tastes.length) {
    const chipW = Math.min(86, (w - 20) / tastes.length - 6);
    let cx = x + w / 2 - (chipW * tastes.length + 6 * (tastes.length - 1)) / 2;
    for (const t of tastes) {
      const taste = TASTES[t];
      box(ctx, cx, y + h * 0.73, chipW, h * 0.085, taste.color, 'rgba(0,0,0,0.25)', 9, 1.5);
      text(ctx, `${taste.glyph} ${taste.label}`, cx + chipW / 2, y + h * 0.775, Math.max(10.5, w * 0.072), '#ffffff', 'center');
      cx += chipW + 6;
    }
  }
  wrapText(ctx, card.text, x + w / 2, y + h * 0.85, w - 18, Math.max(10, w * 0.068), '#5a4632', w * 0.08, 'center', false);
  if (opts.unaffordable) { rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(70,60,50,0.35)'; ctx.fill(); }
  ctx.restore();
}

function tasteChip(ctx, x, y, tasteId, big = false) {
  const taste = TASTES[tasteId];
  const w = big ? 104 : 88, h = big ? 34 : 28;
  box(ctx, x, y, w, h, taste.color, 'rgba(0,0,0,0.3)', 9, 1.5);
  text(ctx, `${taste.glyph} ${taste.label}`, x + w / 2, y + h / 2 + 1, big ? 17 : 14.5, '#ffffff', 'center');
  return w;
}

// ---------- pelanggan antrean ----------
function drawCustomer(ctx, x, y, w, h, cust, state, idx, t) {
  const bob = Math.sin(t / 500 + idx * 1.7) * 2.5;
  const urgent = cust.patience <= 1;
  box(ctx, x, y, w, h, 'rgba(255,250,240,0.96)', urgent ? '#d63a2f' : '#7a5230', 16, urgent ? 4 : 2.5);
  // wajah
  const fx = x + 62, fy = y + 66 + bob;
  ctx.beginPath(); ctx.arc(fx, fy, 42, 0, Math.PI * 2);
  ctx.fillStyle = `hsl(${cust.hue} 55% 72%)`; ctx.fill();
  ctx.strokeStyle = `hsl(${cust.hue} 45% 38%)`; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(fx, fy - 30, 40, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fillStyle = `hsl(${cust.hue} 50% 34%)`; ctx.fill(); // rambut/kerudung
  ctx.fillStyle = '#2b1c10';
  ctx.beginPath(); ctx.arc(fx - 14, fy - 2, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(fx + 14, fy - 2, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b1c10'; ctx.lineWidth = 3;
  ctx.beginPath();
  if (urgent) ctx.arc(fx, fy + 24, 11, Math.PI * 1.15, Math.PI * 1.85);
  else ctx.arc(fx, fy + 8, 13, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  // badan
  rr(ctx, fx - 38, fy + 38, 76, 44, 16); ctx.fillStyle = `hsl(${cust.hue} 60% 46%)`; ctx.fill();

  text(ctx, cust.name, x + 122, y + 34, 25, '#2b1c10', 'left');
  if (cust.loyalCard) {
    box(ctx, x + 122, y + 50, 236, 27, '#7a4fa3', '#4e2f6e', 9, 1.5);
    text(ctx, '★ LOYAL → masuk deck!', x + 240, y + 64, 14.5, '#ffffff', 'center');
  } else {
    text(ctx, 'pelanggan warung', x + 122, y + 64, 14.5, '#8a725a', 'left', false);
  }
  text(ctx, 'Mau:', x + 122, y + 98, 15, '#5a4632', 'left');
  let cx = x + 176;
  for (const want of cust.wants) cx += tasteChip(ctx, cx, y + 84, want) + 8;
  // target + nampan
  text(ctx, `Target sajian ${cust.appetite}`, x + 22, y + h - 40, 17, '#7e2c1c', 'left');
  const tray = cust.trayPower > 0 ? `Nampan: +${cust.trayPower} ${cust.trayTastes.map((s) => TASTES[s].glyph).join(' ')}` : 'Nampan kosong';
  text(ctx, tray, x + 22, y + h - 15, 15.5, cust.trayPower > 0 ? '#28511f' : '#9a8468', 'left');
  text(ctx, `Tip ${cust.coins} koin`, x + w - 18, y + h - 40, 15.5, '#855a0e', 'right');
  // kesabaran: hati + bar
  const hearts = '♥'.repeat(Math.max(0, cust.patience)) + '♡'.repeat(Math.max(0, cust.maxPatience - cust.patience));
  text(ctx, hearts, x + w - 18, y + h - 15, 19, urgent ? '#d63a2f' : '#e75480', 'right');
  // perkiraan sajian bila kartu menu terpilih
  if (state && state.selected >= 0) {
    const sel = CARD_BY_ID[state.hand[state.selected]];
    if (sel && needsTarget(sel) && sel.family !== 'bahan') {
      const est = estimateServe(state, sel, cust);
      const label = est.combo ? `COMBO ${est.combo.name}! ${est.score}/${cust.appetite}`
        : `Sajian ${est.score}/${cust.appetite}${est.satisfies ? ' PUAS!' : ''}`;
      box(ctx, x + 14, y + h - 82, w - 28, 29, est.satisfies ? '#3e7d3a' : '#8a725a', 'rgba(0,0,0,0.3)', 9, 1.5);
      text(ctx, label, x + w / 2, y + h - 67, 16.5, '#ffffff', 'center');
    }
  }
  region('customer', x, y, w, h, { index: idx });
}


function drawCustomerCompact(ctx, x, y, w, h, cust, t, idx) {
  const bob = Math.sin(t / 500 + idx * 1.7) * 2;
  box(ctx, x, y, w, h, 'rgba(255,250,240,0.97)', '#7a5230', 14, 2.5);
  const fx = x + 40, fy = y + 46 + bob;
  ctx.beginPath(); ctx.arc(fx, fy, 30, 0, Math.PI * 2);
  ctx.fillStyle = `hsl(${cust.hue} 55% 72%)`; ctx.fill();
  ctx.strokeStyle = `hsl(${cust.hue} 45% 38%)`; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(fx, fy - 21, 29, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fillStyle = `hsl(${cust.hue} 50% 34%)`; ctx.fill();
  ctx.fillStyle = '#2b1c10';
  ctx.beginPath(); ctx.arc(fx - 10, fy - 1, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(fx + 10, fy - 1, 3.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b1c10'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(fx, fy + 6, 9, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  text(ctx, cust.name, x + 82, y + 26, 19, '#2b1c10', 'left');
  if (cust.loyalCard) {
    box(ctx, x + 82, y + 40, 152, 23, '#7a4fa3', '#4e2f6e', 8, 1.5);
    text(ctx, '★ LOYAL → deck!', x + 158, y + 52, 13, '#ffffff', 'center');
  } else {
    text(ctx, 'pelanggan warung', x + 82, y + 52, 13, '#8a725a', 'left', false);
  }
  let cx = x + 16;
  for (const want of cust.wants) {
    const taste = TASTES[want];
    box(ctx, cx, y + h - 58, 104, 26, taste.color, 'rgba(0,0,0,0.3)', 8, 1.5);
    text(ctx, `${taste.glyph} ${taste.label}`, cx + 52, y + h - 44, 14, '#ffffff', 'center');
    cx += 112;
  }
  text(ctx, `Target ${cust.appetite}`, x + 16, y + h - 16, 14.5, '#7e2c1c', 'left');
  text(ctx, '♥'.repeat(Math.max(0, cust.patience)), x + w - 14, y + h - 16, 16, '#e75480', 'right');
}

// ---------- HUD ----------
function drawHud(ctx, state) {
  const city = cityOf(state);
  box(ctx, 14, 44, 1252, 52, 'rgba(43,28,16,0.88)', '#ffd23e', 14, 2);
  text(ctx, `${city.name} · ${city.landmark}`, 32, 70, 21, '#ffe9bd', 'left');
  // stempel kota kecil
  CITIES_5.forEach((c, i) => {
    const sx = 356 + i * 46;
    ctx.beginPath(); ctx.arc(sx, 70, 17, 0, Math.PI * 2);
    ctx.fillStyle = state.stamps.includes(c.id) ? '#3e7d3a' : (i === state.cityIndex ? '#ffd23e' : 'rgba(255,255,255,0.25)');
    ctx.fill(); ctx.strokeStyle = '#fff3df'; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, c.stamp, sx, 71, 10.5, state.stamps.includes(c.id) ? '#ffffff' : '#2b1c10', 'center');
  });
  text(ctx, `♥ Reputasi ${state.rep}`, 618, 70, 21, '#ffb3c6', 'left');
  text(ctx, `● Koin ${state.coins}`, 790, 70, 21, '#ffd23e', 'left');
  text(ctx, `⚡ Energi ${state.energy}/${maxEnergy(state)}`, 922, 70, 21, '#aee2ff', 'left');
  text(ctx, `Terlayani ${state.servedCity}/${state.target}`, 1108, 70, 21, '#c8f2c0', 'left');
}

function drawMapStrip(ctx, x, y, w, state, big = false) {
  const step = w / 4;
  ctx.strokeStyle = 'rgba(122,82,48,0.8)'; ctx.lineWidth = big ? 6 : 4;
  ctx.setLineDash([10, 8]);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  ctx.setLineDash([]);
  CITIES_5.forEach((c, i) => {
    const cx = x + i * step;
    const done = state && state.stamps.includes(c.id);
    const here = state && i === state.cityIndex;
    ctx.beginPath(); ctx.arc(cx, y, big ? 34 : 24, 0, Math.PI * 2);
    ctx.fillStyle = done ? '#3e7d3a' : here ? '#ffd23e' : '#fffaf0';
    ctx.fill(); ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, done ? '✓' : c.stamp, cx, y + 1, big ? 20 : 13, done ? '#ffffff' : '#2b1c10', 'center');
    text(ctx, c.name, cx, y + (big ? 56 : 42), big ? 19 : 15, '#2b1c10', 'center');
    if (big) text(ctx, c.landmark, cx, y + 80, 13.5, '#7a5c3e', 'center', false);
  });
}

// ---------- layar ----------
function drawTitle(ctx, view, t) {
  const city = CITIES_5[0];
  drawBackground(ctx, city, t);
  // papan judul
  box(ctx, 240, 48, 800, 128, 'rgba(43,28,16,0.92)', '#ffd23e', 20, 4);
  text(ctx, 'WARUNG KARTU', 640, 102, 66, '#ffd23e', 'center');
  text(ctx, 'Deck-builder roguelite warung kopi keliling Nusantara', 640, 150, 20, '#ffe9bd', 'center', false);
  // banner twist
  box(ctx, 290, 188, 700, 46, '#7a4fa3', '#ffd23e', 23, 3);
  text(ctx, '★ TWIST: pelanggan puas? Kartunya MASUK KE DECK-mu! ★', 640, 212, 22, '#ffffff', 'center');
  // chip angka kedalaman
  const chips = ['72 KARTU', '5 KOTA', '24 COMBO RESEP', '30 PELANGGAN', '3 MODE'];
  let cx = 640 - (chips.length * 196 - 12) / 2;
  for (const chip of chips) {
    box(ctx, cx, 246, 184, 40, '#fffaf0', '#b8452e', 20, 3);
    text(ctx, chip, cx + 92, 267, 17, '#7e2c1c', 'center');
    cx += 196;
  }
  // tombol mode kiri
  MODES_3.forEach((mode, i) => {
    button(ctx, 'mode', 48, 308 + i * 86, 360, 74, mode.label, mode.note,
      ['#b8452e', '#3e7d3a', '#7a4fa3'][i], { mode: mode.id });
  });
  button(ctx, 'album', 48, 566, 172, 56, 'Album (C)', null, '#2e6da4');
  button(ctx, 'help', 236, 566, 172, 56, 'Bantuan (H)', null, '#855a0e');
  // pratinjau meja kanan: antrean + tangan
  box(ctx, 432, 300, 800, 356, 'rgba(255,250,240,0.30)', 'rgba(255,243,223,0.8)', 18, 2);
  box(ctx, 512, 310, 640, 34, 'rgba(43,28,16,0.85)', null, 17);
  text(ctx, 'Antrean pelanggan → sajikan Menu + Bahan sesuai selera', 832, 328, 17, '#ffe9bd', 'center');
  const preview = view.previewState;
  preview.queue.forEach((cust, i) => {
    drawCustomerCompact(ctx, 452 + i * 262, 352, 250, 132, cust, t, i);
  });
  preview.hand.slice(0, 5).forEach((id, i) => {
    drawCard(ctx, 470 + i * 146, 492, 136, 156, CARD_BY_ID[id], { angle: (i - 2) * 0.04 });
  });
  text(ctx, 'Klik kartu lalu klik pelanggan · 1–5 pilih kartu · Q/W/E sajikan · Spasi akhiri giliran · M suara',
    640, 690, 16.5, '#fff3df', 'center');
}

function drawPlay(ctx, state, view, t) {
  drawBackground(ctx, cityOf(state), t);
  drawHud(ctx, state);
  state.queue.forEach((cust, i) => {
    drawCustomer(ctx, 40 + i * 412, 108, 392, 196, cust, state, i, t);
  });
  // strip tengah: toast/log + peralatan terpasang
  box(ctx, 40, 312, 880, 62, 'rgba(43,28,16,0.82)', 'rgba(255,210,62,0.7)', 12, 2);
  const msg = state.toast || state.log[0] || 'Pilih kartu, lalu klik pelanggan untuk menyajikan.';
  text(ctx, msg, 60, 332, 18.5, '#ffe9bd', 'left');
  const equip = state.equipment.length
    ? `Peralatan: ${state.equipment.map((id) => CARD_BY_ID[id].name).join(' · ')}  ·  ` : '';
  text(ctx, `${equip}Deck ${state.drawPile.length} · Buang ${state.discard.length} · Giliran ${state.turn} · Skor ${scoreOf(state)}`,
    60, 358, 14.5, '#d9c8a8', 'left', false);
  button(ctx, 'endturn', 952, 308, 288, 58, 'Akhiri Giliran (Spasi)', 'kesabaran antrean -1', '#3e7d3a');
  button(ctx, 'album', 952, 374, 138, 44, 'Album (C)', null, '#2e6da4');
  button(ctx, 'help', 1102, 374, 138, 44, 'Bantuan (H)', null, '#855a0e');
  // tangan kartu
  const n = state.hand.length;
  const cw = 196, gap = 14;
  const totalW = n * cw + (n - 1) * gap;
  const startX = (W - totalW) / 2;
  state.hand.forEach((id, i) => {
    const card = CARD_BY_ID[id];
    const selected = state.selected === i;
    const hover = view.hoverHand === i;
    const x = startX + i * (cw + gap);
    const y = 452 - (selected ? 34 : hover ? 14 : 0);
    drawCard(ctx, x, y, cw, 252, card, {
      selected,
      unaffordable: cardCost(state, card) > state.energy,
    });
    ctx.beginPath(); ctx.arc(x + 20, y + 232, 13, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(43,28,16,0.85)'; ctx.fill();
    text(ctx, String(i + 1), x + 20, y + 233, 14, '#ffd23e', 'center');
    region('hand', x, y, cw, 252, { index: i });
  });
  if (state.selected >= 0) {
    const card = CARD_BY_ID[state.hand[state.selected]];
    const hint = needsTarget(card)
      ? `${card.name} terpilih — klik pelanggan (Q/W/E) untuk menyajikan`
      : `${card.name} terpilih — klik lagi / Enter untuk memainkan`;
    box(ctx, 250, 382, 660, 36, '#ffd23e', '#8a6414', 18, 2);
    text(ctx, hint, 580, 401, 16, '#5e4305', 'center');
  }
}

function drawCityIntro(ctx, state, t) {
  drawBackground(ctx, cityOf(state), t);
  box(ctx, 190, 92, 900, 500, 'rgba(255,250,240,0.97)', '#7a5230', 22, 3);
  const city = cityOf(state);
  text(ctx, `KOTA ${state.cityIndex + 1} DARI 5 — ${city.name.toUpperCase()}`, 640, 150, 38, '#7e2c1c', 'center');
  text(ctx, `${city.landmark} · ${city.note}`, 640, 192, 19, '#5a4632', 'center', false);
  drawMapStrip(ctx, 320, 268, 640, state, true);
  const spec = TASTES[city.specialty];
  box(ctx, 330, 392, 620, 92, '#fff3df', '#c98a1b', 14, 2);
  text(ctx, `Target: layani ${state.target} pelanggan · Reputasi ${state.rep} · Deck ${state.deckAll.length} kartu`, 640, 420, 19, '#2b1c10', 'center');
  text(ctx, `Spesialisasi kota: menu rasa ${spec.glyph} ${spec.label} +2 kekuatan`, 640, 454, 17, '#7a5c3e', 'center', false);
  button(ctx, 'startcity', 490, 504, 300, 64, 'Buka Warung!', null, '#b8452e');
}

function drawReward(ctx, state, t) {
  drawBackground(ctx, cityOf(state), t);
  drawHud(ctx, state);
  text(ctx, `${cityOf(state).name} selesai! Pilih 1 kartu baru untuk deck-mu`, 640, 150, 34, '#fff7ea', 'center');
  text(ctx, 'Deck tumbuh tiap kota — dan kartu pelanggan loyal ikut di dalamnya ★', 640, 192, 19, '#ffe9bd', 'center', false);
  state.rewardChoices.forEach((id, i) => {
    const x = 250 + i * 280;
    drawCard(ctx, x, 230, 240, 330, CARD_BY_ID[id], {});
    region('reward', x, 230, 240, 330, { index: i });
  });
  drawMapStrip(ctx, 440, 620, 400, state, false);
}

function drawThin(ctx, state, t) {
  drawBackground(ctx, cityOf(state), t);
  drawHud(ctx, state);
  text(ctx, 'Rapikan deck: buang 1 kartu (deck thinning)', 640, 140, 32, '#fff7ea', 'center');
  text(ctx, `Deck sekarang ${state.deckAll.length} kartu — deck ramping = combo lebih sering muncul`, 640, 178, 18, '#ffe9bd', 'center', false);
  const cols = 10, cw = 112, ch = 128;
  state.deckAll.forEach((id, i) => {
    const x = 70 + (i % cols) * (cw + 8);
    const y = 204 + Math.floor(i / cols) * (ch + 10);
    drawCard(ctx, x, y, cw, ch, CARD_BY_ID[id], {});
    region('thin', x, y, cw, ch, { index: i });
  });
  button(ctx, 'skipthin', 1030, 620, 200, 56, 'Lewati', null, '#8a725a');
}

function drawUpgrade(ctx, state, t) {
  drawBackground(ctx, cityOf(state), t);
  drawHud(ctx, state);
  text(ctx, 'Naikkan level peralatan warungmu', 640, 160, 34, '#fff7ea', 'center');
  state.upgradeChoices.forEach((up, i) => {
    const x = 190 + i * 310;
    box(ctx, x, 230, 280, 240, 'rgba(255,250,240,0.97)', '#2e6da4', 18, 3);
    text(ctx, '⚙', x + 140, 300, 64, '#2e6da4', 'center');
    wrapText(ctx, up.label, x + 140, 368, 250, 23, '#2b1c10', 28, 'center', true);
    wrapText(ctx, up.note, x + 140, 424, 244, 16.5, '#5a4632', 22, 'center', false);
    region('upgrade', x, 230, 280, 240, { index: i });
  });
  drawMapStrip(ctx, 440, 580, 400, state, false);
}

function drawAlbum(ctx, view, t) {
  const state = view.state;
  ctx.fillStyle = '#3a2716'; ctx.fillRect(0, 0, W, H);
  box(ctx, 18, 14, 1244, 692, '#fffaf0', '#ffd23e', 18, 3);
  text(ctx, 'ALBUM WARUNG — 72 Kartu · 24 Resep · Peta 5 Kota', 560, 46, 26, '#7e2c1c', 'center');
  drawMapStrip(ctx, 250, 104, 560, state, false);
  // grid 72 kartu: 12 x 6
  const gx = 36, gy = 168, cw = 66, ch = 74;
  CARDS_72.forEach((card, i) => {
    const x = gx + (i % 12) * (cw + 5);
    const y = gy + Math.floor(i / 12) * (ch + 6);
    const fam = FAMILIES[card.family];
    box(ctx, x, y, cw, ch, '#ffffff', fam.color, 8, 2.5);
    rr(ctx, x + 2, y + 2, cw - 4, 17, 6); ctx.fillStyle = fam.color; ctx.fill();
    text(ctx, `${card.cost}⚡ ${card.power > 0 ? card.power : '—'}`, x + cw / 2, y + 11, 11, '#ffffff', 'center');
    wrapText(ctx, card.name, x + cw / 2, y + 32, cw - 6, 9.5, '#2b1c10', 11, 'center', true);
    text(ctx, card.tastes.map((s) => TASTES[s].glyph).join(' ') || fam.glyph, x + cw / 2, y + ch - 10, 12, fam.dark, 'center');
  });
  text(ctx, 'Menu 18 · Bahan 18 · Pelanggan loyal 12 · Peralatan 12 · Kejadian 12 = 72 kartu unik',
    462, 668, 16, '#5a4632', 'center');
  // buku resep kanan
  const rx = 920;
  text(ctx, 'BUKU RESEP (24)', rx + 160, 168, 20, '#7e2c1c', 'center');
  const found = state ? state.recipesFound : [];
  COMBOS_24.forEach((combo, i) => {
    const y = 192 + i * 19.5;
    const isFound = found.includes(combo.id);
    const nameStr = `${isFound ? '✓' : '·'} ${combo.name}`;
    text(ctx, nameStr, rx, y, 14, isFound ? '#28511f' : '#5a4632', 'left');
    ctx.font = `700 14px ${FONT}`;
    const nameW = ctx.measureText(nameStr).width;
    const pair = `${CARD_BY_ID[combo.menu].name} + ${CARD_BY_ID[combo.bahan].name}`;
    let pairSize = 11;
    ctx.font = `400 ${pairSize}px ${FONT}`;
    while (ctx.measureText(pair).width > 322 - nameW - 10 && pairSize > 8) {
      pairSize -= 0.5;
      ctx.font = `400 ${pairSize}px ${FONT}`;
    }
    text(ctx, pair, rx + 322, y, pairSize, '#9a8468', 'right', false);
  });
  text(ctx, `Resep ditemukan: ${found.length}/24`, rx + 160, 676, 16, '#28511f', 'center');
  button(ctx, 'closealbum', 1136, 28, 104, 44, 'Tutup', null, '#b8452e');
}

function drawHelp(ctx, view) {
  ctx.fillStyle = 'rgba(30,18,8,0.78)'; ctx.fillRect(0, 0, W, H);
  box(ctx, 240, 70, 800, 580, '#fffaf0', '#ffd23e', 20, 3);
  text(ctx, 'CARA MAIN WARUNG KARTU', 640, 118, 32, '#7e2c1c', 'center');
  const lines = [
    '1. Antrean 3 pelanggan: tiap orang mau 2 rasa (♥ Manis ● Pahit ▲ Gurih',
    '    ◆ Asam ✦ Segar ★ Pedas) dan punya kesabaran (hati).',
    '2. Tangan 5 kartu, energi 3 per giliran. Klik kartu, lalu klik pelanggan.',
    '3. Bahan masuk nampan dulu (+kekuatan & rasa), lalu Menu menyajikan.',
    '    Sajian ≥ target = pelanggan puas: +reputasi, +koin.',
    '4. Pasangan Menu+Bahan tertentu = COMBO RESEP (24 resep di Buku Resep).',
    '5. ★ Pelanggan LOYAL yang puas: kartunya MASUK KE DECK-mu dan bisa',
    '    dimainkan lagi — deck-mu tumbuh dari pelangganmu sendiri!',
    '6. Kesabaran habis = pelanggan pergi, reputasi -5. Reputasi 0 = kalah.',
    '7. Selesai kota: pilih 1 dari 3 kartu, buang 1 kartu, upgrade peralatan.',
    '8. Menang kampanye: taklukkan Jakarta → Yogyakarta → Surabaya →',
    '    Makassar → Medan. Mode lain: Tantangan Harian & Endless Rush.',
    '',
    'Kontrol: mouse klik · 1–5 pilih kartu · Q/W/E sajikan ke antrean 1/2/3',
    'Enter mainkan kartu instan · Spasi akhiri giliran · C album · M suara',
  ];
  lines.forEach((line, i) => text(ctx, line, 300, 166 + i * 30, 18.5, '#2b1c10', 'left', false));
  button(ctx, 'closehelp', 540, 578, 200, 52, 'Mengerti!', null, '#3e7d3a');
}

function drawEnd(ctx, state, t, won) {
  drawBackground(ctx, cityOf(state), t);
  if (won) {
    const colors = ['#ffd23e', '#e75480', '#3e7d3a', '#2e6da4', '#7a4fa3'];
    for (let i = 0; i < 90; i++) {
      const x = (i * 137) % W;
      const y = ((i * 89 + t / 6) % (H + 40)) - 20;
      ctx.fillStyle = colors[i % colors.length];
      ctx.save(); ctx.translate(x, y); ctx.rotate(i + t / 400);
      ctx.fillRect(-6, -3, 12, 6); ctx.restore();
    }
  }
  box(ctx, 290, 96, 700, 470, 'rgba(255,250,240,0.97)', won ? '#ffd23e' : '#8a725a', 22, 4);
  text(ctx, won ? '★ WARUNG LEGENDARIS! ★' : 'WARUNG TUTUP HARI INI', 640, 162, 44, won ? '#7e2c1c' : '#5a4632', 'center');
  text(ctx, won
    ? 'Kampanye 5 kota tuntas — pelangganmu kini bagian dari deck-mu!'
    : 'Reputasi habis. Pelanggan loyalmu menunggu di percobaan berikut.',
  640, 206, 18.5, '#5a4632', 'center', false);
  drawMapStrip(ctx, 440, 268, 400, state, false);
  const stats = [
    ['Skor akhir', scoreOf(state)],
    ['Pelanggan terlayani', state.servedTotal],
    ['Combo resep', `${state.stats.combos} (${state.recipesFound.length}/24 resep)`],
    ['Kartu loyal masuk deck', state.stats.loyalAdded],
    ['Koin terkumpul', state.coins],
    ['Ukuran deck akhir', state.deckAll.length],
  ];
  stats.forEach(([label, value], i) => {
    const x = 380 + (i % 2) * 300;
    const y = 352 + Math.floor(i / 2) * 58;
    text(ctx, label, x, y, 16, '#8a725a', 'left', false);
    text(ctx, String(value), x, y + 26, 25, '#2b1c10', 'left');
  });
  if (state.loyalCollected.length) {
    text(ctx, `Loyal di deck: ${[...new Set(state.loyalCollected)].slice(0, 6).join(', ')}`,
      640, 540, 15.5, '#7a4fa3', 'center');
  }
  button(ctx, 'again', 360, 592, 260, 62, 'Main Lagi', null, '#b8452e');
  button(ctx, 'album', 644, 592, 200, 62, 'Album (C)', null, '#2e6da4');
  button(ctx, 'title', 868, 592, 200, 62, 'Judul', null, '#8a725a');
}

// view: {screen, state, previewState, hoverHand, time}
export function drawScene(ctx, view) {
  hitRegions.length = 0;
  const t = view.time || 0;
  const state = view.state;
  if (view.screen === 'title') drawTitle(ctx, view, t);
  else if (view.screen === 'album') drawAlbum(ctx, view, t);
  else if (state.phase === 'cityintro') drawCityIntro(ctx, state, t);
  else if (state.phase === 'reward') drawReward(ctx, state, t);
  else if (state.phase === 'thin') drawThin(ctx, state, t);
  else if (state.phase === 'upgrade') drawUpgrade(ctx, state, t);
  else if (state.phase === 'win') drawEnd(ctx, state, t, true);
  else if (state.phase === 'loss') drawEnd(ctx, state, t, false);
  else drawPlay(ctx, state, view, t);
  if (view.screen === 'help') drawHelp(ctx, view);
  // teks melayang (combo/loyal/koin)
  for (const f of view.floaters || []) {
    const age = (t - f.born) / 1600;
    if (age < 0 || age > 1) continue;
    ctx.globalAlpha = 1 - age;
    text(ctx, f.text, f.x, f.y - age * 70, 26, f.color, 'center');
    ctx.globalAlpha = 1;
  }
}
