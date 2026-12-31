import type { PhotoId } from './photos';

export type PlateKind = 'contour' | 'river' | 'route' | 'search' | 'rings' | 'village';

export type Activity = {
	slug: string;
	title: string;
	short: string;
	category: 'Diklat' | 'Ekspedisi' | 'Pengabdian' | 'Latihan' | 'Konservasi';
	description: string;
	/** Documentary photo when one exists, otherwise a line plate drawn from the discipline itself. */
	photo?: PhotoId;
	plate?: PlateKind;
	plateNote?: string;
	facts?: string[];
	records?: string[];
	article?: string;
};

export const activities: Activity[] = [
	{
		slug: 'diksar',
		title: 'Pendidikan Dasar',
		short: 'Diksar',
		category: 'Diklat',
		description:
			'Pembinaan awal bagi calon anggota untuk memahami dasar-dasar kepencintaan alam, mental, dan fisik.',
		photo: 'pd24-bivak',
		records: ['golkar'],
		article: 'navigasi-darat-kompas-dan-peta'
	},
	{
		slug: 'mabim',
		title: 'Masa Bimbingan',
		short: 'MABIM',
		category: 'Diklat',
		description:
			'Masa bimbingan dan pengenalan lapangan untuk membangun karakter mandiri dan tangguh, dari gunung hutan sampai lorong gua.',
		photo: 'gua-walet-air',
		records: ['gua-walet', 'galunggung']
	},
	{
		slug: 'pendakian',
		title: 'Pendakian Gunung',
		short: 'Pendakian',
		category: 'Ekspedisi',
		description:
			'Mendaki gunung di berbagai daerah sebagai sarana pelatihan teknis dan pembentukan karakter.',
		plate: 'contour',
		plateNote: 'Garis kontur asli Gunung Ciremai, interval 150 m',
		records: ['ciremai'],
		article: 'persiapan-pendakian-gunung-untuk-pemula'
	},
	{
		slug: 'arung-jeram',
		title: 'Arung Jeram',
		short: 'Arung Jeram',
		category: 'Ekspedisi',
		description:
			'Latihan dan kompetisi arung jeram yang membawa anggota SAPALA 67 meraih prestasi di tingkat kota.',
		plate: 'river',
		plateNote: 'Arus membelah batu, dibaca dari atas',
		facts: [
			'Juara 1 Head to Head, Kejurkot Arung Jeram FAJI Kota Tasikmalaya 2024',
			'Juara 2 Sprint, Kejurkot Arung Jeram FAJI Kota Tasikmalaya 2024'
		]
	},
	{
		slug: 'wall-climbing',
		title: 'Wall Climbing',
		short: 'Panjat',
		category: 'Latihan',
		description: 'Latihan panjat menggunakan dinding yang tersedia di area pesantren.',
		plate: 'route',
		plateNote: 'Topo jalur: pegangan, runner, dan top'
	},
	{
		slug: 'sar',
		title: 'SAR & Pertolongan Pertama',
		short: 'SAR',
		category: 'Diklat',
		description: 'Latihan pencarian dan penyelamatan serta pertolongan pertama di alam bebas.',
		plate: 'search',
		plateNote: 'Pola expanding square, dimulai dari titik terakhir terlihat',
		article: 'p3k-di-alam-bebas'
	},
	{
		slug: 'penghijauan',
		title: 'Penghijauan',
		short: 'Penghijauan',
		category: 'Konservasi',
		description:
			'Penanaman pohon dan pelestarian lingkungan sebagai wujud kepedulian terhadap alam.',
		plate: 'rings',
		plateNote: 'Satu lingkar untuk satu tahun tumbuh',
		article: 'leave-no-trace-7-prinsip-menjaga-alam'
	},
	{
		slug: 'bakti-sosial',
		title: 'Bakti Sosial',
		short: 'Baksos',
		category: 'Pengabdian',
		description:
			'Pengabdian masyarakat berupa sosialisasi lingkungan, pendidikan, dan kemanusiaan di desa binaan.',
		plate: 'village',
		plateNote: 'Jalan setapak menuju desa binaan',
		facts: ['Terdokumentasi di Instagram: Baksos 2018, 2019, dan 2022']
	}
];
