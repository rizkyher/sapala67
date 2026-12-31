-- Replace seeded placeholders with documented records. Nothing an editor wrote is touched:
-- every statement targets the exact values inserted by 0002_seed.sql.

-- Events that never happened are unpublished, not deleted.
UPDATE events SET published = 0
WHERE (slug = 'diksar-angkatan-vii' AND start_date = '2025-07-12')
   OR (slug = 'ekspedisi-gunung-ciremai' AND start_date = '2025-08-17')
   OR (slug = 'baksos-penghijauan-desa-binaan' AND start_date = '2025-09-06');

INSERT OR IGNORE INTO events (slug, title, category, description, content, image, location, start_date, end_date) VALUES
('mabim-angkatan-xxiv', 'Masa Bimbingan Angkatan XXIV', 'Diklat',
 'MABIM gunung hutan untuk anggota muda Angkatan XXIV.',
 'Masa Bimbingan Angkatan XXIV dibuka pada 21 Desember 2026 di Galunggung, Kawah Purba, dan berlangsung sampai selesai.

Seluruh keluarga besar IKABA diundang hadir dan ikut menyukseskan kegiatan ini.',
 '/images/arsip/pd24-hutan', 'Galunggung, Kawah Purba', '2026-12-21', ''),
('pengenalan-lapangan-angkatan-xxv', 'Pengenalan Lapangan Angkatan XXV', 'Diklat',
 'Pertemuan pertama Angkatan XXV dengan medan.',
 'Pengenalan Lapangan (PL) mempertemukan calon anggota Angkatan XXV dengan hutan Pegunungan Golkar, Ciamis.

Keluarga besar IKABA diundang untuk mendampingi.',
 '/images/arsip/pl25-golkar', 'Pegunungan Golkar, Ciamis', '2026-11-06', ''),
('mabim-divisi-caving-2026', 'Masa Bimbingan Divisi Caving', 'Diklat',
 'Susur gua dan pengenalan ornamen di Gua Walet, Sukaraja.',
 'Divisi Caving menyusuri Gua Walet di Kecamatan Sukaraja, Kabupaten Tasikmalaya.

Selain teknik penelusuran, peserta mengenali kehidupan dan bentukan di dalam gua: akar yang menembus batu, miselium jamur pada kayu lapuk, sampai stalaktit yang masih tumbuh.',
 '/images/arsip/gua-walet-air', 'Gua Walet, Kec. Sukaraja, Kab. Tasikmalaya', '2026-09-11', ''),
('pendidikan-dasar-angkatan-xxiv', 'Pendidikan Dasar Angkatan XXIV', 'Diklat',
 'Tiga hari di Pegunungan Golkar: navigasi, bivak, dan kerja regu.',
 'Pendidikan Dasar Angkatan XXIV berlangsung pada 15 sampai 17 Juni 2026.

Regu dilepas dari pesantren, berjalan menuju Pegunungan Golkar, lalu belajar membaca peta dan kompas, membangun bivak, dan menerima materi di dalam hutan.',
 '/images/arsip/pd24-bivak', 'Pegunungan Golkar, Ciamis', '2026-06-15', '2026-06-17');

-- Gallery rows that point at files which were never uploaded.
DELETE FROM gallery WHERE src IN (
 '/images/gallery/1.jpg', '/images/gallery/2.jpg', '/images/gallery/3.jpg', '/images/gallery/4.jpg', '/images/gallery/5.jpg',
 '/images/gallery/6.jpg', '/images/gallery/7.jpg', '/images/gallery/8.jpg', '/images/gallery/9.jpg', '/images/gallery/10.jpg');

