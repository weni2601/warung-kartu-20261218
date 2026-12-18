// cards-72.js — katalog 72 kartu unik WARUNG KARTU dalam 5 keluarga:
// Menu 18 + Bahan 18 + Pelanggan (loyal) 12 + Peralatan 12 + Kejadian 12 = 72.
// Rasa (taste) dibedakan warna DAN bentuk: manis ♥, pahit ●, gurih ▲,
// asam ◆, segar ✦, pedas ★ — terbaca walau tanpa warna.

export const TASTES = {
  manis: { label: 'Manis', glyph: '♥', color: '#e75480' },
  pahit: { label: 'Pahit', glyph: '●', color: '#6b4226' },
  gurih: { label: 'Gurih', glyph: '▲', color: '#e08a1e' },
  asam:  { label: 'Asam',  glyph: '◆', color: '#c9a227' },
  segar: { label: 'Segar', glyph: '✦', color: '#1e9e8a' },
  pedas: { label: 'Pedas', glyph: '★', color: '#d63a2f' },
};

export const FAMILIES = {
  menu:      { label: 'Menu',      color: '#b8452e', dark: '#7e2c1c', glyph: '☕' },
  bahan:     { label: 'Bahan',     color: '#3e7d3a', dark: '#28511f', glyph: '❧' },
  pelanggan: { label: 'Pelanggan', color: '#7a4fa3', dark: '#4e2f6e', glyph: '☺' },
  peralatan: { label: 'Peralatan', color: '#2e6da4', dark: '#1b4568', glyph: '⚙' },
  kejadian:  { label: 'Kejadian',  color: '#c98a1b', dark: '#855a0e', glyph: '✿' },
};

// [id, nama, biaya energi, kekuatan, rasa[], teks]
const MENU = [
  ['m01', 'Kopi Tubruk',        1, 6, ['pahit'],          'Kopi pekat diseduh langsung.'],
  ['m02', 'Kopi Susu Gula Aren',2, 8, ['manis', 'pahit'], 'Aren asli, susu segar.'],
  ['m03', 'Teh Melati',         1, 5, ['segar', 'manis'], 'Wangi melati menenangkan.'],
  ['m04', 'Es Jeruk Peras',     1, 6, ['asam', 'segar'],  'Jeruk diperas saat dipesan.'],
  ['m05', 'Wedang Jahe',        1, 6, ['pedas', 'manis'], 'Jahe bakar, gula merah.'],
  ['m06', 'Bajigur Hangat',     2, 8, ['manis', 'gurih'], 'Santan, aren, kolang-kaling.'],
  ['m07', 'Soto Ayam Mini',     2, 9, ['gurih', 'segar'], 'Kuah kuning, suwiran ayam.'],
  ['m08', 'Nasi Kucing',        1, 6, ['gurih', 'pedas'], 'Porsi kecil sambal teri.'],
  ['m09', 'Gorengan Campur',    1, 5, ['gurih'],          'Bakwan, tempe, tahu isi.'],
  ['m10', 'Pisang Goreng Keju', 1, 7, ['manis', 'gurih'], 'Keju parut melimpah.'],
  ['m11', 'Sarabba Makassar',   2, 9, ['pedas', 'manis'], 'Jahe, santan, gula aren.'],
  ['m12', 'Teh Talua',          2, 9, ['manis', 'gurih'], 'Teh kocok kuning telur.'],
  ['m13', 'Es Cendol Dawet',    1, 7, ['manis', 'segar'], 'Cendol pandan santan.'],
  ['m14', 'Rujak Buah',         1, 6, ['asam', 'pedas'],  'Sambal gula kacang.'],
  ['m15', 'Mie Goreng Warung',  2, 9, ['gurih', 'pedas'], 'Wok hei dari kompor besar.'],
  ['m16', 'Bubur Ayam',         2, 8, ['gurih'],          'Cakwe, kacang, kerupuk.'],
  ['m17', 'Kopi Sanger',        2, 8, ['pahit', 'manis'], 'Kopi saring susu kental.'],
  ['m18', 'Es Timun Suri',      1, 6, ['segar', 'asam'],  'Sirup merah, biji selasih.'],
];

