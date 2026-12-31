import type { PhotoId } from './photos';

const post = (code: string) => `https://www.instagram.com/sapala67tsm/p/${code}/`;

export type Operation = { title: string; date: string; note: string; source?: string };

export type AtlasRecord = {
	id: string;
	name: string;
	region: string;
	lat: number;
	lon: number;
	/** Flag height in rem. Shorter where a neighbour on the same latitude would cover the name. */
	staff?: number;
	/** "area" means the posts name only the district, so the marker sits on its centre. */
	precision: 'titik' | 'area';
	story: string;
	operations: Operation[];
	photos: PhotoId[];
};

/** Only places the organisation has published itself. Coordinates: OpenStreetMap and Wikipedia. */
export const atlas: AtlasRecord[] = [
	{
		id: 'ciremai',
		name: 'Gunung Ciremai',
		region: 'Kuningan dan Majalengka, Jawa Barat',
		lat: -6.892,
		lon: 108.408,
		precision: 'titik',
		story:
			'Angkatan pertama dilantik di puncak ini, 3.078 meter di atas permukaan laut. Garis kontur di seluruh situs ini diambil dari bentuk gunungnya.',
		operations: [
			{
				title: 'Pelantikan angkatan pertama',
				date: '12 November 2004',
				note: 'Hari berdirinya SAPALA 67, dipimpin Ust. Budi Setiadi.'
			}
		],
		photos: []
	},
	{
		id: 'golkar',
		name: 'Pegunungan Golkar',
		region: 'Ciamis, Jawa Barat',
		lat: -7.3132,
		lon: 108.4049,
		staff: 2.1,
		precision: 'area',
		story:
			'Hutan pinus tempat calon anggota membaca peta, membangun bivak, dan belajar bergerak sebagai regu.',
		operations: [
			{
				title: 'Pengenalan Lapangan Angkatan XXV',
				date: '6 November 2026',
				note: 'Pertemuan pertama angkatan ke-25 dengan medan.',
				source: post('DfWfgmjvsiY')
			},
			{
				title: 'Pendidikan Dasar Angkatan XXIV',
				date: '15–17 Juni 2026',
				note: 'Tiga hari navigasi, bivak, dan materi di dalam hutan.',
				source: post('DamkqLUiQ_q')
			}
		],
		photos: ['pd24-navigasi', 'pd24-materi', 'pd24-hutan', 'pl25-golkar']
	},
	{
		id: 'gua-walet',
		name: 'Gua Walet',
		region: 'Kec. Sukaraja, Kab. Tasikmalaya',
		lat: -7.4353,
		lon: 108.1672,
		precision: 'area',
		story:
			'Menyusuri lorong berair sambil mengenali akar yang menembus batu, miselium jamur, dan stalaktit yang masih tumbuh.',
		operations: [
			{
				title: 'Masa Bimbingan Divisi Caving',
				date: '11 September 2026',
				note: 'Leave nothing but footprints, kill nothing but time.',
				source: post('DdixPoxiduE')
			}
		],
		photos: ['gua-walet-air', 'gua-walet-telusur', 'gua-walet-ornamen']
	},
	{
		id: 'galunggung',
		name: 'Galunggung, Kawah Purba',
		region: 'Tasikmalaya, Jawa Barat',
		lat: -7.2567,
		lon: 108.0771,
		precision: 'titik',
		story: 'Medan gunung hutan untuk anggota muda, di lereng gunung api yang terlihat dari kota.',
		operations: [
			{
				title: 'Masa Bimbingan Angkatan XXIV',
				date: '21 Desember 2026',
				note: 'MABIM gunung hutan, mengundang seluruh keluarga besar IKABA.',
				source: post('DhEpnFFx_7L')
			}
		],
		photos: []
	},
	{
		id: 'basecamp',
		name: 'Pesantren Persis 67 Benda',
		region: 'Cipedes, Kota Tasikmalaya',
		lat: -7.3145,
		lon: 108.2236,
		precision: 'area',
		story:
			'Titik berangkat dan titik pulang. Apel, serah terima, dan latihan panjat berlangsung di halaman ini.',
		operations: [
			{
				title: 'Pelepasan siswa Pendidikan Dasar XXIV',
				date: 'Juni 2026',
				note: 'Regu berangkat dari pesantren menuju Pegunungan Golkar.',
				source: post('DamkqLUiQ_q')
			}
		],
		photos: ['pd24-tongkat', 'pd24-barisan', 'pd24-longmarch']
	}
];