INSERT INTO gallery (src, alt, category, span, sort) VALUES
('/images/arsip/pd24-bendera', 'Anggota berkumpul di depan bendera besar SAPALA 67', 'Pendidikan Dasar', 'col-span-2 row-span-2', 1),
('/images/arsip/gua-walet-telusur', 'Dua penelusur dengan helm menyusuri air di Gua Walet', 'Caving', 'col-span-1 row-span-2', 2),
('/images/arsip/pd24-navigasi', 'Siswa membidik kompas di atas peta topografi', 'Pendidikan Dasar', 'col-span-1 row-span-1', 3),
('/images/arsip/milad22-hutan', 'Bendera SAPALA 67 di antara pohon pinus', 'Milad', 'col-span-2 row-span-1', 4),
('/images/arsip/pd24-bivak', 'Siswa mengikat rangka bivak dari batang pohon', 'Pendidikan Dasar', 'col-span-1 row-span-1', 5),
('/images/arsip/gua-walet-air', 'Regu caving di kolam Gua Walet dengan lampu kepala', 'Caving', 'col-span-2 row-span-1', 6),
('/images/arsip/pd24-longmarch', 'Barisan siswa berjalan kaki menuju Pegunungan Golkar', 'Pendidikan Dasar', 'col-span-2 row-span-1', 7),
('/images/arsip/gua-walet-ornamen', 'Air terjun kecil dan dinding batu di dalam Gua Walet', 'Caving', 'col-span-1 row-span-1', 8),
('/images/arsip/pd24-siswa', 'Siswa Pendidikan Dasar mendengarkan arahan', 'Pendidikan Dasar', 'col-span-1 row-span-1', 9),
('/images/arsip/pd24-materi', 'Materi di dalam hutan dengan latar bivak', 'Pendidikan Dasar', 'col-span-1 row-span-1', 10),
('/images/arsip/pl25-golkar', 'Angkatan XXV duduk melingkar di hutan pinus', 'Pengenalan Lapangan', 'col-span-2 row-span-1', 11),
('/images/arsip/pd24-flare', 'Suar merah dinyalakan di depan bendera SAPALA 67', 'Pendidikan Dasar', 'col-span-1 row-span-1', 12),
('/images/arsip/pd24-peta', 'Instruktur menjelaskan peta kepada siswa', 'Pendidikan Dasar', 'col-span-1 row-span-1', 13),
('/images/arsip/pd24-apel', 'Apel siswa di tengah hutan', 'Pendidikan Dasar', 'col-span-1 row-span-1', 14),
('/images/arsip/pd24-tongkat', 'Serah terima tongkat sebelum keberangkatan', 'Pendidikan Dasar', 'col-span-1 row-span-1', 15),
('/images/arsip/pd24-hutan', 'Siswa bergerak di balik semak hutan', 'Pendidikan Dasar', 'col-span-1 row-span-1', 16);

-- Article covers: use a real photo where one shows the subject, otherwise none (the site draws a plate).
UPDATE articles SET image = '/images/arsip/pd24-navigasi' WHERE image = '/images/articles/navigasi.jpg';
UPDATE articles SET image = '/images/arsip/pd24-longmarch' WHERE image = '/images/articles/pendakian.jpg';
UPDATE articles SET image = '/images/arsip/pd24-hutan' WHERE image = '/images/articles/lnt.jpg';
UPDATE articles SET image = '' WHERE image IN ('/images/articles/packing.jpg', '/images/articles/p3k.jpg', '/images/articles/sejarah.jpg');

-- Two seeded sentences lean on em dashes. Same words, plainer punctuation.
UPDATE articles SET content = REPLACE(content, 'perlengkapan — sepatu, jaket, headlamp, dan logistik — dalam', 'perlengkapan (sepatu, jaket, headlamp, dan logistik) dalam');
UPDATE articles SET content = REPLACE(content, 'cita-cita luhur — penunjuk', 'cita-cita luhur, penunjuk');

-- Seeded bylines name people nobody has confirmed, one of them as a doctor. Fall back to the table default.
-- The original names remain in 0002_seed.sql.
UPDATE articles SET author = 'Tim Redaksi'
WHERE (slug = 'persiapan-pendakian-gunung-untuk-pemula' AND author = 'Ahmad Fauzi')
   OR (slug = 'leave-no-trace-7-prinsip-menjaga-alam' AND author = 'Rizky Hidayat')
   OR (slug = 'navigasi-darat-kompas-dan-peta' AND author = 'Santri Senior')
   OR (slug = 'packing-carrier-yang-benar' AND author = 'Dendi Kurniawan')
   OR (slug = 'p3k-di-alam-bebas' AND author = 'Dr. Lutfi Hakim');