const BAHAN = [
  ['b01', 'Gula Aren',       0, 3, ['manis'], 'Tambah ke nampan: +3, rasa Manis.'],
  ['b02', 'Susu Segar',      0, 3, ['gurih'], 'Tambah ke nampan: +3, rasa Gurih.'],
  ['b03', 'Jahe Bakar',      0, 3, ['pedas'], 'Tambah ke nampan: +3, rasa Pedas.'],
  ['b04', 'Jeruk Nipis',     0, 3, ['asam'],  'Tambah ke nampan: +3, rasa Asam.'],
  ['b05', 'Daun Mint',       0, 3, ['segar'], 'Tambah ke nampan: +3, rasa Segar.'],
  ['b06', 'Biji Kopi Robusta',0, 3, ['pahit'],'Tambah ke nampan: +3, rasa Pahit.'],
  ['b07', 'Santan Kental',   1, 5, ['gurih', 'manis'], 'Nampan +5, Gurih+Manis.'],
  ['b08', 'Sambal Rawit',    1, 5, ['pedas', 'asam'],  'Nampan +5, Pedas+Asam.'],
  ['b09', 'Madu Hutan',      1, 5, ['manis', 'segar'], 'Nampan +5, Manis+Segar.'],
  ['b10', 'Kacang Sangrai',  0, 4, ['gurih'], 'Tambah ke nampan: +4, rasa Gurih.'],
  ['b11', 'Cokelat Bubuk',   0, 4, ['pahit', 'manis'], 'Nampan +4, Pahit+Manis.'],
  ['b12', 'Serai Geprek',    0, 4, ['segar', 'asam'],  'Nampan +4, Segar+Asam.'],
  ['b13', 'Keju Parut',      1, 5, ['gurih'], 'Tambah ke nampan: +5, rasa Gurih.'],
  ['b14', 'Gula Batu',       0, 4, ['manis'], 'Tambah ke nampan: +4, rasa Manis.'],
  ['b15', 'Kayu Manis',      0, 4, ['pedas', 'manis'], 'Nampan +4, Pedas+Manis.'],
  ['b16', 'Es Batu Kristal', 0, 3, ['segar'], 'Tambah ke nampan: +3, rasa Segar.'],
  ['b17', 'Telur Kampung',   1, 5, ['gurih'], 'Tambah ke nampan: +5, rasa Gurih.'],
  ['b18', 'Asam Jawa',       0, 4, ['asam', 'manis'],  'Nampan +4, Asam+Manis.'],
];

// 12 kartu Pelanggan loyal: pelanggan bernama ini, bila puas, kartunya
// MASUK KE DECK pemain (twist utama) dan bisa dimainkan di ronde berikut.
const PELANGGAN = [
  ['p01', 'Bu Ratna Loyal',   0, 0, [], 'Tarik 2 kartu.'],
  ['p02', 'Pak Haji Loyal',   0, 0, [], '+2 Energi giliran ini.'],
  ['p03', 'Mbak Sari Loyal',  0, 0, [], 'Semua antrean +2 sabar.'],
  ['p04', 'Bang Ucok Loyal',  1, 6, ['pedas'], 'Sajikan 6 Pedas ke pelanggan.'],
  ['p05', 'Nona Mei Loyal',   0, 0, [], '+4 Reputasi.'],
  ['p06', 'Kak Dimas Loyal',  0, 0, [], 'Tarik 1, +1 Energi.'],
  ['p07', 'Ibu Ani Loyal',    1, 6, ['manis'], 'Sajikan 6 Manis ke pelanggan.'],
  ['p08', 'Pak Bimo Loyal',   0, 0, [], 'Semua antrean +1 sabar, tarik 1.'],
  ['p09', 'Teh Rina Loyal',   0, 0, [], '+8 Koin dari tip.'],
  ['p10', 'Mas Eko Loyal',    1, 7, ['gurih'], 'Sajikan 7 Gurih ke pelanggan.'],
  ['p11', 'Dek Putri Loyal',  0, 0, [], 'Tarik 2, buang kartu termurah.'],
  ['p12', 'Oma Lian Loyal',   0, 0, [], '+3 Reputasi, +1 Energi.'],
];

