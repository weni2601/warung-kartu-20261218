# WARUNG KARTU — pelanggan puas, kartunya MASUK KE DECK-mu! · 72 kartu · 5 kota · 24 combo resep · 30 pelanggan · 3 mode

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun rank](https://make.fun/badge/best-card-game-20261218-0000/weni2601/warung-kartu-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![make.fun reward](https://make.fun/badge/best-card-game-20261218-0000/weni2601/warung-kartu-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

Deck-builder roguelite mengelola **warung kopi keliling Nusantara**. Kartu adalah menu, bahan,
pelanggan, peralatan, dan kejadian. Setiap giliran layani antrean 3 pelanggan sebelum kesabaran
mereka habis: pasang **Bahan** ke nampan, sajikan **Menu** yang cocok dengan selera mereka, dan
temukan **combo resep** tersembunyi. **Twist-nya: pelanggan loyal yang puas kartunya masuk ke
deck-mu** — deck-mu tumbuh dari pelangganmu sendiri, dari Jakarta sampai Medan.

## Kedalaman (semua terimplementasi & bisa diverifikasi di source)

- **72 kartu unik** dalam 5 keluarga: Menu 18 · Bahan 18 · Pelanggan loyal 12 · Peralatan 12 · Kejadian 12
- **5 kota** kampanye bertema visual & aturan beda: Jakarta (Monas), Yogyakarta (Tugu Jogja),
  Surabaya (Jembatan Suramadu), Makassar (Pantai Losari), Medan (Istana Maimun) — tiap kota
  spesialisasi rasa, target, dan stempel progres di peta
- **30 pelanggan bernama** dengan selera 2 rasa (♥ Manis ● Pahit ▲ Gurih ◆ Asam ✦ Segar ★ Pedas —
  dibedakan warna **dan** bentuk) serta kesabaran berbeda; 12 di antaranya loyal
- **24 combo resep** pasangan Menu+Bahan yang terdeteksi otomatis dan tercatat di Buku Resep
- **3 mode**: Kampanye 5 Kota, Tantangan Harian (seed tanggal), Endless Rush
- Layar **Album**: peta progres 5 kota + stempel, koleksi 72 kartu, buku resep 24 combo
- Setelah tiap kota: pilih 1 dari 3 kartu baru, buang 1 kartu (deck thinning), upgrade peralatan

## Cara main

Tangan 5 kartu, energi 3 per giliran, antrean 3 pelanggan berkesabaran (hati). Bahan masuk
nampan pelanggan (+kekuatan & rasa), lalu Menu menyajikan: total sajian ≥ target pelanggan =
puas (+koin; cocok 2 rasa sempurna = +1 reputasi; combo resep = bonus besar). Kesabaran habis =
pelanggan pergi, reputasi −5. Reputasi 0 = warung tutup (kalah). Selesaikan 5 kota = menang
kampanye. Kartu Pelanggan loyal yang sudah masuk deck bisa dimainkan lagi untuk efek kuat
(tarik kartu, +energi, +kesabaran antrean, sajian spesial).

**Kontrol:** mouse klik kartu lalu klik pelanggan · `1`–`5` pilih kartu · `Q`/`W`/`E` sajikan ke
antrean 1/2/3 · `Enter` mainkan kartu instan · `Spasi` akhiri giliran · `C` album · `H` bantuan ·
`M` suara. Demo autopilot: buka `game/index.html?demo=42` (kampanye dimainkan sampai tamat).

## Teknologi & struktur

Static files offline, tanpa network, tanpa library: canvas 1280×720 + ES modules + WebAudio
sintesis (gain konservatif, `M` mute). `main.ts` (Node 22, stdlib saja) menyalin `game/` +
`screenshots/` ke `/output` dan menulis `dossier.json` via `vendor/makefun-game.ts` dari kit.

- `game/src/cards-72.js` — katalog 72 kartu, 5 keluarga, 6 rasa warna+bentuk
- `game/src/cities-5.js` — 5 kota, tema, spesialisasi, 3 mode
- `game/src/customers-30.js` — 30 pelanggan bernama, selera & kesabaran
- `game/src/combos-24.js` — 24 combo resep Menu+Bahan
- `game/src/engine-deckbuilder.js` — logika murni: deck, antrean, combo, loyal-masuk-deck, autopilot
- `game/src/render-warung.js` — semua layar canvas: cover, meja, album, hadiah, menang/kalah
- `game/src/audio-synth.js` — bunyi sintesis WebAudio
- `game/src/main.js` — input mouse/keyboard, `?demo=` autopilot, `?shot=` panggung screenshot

Lisensi MIT. Dibuat fresh untuk bounty make.fun "Make the best card game"
(`best-card-game-20261218-0000`).
