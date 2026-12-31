/** Identity and copy. Every fact here was checked against the organisation's own channels on 31 Dec 2026. */
export const siteData = {
	name: 'SAPALA 67',
	fullName: 'Santri Pecinta Alam 67',
	motto: 'Mengenalimu untuk Mengenali-Nya',
	pledge: 'Tabah sampai akhir',
	description:
		'SAPALA 67 (Santri Pecinta Alam) adalah organisasi pecinta alam di Pesantren Persatuan Islam 67 Benda, Tasikmalaya. Berdiri di puncak Gunung Ciremai pada 12 November 2004.',
	founder: 'Ust. Budi Setiadi',
	foundedOn: '2004-11-12',
	foundedAt: 'Puncak Gunung Ciremai',
	summitElevation: 3078,
	basecampElevation: 356,
	/** Highest angkatan announced so far (Pengenalan Lapangan Angkatan XXV, November 2026). */
	latestAngkatan: 25,
	url: 'https://sapala67.pages.dev',
	basecamp: 'Pesantren Persatuan Islam 67 Benda',
	address: 'Jln. Benda-Nagarasari No. 15, Cipedes, Tasikmalaya 46132',
	social: {
		instagram: 'https://www.instagram.com/sapala67tsm/',
		youtube: 'https://www.youtube.com/@sapala67tasikmalaya93'
	},
	aboutIntro:
		'Santri Pecinta Alam adalah organisasi ekstra sekolah Pesantren Persatuan Islam 67 Benda. Di sini santri yang peduli pada lingkungan hidup menyalurkan bakatnya, melatih dan menempa diri di alam bebas, dan berdakwah lewat kegiatan itu.',
	aboutStory:
		'Ust. Budi Setiadi mendirikan SAPALA 67 pada 12 November 2004, ditandai dengan pelantikan angkatan pertama di puncak Gunung Ciremai. Sejak hari itu kegiatan lingkungan hidup dan petualangan di alam bebas tidak pernah berhenti.',
	aboutMembership:
		'Keanggotaan SAPALA 67 berlaku seumur hidup. Itu bentuk pengabdian kepada Allah SWT lewat kegiatan melestarikan lingkungan hidup, tanggung jawab yang tidak punya tanggal selesai.',
	vision:
		'Mewujudkan generasi santri yang cinta alam, berakhlak mulia, dan berdaya saing dalam bidang kepencintaan alam.',
	mission: [
		'Melatih fisik, mental, dan spiritual santri melalui kegiatan alam bebas',
		'Menumbuhkan kesadaran dan kepedulian terhadap kelestarian lingkungan',
		'Mengembangkan kemampuan teknis kepencintaan alam yang profesional',
		'Memperkuat ikatan persaudaraan antaranggota dan masyarakat',
		'Mengharumkan nama pesantren dan bangsa di tingkat daerah maupun nasional'
	],
	goals: [
		'Dakwah bi lisanil hal',
		'Mendidik anggota untuk berpikir dan bertindak lebih dewasa dalam mengelola organisasi',
		'Mengembangkan minat, bakat, dan kemampuan anggota agar lebih maksimal',
		'Mendidik dan membina anggota agar kreatif'
	],
	activityForms: [
		'Berpartisipasi aktif dalam pelestarian lingkungan hidup dan kebersihan, di pesantren maupun di luar',
		'Observasi desa binaan',
		'Silaturahim dengan masyarakat dan alam',
		'Tadabur alam',
		'Diskusi interaktif dalam usaha pemberdayaan masyarakat'
	]
};

export const navLinks = [
	{ label: 'Tentang', href: '/tentang' },
	{ label: 'Kegiatan', href: '/kegiatan' },
	{ label: 'Atlas', href: '/#atlas' },
	{ label: 'Agenda', href: '/kegiatan#agenda' },
	{ label: 'Jurnal', href: '/artikel' },
	{ label: 'Buku Langkah', href: '/goal' },
	{ label: 'Kontak', href: '/#kontak' }
];

/** Homepage chapters, named as trail posts. Drives the altimeter and its tick marks. */
export const chapters = [
	{ id: 'tentang', label: 'Asal Mula' },
	{ id: 'kegiatan', label: 'Perjalanan' },
	{ id: 'atlas', label: 'Atlas Ekspedisi' },
	{ id: 'jejak', label: 'Jejak' },
	{ id: 'galeri', label: 'Hidup di Alam' },
	{ id: 'agenda', label: 'Agenda' },
	{ id: 'artikel', label: 'Jurnal Lapangan' },
	{ id: 'kontak', label: 'Ikut Melangkah' }
];

export const coreValues = [
	{
		title: 'Pendidikan',
		description: 'Membentuk karakter dan kompetensi melalui pendidikan kepencintaan alam yang terstruktur.'
	},
	{
		title: 'Ekspedisi',
		description: 'Menjelajahi setiap sudut alam Indonesia dengan semangat petualangan dan keberanian.'
	},
	{
		title: 'Konservasi',
		description: 'Menjaga lingkungan tetap lestari untuk generasi yang datang sesudah kita.'
	},
	{
		title: 'Pengabdian',
		description: 'Mengabdi untuk masyarakat dan lingkungan melalui kegiatan nyata yang bermanfaat.'
	},
	{
		title: 'Persaudaraan',
		description: 'Mempererat ukhuwah antaranggota dalam satu wadah SAPALA 67.'
	}
];

/** x and y are percentages on the emblem artwork. */
export const logoPhilosophy = [
	{
		title: 'Bintang kompas',
		x: 50,
		y: 14,
		description:
			'Arah, petualangan, dan cita-cita luhur. Kompas menunjukkan jalan yang benar dalam setiap langkah perjalanan.'
	},
	{
		title: 'Gunung',
		x: 66,
		y: 27,
		description:
			'Tantangan dan ketinggian cita-cita yang harus diraih. Gunung mengajarkan ketabahan, kesabaran, dan keberanian.'
	},
	{
		title: 'Tali',
		x: 14,
		y: 62,
		description:
			'Persaudaraan dan kekuatan ikatan antarsesama. Tali menyatukan setiap orang menjadi satu kesatuan yang tangguh.'
	},
	{
		title: 'Jejak kaki',
		x: 36,
		y: 55,
		description:
			'Eksplorasi, perjalanan, dan pengabdian. Setiap langkah adalah sejarah dan sumbangan nyata untuk alam dan masyarakat.'
	},
	{
		title: 'Pena dan tinta',
		x: 51,
		y: 64,
		description:
			'Intelektualitas, dokumentasi, dan pelestarian sejarah organisasi. Ilmu adalah bekal utama setiap langkah.'
	}
];
