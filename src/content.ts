/* =====================================================================
   SEMUA ISI WEBSITE ADA DI FILE INI.
   Ganti teks di sini; komponen akan menyesuaikan sendiri.
   Kolom yang dikosongkan ('' atau []) tampil sebagai placeholder
   bertanda "Placeholder" supaya kelihatan mana yang belum diisi.
   ===================================================================== */

export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string; // contoh: '2025'. Kosong = placeholder
  summary: string;
  description: string;
  tools: string[];
  art: 'radar' | 'rfid' | 'car' | 'api' | 'hujan' | 'jarak';
  tone: 'ember' | 'amber' | 'ink';
  codeUrl: string; // tautan GitHub proyek. Kosong = placeholder
  demoUrl: string; // tautan video demo. Kosong = placeholder
};

export type Experience = {
  org: string;
  role: string;
  period: string;
  place?: string;
  summary: string;
  responsibilities: string[];
  achievements: string[];
  photos: string[]; // taruh file di folder public/, lalu tulis mis. './foto/culfest-1.jpg'
};

export const site = {
  name: 'Sirulahi Al Akbar',
  shortName: 'Sirulahi',
  role: 'Mahasiswa D4 Teknologi Rekayasa Elektro',
  school: 'Sekolah Vokasi UGM',
  location: 'Sleman, Yogyakarta',
  timeZone: 'Asia/Jakarta',
  status: 'Aktif kuliah di UGM',
  // Kalimat pembuka di bagian atas: bagian pertama hitam, bagian kedua abu-abu
  headlineLead: 'Sirulahi, mahasiswa Teknologi Rekayasa Elektro di Sekolah Vokasi UGM.',
  headlineRest: 'Saya merakit alat kecil dengan Arduino, dari radar ultrasonik sampai portal RFID.',
  // Bagian atas (hero): dua kata besar, label kecil, dan foto tanpa latar (PNG transparan di folder public/)
  heroWords: ['SIRUL', 'AKBAR'] as [string, string],
  heroTag: 'Angkatan 2026',
  heroCutout: './pp-cutout.png', // kalau file belum ada, hero memakai foto di bawah dalam kartu
  photo: './pp.jpeg', // contoh: './foto-profil.jpg' (taruh file di folder public/)
  email: 'sirullahialakbar2006@mail.ugm.ac.id',
  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/sirulahialakbar' },
    { label: 'GitHub', url: 'https://github.com/SirulahiAlAkbar' },
    { label: 'Instagram', url: '' } // isi tautan Instagram
  ]
};

export const about = {
  lead: 'Saya Sirulahi, mahasiswa angkatan 2026 di Sekolah Vokasi UGM.',
  body: [
    'Saya belajar elektronika dengan cara yang paling saya sukai: merakit. Radar ultrasonik, portal RFID, mobil remote, dan beberapa sensor sederhana adalah alat yang sudah saya buat dengan Arduino Uno.',
    'Sekarang saya sedang belajar Python dasar dan cara memakai berbagai alat ukur listrik.'
  ],
  philosophy: '', // tulis prinsip kerjamu sendiri, satu atau dua kalimat
  traits: ['Berpikir analitis', 'Teliti', 'Mau belajar', 'Mudah beradaptasi'],
  interests: ['Catur', 'Menggambar'],
  techInterests: ['Arduino dan sensor', 'Python dasar', 'Alat ukur listrik']
};

export const experiences: Experience[] = [
  {
    org: 'Culfest',
    role: 'Calon panitia divisi PK2L',
    period: '2026',
    summary: 'Divisi perlengkapan dan keamanan acara.',
    responsibilities: ['Penanggung jawab perlengkapan dan keamanan acara'],
    achievements: [],
    photos: []
  },
  {
    org: 'Ekstrakurikuler Futsal',
    role: 'Anggota',
    period: 'Masa SMA',
    place: 'SMAN 1 Cikarang Utara',
    summary: '',
    responsibilities: [],
    achievements: [],
    photos: []
  },
  {
    org: 'Ekstrakurikuler Badminton',
    role: 'Anggota',
    period: 'Masa SMA',
    place: 'SMAN 1 Cikarang Utara',
    summary: '',
    responsibilities: [],
    achievements: [],
    photos: []
  }
];