const PERALATAN = [
  ['a01', 'Kompor Turbo',     2, 0, [], 'Menu +2 kekuatan (kota ini).'],
  ['a02', 'Gerobak Roda Tiga',2, 0, [], '+1 Energi tiap giliran.'],
  ['a03', 'Etalase Kaca',     1, 0, [], 'Pelanggan datang +1 sabar.'],
  ['a04', 'Blender Bertenaga',1, 0, [], 'Bahan +2 kekuatan.'],
  ['a05', 'Termos Raksasa',   1, 0, [], 'Menu rasa Manis +3.'],
  ['a06', 'Wajan Besi Besar', 2, 0, [], 'Menu rasa Gurih +3.'],
  ['a07', 'Saringan Kopi Kain',1, 0, [], 'Menu rasa Pahit +3.'],
  ['a08', 'Kotak Es Portabel',1, 0, [], 'Menu rasa Segar +3.'],
  ['a09', 'Lampu Gantung',    1, 0, [], '+2 Reputasi saat dipasang.'],
  ['a10', 'Bangku Panjang',   1, 0, [], 'Antrean +2 sabar sekarang.'],
  ['a11', 'Timbangan Digital',1, 0, [], 'Combo +3 koin bonus.'],
  ['a12', 'Spanduk Warna',    2, 0, [], 'Tip pelanggan +4 koin.'],
];

const KEJADIAN = [
  ['e01', 'Hujan Rintik',     0, 0, [], 'Semua antrean +1 sabar.'],
  ['e02', 'Pasar Malam',      0, 0, [], '+10 Koin.'],
  ['e03', 'Resep Viral',      1, 0, [], 'Tarik 3 kartu.'],
  ['e04', 'Tetangga Membantu',0, 0, [], '+2 Energi.'],
  ['e05', 'Bahan Segar Datang',0, 0, [], 'Tarik 2 kartu Bahan.'],
  ['e06', 'Ulasan Bintang Lima',0, 0, [], '+5 Reputasi.'],
  ['e07', 'Festival Kuliner', 1, 0, [], '+6 Koin, +2 Reputasi.'],
  ['e08', 'Promo Pagi',       0, 0, [], 'Menu berikutnya biaya 0.'],
  ['e09', 'Gerobak Dibersihkan',0, 0, [], 'Buang tangan, tarik 5.'],
  ['e10', 'Pelanggan Traktir',0, 0, [], 'Semua antrean +2 sabar.'],
  ['e11', 'Kopi Gratis Tetangga',0, 0, [], '+1 Energi, tarik 1.'],
  ['e12', 'Antrean Mengular', 0, 0, [], '+8 Koin, antrean -1 sabar.'],
];

function expand(rows, family) {
  return rows.map(([id, name, cost, power, tastes, text]) =>
    ({ id, name, family, cost, power, tastes, text }));
}

export const CARDS_72 = [
  ...expand(MENU, 'menu'),
  ...expand(BAHAN, 'bahan'),
  ...expand(PELANGGAN, 'pelanggan'),
  ...expand(PERALATAN, 'peralatan'),
  ...expand(KEJADIAN, 'kejadian'),
];

export const CARD_BY_ID = Object.fromEntries(CARDS_72.map((c) => [c.id, c]));

export function countByFamily() {
  const counts = {};
  for (const card of CARDS_72) counts[card.family] = (counts[card.family] || 0) + 1;
  return counts;
}

// Deck awal kampanye: 20 kartu (menu+bahan inti + sedikit kejadian/peralatan).
export const STARTER_DECK = [
  'm01', 'm02', 'm03', 'm04', 'm05', 'm08', 'm09', 'm10', 'm13', 'm14',
  'b01', 'b02', 'b03', 'b04', 'b05', 'b06', 'b10', 'b14',
  'e01', 'a03',
];