export type Milestone = {
	year: string;
	title: string;
	body: string;
	photo?: PhotoId;
	link?: { label: string; href: string };
	/** An honest hole in the archive, shown as such. */
	gap?: boolean;
};

export const milestones: Milestone[] = [
	{
		year: '2004',
		title: 'Dilantik di puncak',
		body: 'Pada 12 November, Ust. Budi Setiadi mendirikan SAPALA 67. Angkatan pertama dilantik di puncak Gunung Ciremai.'
	},
	{
		year: '2005–2017',
		title: 'Arsip yang belum pulang',
		body: 'Tahun-tahun ini dijalani banyak angkatan, tetapi foto dan catatannya belum terkumpul di sini. Kalau kamu menyimpannya, kami ingin mendengarnya.',
		gap: true,
		link: { label: 'Kirim cerita angkatanmu', href: '/#kontak' }
	},
	{
		year: '2018',
		title: 'Bakti sosial terdokumentasi',
		body: 'Baksos 2018 menjadi dokumentasi pengabdian tertua yang masih tersimpan di Instagram resmi, disusul baksos 2019 dan 2022.',
		link: { label: 'Lihat sorotan Instagram', href: 'https://www.instagram.com/sapala67tsm/' }
	},
	{
		year: '2021',
		title: 'Badai Heulang Cikalong',
		body: 'Angkatan BHC merilis video pertama di kanal YouTube: potongan kegiatan yang mengenalkan organisasi kepada siapa saja.',
		link: { label: 'Tonton Welcome', href: 'https://www.youtube.com/watch?v=D23U4ma6PSQ' }
	},
	{
		year: '2022',
		title: 'Perintis bercerita',
		body: 'Ust. Budi, Zein R. Himam dari IKABA, dan Ahmad Saeful R., Ketua Umum masa jihad 2021–2022, merekam sejarah organisasi dalam satu wawancara.',
		link: { label: 'Tonton wawancara', href: 'https://www.youtube.com/watch?v=ZPEH-sOfXmo' }
	},
	{
		year: '2023',
		title: 'Banyu Langit',
		body: 'Angkatan ke-19 menerbitkan trailer dokumenter SAPALA 67.',
		link: { label: 'Tonton trailer', href: 'https://www.youtube.com/watch?v=fJgcNirTTR8' }
	},
	{
		year: '2024',
		title: 'Podium arung jeram',
		body: 'Anggota dari MA Persis Benda meraih Juara 1 Head to Head dan Juara 2 Sprint di Kejurkot Arung Jeram FAJI Kota Tasikmalaya.'
	},
	{
		year: '2026',
		title: 'Angkatan XXIV dan XXV',
		body: 'Pendidikan Dasar XXIV di Pegunungan Golkar, susur Gua Walet, MABIM Galunggung, dan pertemuan pertama angkatan ke-25. Pada 12 November, SAPALA 67 genap 22 tahun.',
		photo: 'milad22-hutan'
	}
];

export type Video = { id: string; title: string; duration: string; caption: string };

export const videos = {
	trailer: {
		id: 'fJgcNirTTR8',
		title: 'SAPALA 67 Official Trailer',
		duration: '0:36',
		caption: 'Dokumenter karya Angkatan 19, Banyu Langit'
	},
	interview: {
		id: 'ZPEH-sOfXmo',
		title: 'Wawancara tentang SAPALA 67',
		duration: '10:26',
		caption: 'Ust. Budi Setiadi, Zein R. Himam, dan Ahmad Saeful R.'
	},
	welcome: {
		id: 'D23U4ma6PSQ',
		title: 'Welcome',
		duration: '1:45',
		caption: 'Potongan kegiatan, karya Badai Heulang Cikalong'
	}
} satisfies Record<string, Video>;

export const people = [
	{ role: 'Perintis', name: 'Ust. Budi Setiadi', note: 'Mendirikan SAPALA 67 pada 12 November 2004' },
	{ role: 'Pembina', name: 'May Ahmada Umbara', note: 'Mengemban amanah sejak Agustus 2026' },
	{ role: 'Keluarga besar', name: 'IKABA', note: 'Ikatan Keluarga Besar Sapala 67, rumah bagi seluruh angkatan' }
];
