# Sistem desain SAPALA 67

Arah: **Beyond the Summit**, dokumenter ekspedisi yang bisa dijelajahi.

> Dibaca sebagai: dokumenter ekspedisi untuk calon anggota, alumni, dan orang tua, dalam bahasa editorial dan kartografi.
> Dial: ENERGY 3 / RHYTHM 3 / MOTION 3

Gagasan utamanya satu: **menggulir halaman berarti mendaki Gunung Ciremai**, tempat angkatan pertama dilantik pada 12 November 2004. Ketinggian di navigasi naik dari 356 ke 3.078 mdpl, dan semua garis kontur di situs diambil dari data elevasi asli gunung itu.

## Keputusan dan alasannya

| Keputusan | Alasan |
|---|---|
| Gunung Ciremai sebagai adegan utama | Di sanalah SAPALA 67 lahir, jadi gambarnya milik organisasi ini dan bukan gunung sembarang |
| Palet hutan, pinus, krem, pasir | Warna medan latihan: tajuk pinus, tanah, dan kabut pagi |
| Oranye sinyal hanya untuk aksi dan garis pendakian | Di lapangan, oranye dipakai untuk hal yang harus terlihat |
| Sofia Sans Extra Condensed untuk judul | Huruf rapat dan tegak seperti papan penunjuk jalur, tetap terbaca dalam ukuran besar |
| Sofia Sans untuk teks | Satu keluarga dengan judul, jadi dua ukuran yang jauh berbeda tetap terasa satu suara |
| Sometype Mono hanya untuk angka terukur dan label catatan | Tanggal, koordinat, dan ketinggian dibaca seperti catatan alat |
| Gambar garis untuk kegiatan tanpa foto | Diambil dari notasi tiap bidang (topo jalur, pola pencarian, lingkar tahun), bukan foto stok |
| Sudut 2 px | Peta, papan, dan buku lapangan tidak membulat |
| Tiap bab punya susunan sendiri | Tiap bab menjawab pertanyaan berbeda, jadi bentuknya mengikuti isi |

## Token

Semua ada di [`src/styles/app.css`](src/styles/app.css).

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `--forest` | `#101812` | Latar gelap, teks di latar terang |
| `--pine` | `#344637` | Latar bab Jejak dan Buku Langkah |
| `--moss` | `#818B70` | Garis kontur |
| `--cream` | `#EDE9DF` | Latar terang, teks di latar gelap |
| `--sand` | `#C5A477` | Latar bab Perjalanan, angka tahun |
| `--signal` | `#D8753D` | Tombol utama, garis pendakian, pilihan aktif |

Setiap bagian memakai `data-tone="forest|pine|cream|sand"`. Atribut itu mengatur `--bg --fg --fg-2 --line --accent --field`, dan navigasi mengikuti nada bagian di bawahnya.

## Gerak

Pembantu ada di [`src/lib/motion/index.ts`](src/lib/motion/index.ts).

- `motion(node, setup)` memasang animasi saat elemen mendekati layar dan membersihkannya saat elemen hilang.
- `onSight(node, play)` memutar animasi saat elemen benar-benar terlihat. Pakai ini untuk isi yang tata letaknya bisa berubah, misalnya galeri yang disaring.
- `lines`, `unveil`, dan `drift` dipakai untuk judul, foto, dan geseran halus.
- Nilai `px` yang kecil perlu `autoRound: false`. Tanpa itu GSAP membulatkannya ke bilangan utuh dan garis muncul mendadak, tidak tergambar.
- `prefers-reduced-motion` mendapat halaman diam yang lengkap, bukan animasi yang dipercepat.

## HP

Versi HP punya koreografi sendiri, bukan versi desktop yang dikecilkan.

| Bab | Desktop | HP |
|---|---|---|
| Pembuka | Judul satu baris | Judul tiga baris, puncak tepat di bawahnya |
| Perjalanan | Berjalan menyamping | Lembar satu layar yang saling menutupi |
| Atlas | Kartu di samping peta | Kartu naik ke tepi bawah peta |
| Jejak | Angka tahun raksasa yang berganti | Garis waktu tergambar mengikuti guliran |
| Galeri | Dinding 12 kolom | Dua kolom, ubin tanpa pasangan dilebarkan (`widen`) |

- HP mendatar dan huruf yang diperbesar kembali ke daftar biasa, supaya tidak ada teks terpotong.
- Warna sorot hanya berlaku untuk perangkat dengan kursor. Di layar sentuh, umpan baliknya saat ditekan.
- `ciremai-tall` dan `ciremai-wide` adalah gambar diam dari adegan 3D. Kalau kamera di `HeroScene.svelte` diubah, render ulang keduanya supaya puncaknya tidak melompat.

## Isi

- Jangan mengarang angka, nama, prestasi, atau testimoni. Kalau datanya belum ada, bagiannya kosong dengan penjelasan jujur.
- Catatan kegiatan dan sumbernya ada di `src/lib/data/records.ts`, identitas organisasi di `src/lib/data/site.ts`.
- Bahasa utama Indonesia, menyapa dengan "kamu", tanpa tanda pisah panjang.