export const projects: Project[] = [
  {
    slug: 'radar',
    title: 'Radar sederhana',
    category: 'Sensor',
    year: '',
    summary: 'Servo memutar sensor ultrasonik dan Processing menggambar layar radarnya.',
    description:
      'Sensor ultrasonik HC-SR04 dipasang di atas servo yang berputar dari 0 sampai 180 derajat. Arduino mengirim sudut dan jarak ke Processing, lalu Processing menggambar layar radar di laptop.',
    tools: ['Arduino Uno', 'HC-SR04', 'Servo', 'Processing'],
    art: 'radar',
    tone: 'ink',
    codeUrl: '',
    demoUrl: ''
  },
  {
    slug: 'rfid',
    title: 'Portal RFID',
    category: 'Sistem kendali',
    year: '',
    summary: 'Palang terbuka hanya untuk kartu yang terdaftar.',
    description: 'Modul pembaca membaca kartu RFID. Kalau kartunya terdaftar, servo mengangkat palang portal.',
    tools: ['Arduino Uno', 'RFID', 'Servo'],
    art: 'rfid',
    tone: 'amber',
    codeUrl: '',
    demoUrl: ''
  },
  {
    slug: 'mobil',
    title: 'Mobil remote',
    category: 'Robotik',
    year: '',
    summary: 'Mobil kecil yang dijalankan dari jarak jauh.',
    description: 'Mobil kecil dengan Arduino Uno sebagai pengendali, dijalankan dari jarak jauh.',
    tools: ['Arduino Uno', 'Motor'],
    art: 'car',
    tone: 'ember',
    codeUrl: '',
    demoUrl: ''
  },
  {
    slug: 'api',
    title: 'Sensor api',
    category: 'Sensor',
    year: '',
    summary: 'Memberi tanda saat ada nyala api di dekatnya.',
    description: 'Sensor api menangkap nyala api di dekatnya, lalu Arduino memberi tanda peringatan.',
    tools: ['Arduino Uno', 'Sensor api'],
    art: 'api',
    tone: 'ink',
    codeUrl: '',
    demoUrl: ''
  },
  {
    slug: 'hujan',
    title: 'Sensor hujan',
    category: 'Sensor',
    year: '',
    summary: 'Melaporkan saat tetesan air jatuh ke panel sensor.',
    description: 'Panel sensor mendeteksi tetesan air dan Arduino melaporkan saat hujan turun.',
    tools: ['Arduino Uno', 'Sensor hujan'],
    art: 'hujan',
    tone: 'amber',
    codeUrl: '',
    demoUrl: ''
  },
  {
    slug: 'jarak',
    title: 'Sensor jarak',
    category: 'Sensor',
    year: '',
    summary: 'Mengukur jarak benda dengan gelombang ultrasonik.',
    description: 'Mengukur jarak benda di depannya dengan gelombang ultrasonik dari HC-SR04.',
    tools: ['Arduino Uno', 'HC-SR04'],
    art: 'jarak',
    tone: 'ember',
    codeUrl: '',
    demoUrl: ''
  }
];

/* Keahlian. Komponen yang namanya sama dengan isi "tools" proyek
   otomatis tersambung ke proyek itu di bagian Keahlian. */
export const skillGroups: { group: string; items: string[] }[] = [
  { group: 'Komponen', items: ['Arduino Uno', 'HC-SR04', 'RFID', 'Servo', 'Sensor api', 'Sensor hujan'] },
  { group: 'Perangkat lunak', items: ['Arduino IDE', 'Processing', 'Wokwi', 'Tinkercad', 'KiCad', 'VS Code', 'LaTeX'] },
  { group: 'Bahasa', items: ['C/C++ untuk Arduino', 'Python dasar'] }
];

export const soundtrack = {
  // Tempel tautan playlist Spotify, mis. 'https://open.spotify.com/playlist/37i9dQZF1DXcBWIGoYBM5M'
  spotifyUrl: 'https://open.spotify.com/playlist/4IDxoBmBaLQpHxnDXvHQUp',
  title: '', // judul playlist
  note: '' // satu kalimat tentang playlist ini
};
