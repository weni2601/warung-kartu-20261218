// combos-24.js — 24 combo resep: pasangan Menu + Bahan tertentu di nampan
// pelanggan yang sama terdeteksi otomatis, memberi bonus reputasi/koin dan
// tercatat permanen di Buku Resep (layar koleksi).

export const COMBOS_24 = [
  { id: 'c01', name: 'Tubruk Aren',        menu: 'm01', bahan: 'b01', bonusRep: 3, bonusCoins: 4 },
  { id: 'c02', name: 'Susu Robusta',       menu: 'm02', bahan: 'b06', bonusRep: 3, bonusCoins: 5 },
  { id: 'c03', name: 'Melati Mint',        menu: 'm03', bahan: 'b05', bonusRep: 2, bonusCoins: 4 },
  { id: 'c04', name: 'Jeruk Nipis Segar',  menu: 'm04', bahan: 'b04', bonusRep: 3, bonusCoins: 4 },
  { id: 'c05', name: 'Wedang Madu',        menu: 'm05', bahan: 'b09', bonusRep: 3, bonusCoins: 5 },
  { id: 'c06', name: 'Bajigur Santan',     menu: 'm06', bahan: 'b07', bonusRep: 4, bonusCoins: 5 },
  { id: 'c07', name: 'Soto Sambal Rawit',  menu: 'm07', bahan: 'b08', bonusRep: 4, bonusCoins: 6 },
  { id: 'c08', name: 'Kucing Kacang',      menu: 'm08', bahan: 'b10', bonusRep: 2, bonusCoins: 4 },
  { id: 'c09', name: 'Gorengan Sambal',    menu: 'm09', bahan: 'b08', bonusRep: 3, bonusCoins: 4 },
  { id: 'c10', name: 'Pisang Keju Madu',   menu: 'm10', bahan: 'b09', bonusRep: 3, bonusCoins: 5 },
  { id: 'c11', name: 'Sarabba Kayu Manis', menu: 'm11', bahan: 'b15', bonusRep: 4, bonusCoins: 6 },
  { id: 'c12', name: 'Talua Aren',         menu: 'm12', bahan: 'b01', bonusRep: 4, bonusCoins: 6 },
  { id: 'c13', name: 'Cendol Gula Batu',   menu: 'm13', bahan: 'b14', bonusRep: 3, bonusCoins: 4 },
  { id: 'c14', name: 'Rujak Asam Jawa',    menu: 'm14', bahan: 'b18', bonusRep: 3, bonusCoins: 4 },
  { id: 'c15', name: 'Mie Telur Kampung',  menu: 'm15', bahan: 'b17', bonusRep: 4, bonusCoins: 6 },
  { id: 'c16', name: 'Bubur Kacang',       menu: 'm16', bahan: 'b10', bonusRep: 3, bonusCoins: 4 },
  { id: 'c17', name: 'Sanger Cokelat',     menu: 'm17', bahan: 'b11', bonusRep: 4, bonusCoins: 5 },
  { id: 'c18', name: 'Timun Mint Kristal', menu: 'm18', bahan: 'b16', bonusRep: 3, bonusCoins: 4 },
  { id: 'c19', name: 'Tubruk Susu',        menu: 'm01', bahan: 'b02', bonusRep: 3, bonusCoins: 4 },
  { id: 'c20', name: 'Teh Serai',          menu: 'm03', bahan: 'b12', bonusRep: 2, bonusCoins: 4 },
  { id: 'c21', name: 'Wedang Jahe Dobel',  menu: 'm05', bahan: 'b03', bonusRep: 3, bonusCoins: 5 },
  { id: 'c22', name: 'Soto Jeruk Nipis',   menu: 'm07', bahan: 'b04', bonusRep: 3, bonusCoins: 5 },
  { id: 'c23', name: 'Pisang Keju Dobel',  menu: 'm10', bahan: 'b13', bonusRep: 3, bonusCoins: 5 },
  { id: 'c24', name: 'Cendol Santan',      menu: 'm13', bahan: 'b07', bonusRep: 4, bonusCoins: 5 },
];

export function findCombo(menuId, bahanIds) {
  return COMBOS_24.find((c) => c.menu === menuId && bahanIds.includes(c.bahan)) || null;
}
