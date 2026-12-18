// cities-5.js — 5 kota kampanye WARUNG KARTU, tema visual & aturan berbeda.
// sky/ground/awning mewarnai meja; landmark digambar prosedural di render.
// specialty: menu dengan rasa ini +2 kekuatan di kota tersebut.

export const CITIES_5 = [
  {
    id: 'jakarta', name: 'Jakarta', landmark: 'Monas', target: 7,
    specialty: 'pahit', patienceBonus: 0, appetiteBonus: 0,
    sky: ['#f7c873', '#f2e3c1'], ground: '#8a5a3b', awning: '#b8452e',
    stamp: 'JKT', note: 'Kota pertama: kopi pagi para pekerja.',
  },
  {
    id: 'yogyakarta', name: 'Yogyakarta', landmark: 'Tugu Jogja', target: 8,
    specialty: 'manis', patienceBonus: 1, appetiteBonus: 2,
    sky: ['#f2a65a', '#f7ddba'], ground: '#7c4a2d', awning: '#3e7d3a',
    stamp: 'YGY', note: 'Angkringan malam, pelanggan sabar.',
  },
  {
    id: 'surabaya', name: 'Surabaya', landmark: 'Jembatan Suramadu', target: 9,
    specialty: 'pedas', patienceBonus: -1, appetiteBonus: 4,
    sky: ['#7fb3d5', '#dceef7'], ground: '#6e5138', awning: '#2e6da4',
    stamp: 'SBY', note: 'Kota pahlawan suka yang pedas.',
  },
  {
    id: 'makassar', name: 'Makassar', landmark: 'Pantai Losari', target: 10,
    specialty: 'gurih', patienceBonus: -1, appetiteBonus: 6,
    sky: ['#f6b17a', '#fdeeda'], ground: '#7a5c3e', awning: '#c98a1b',
    stamp: 'MKS', note: 'Sarabba dan angin laut Losari.',
  },
  {
    id: 'medan', name: 'Medan', landmark: 'Istana Maimun', target: 11,
    specialty: 'segar', patienceBonus: -1, appetiteBonus: 9,
    sky: ['#a8d8b9', '#eef7e9'], ground: '#6b4a30', awning: '#7a4fa3',
    stamp: 'MDN', note: 'Babak akhir: sanger dan durian.',
  },
];

export const MODES_3 = [
  { id: 'campaign', label: 'Kampanye 5 Kota', note: 'Jakarta → Medan, deck tumbuh tiap kota' },
  { id: 'daily', label: 'Tantangan Harian', note: 'Seed tanggal hari ini, target 12 pelanggan' },
  { id: 'endless', label: 'Endless Rush', note: 'Kota berputar makin sulit sampai reputasi 0' },
];
