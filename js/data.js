/*
 * ENGINEERING PORTFOLIO SYSTEM: content file.
 * Semua isi diambil dari CV (assets/documents/CV_Sirulahi_Al_Akbar.pdf).
 * Field yang tidak ada di CV dibiarkan kosong/null dan tidak ditampilkan.
 */

export const profile = {
  partNo: 'SAA-EET26', // document label in the datasheet layout (initials + programme + entry year)
  firstName: 'Sirulahi',
  lastName: 'Al Akbar',
  id: 'engineer_001',
  role: 'Electrical Engineering Technology Student',
  university: 'Gadjah Mada University',
  major: 'Electrical Engineering Technology',
  location: 'Bekasi, Jawa Barat',
  // one-line hero intro, condensed from the CV summary
  tagline: 'Hands-on projects with Arduino, sensors and microcontrollers.',
  /*
   * Foto utama hero + footer. Belum ada foto asli: ganti dengan
   * PNG/WebP latar transparan, rasio ~4:5, mis. 'assets/images/profile.webp'.
   */
  photo: 'assets/images/profile.png',
  photoAlt: 'Foto Sirulahi Al Akbar',
  cv: 'assets/documents/CV_Sirulahi_Al_Akbar.pdf',
};

/* Datasheet front page. Every line is a condensed statement from the CV. */
export const datasheet = {
  features: [
    'Electrical Engineering Technology student at Gadjah Mada University, 2026 to present',
    'Hands-on work with Arduino, sensors and microcontrollers',
    'Five Arduino-based projects, from sensor systems to an RFID access gate',
    'Circuit design and simulation in Wokwi and Tinkercad',
    'Scientific documentation in LaTeX, basic Python in Google Colab',
    'Teamwork, discipline and sportsmanship from school extracurriculars',
  ],
  applications: ['Electronics', 'Automation', 'Emerging technologies'],
};

export const about = {
  lead: 'I am an Electrical Engineering Technology student with a strong interest in electronics, automation, and emerging technologies.',
  body: [
    'I enjoy learning how things work and applying my knowledge through hands-on projects, especially those involving Arduino, sensors, and microcontrollers.',
  ],
  education: [
    { period: '2026 – Present', title: 'Electrical Engineering Technology', place: 'Gadjah Mada University' },
    { period: '2021 – 2024', title: 'Mathematics and Natural Sciences (MIPA)', place: 'SMAN 1 Cikarang Utara' },
  ],
  interests: ['Electronics', 'Automation', 'Emerging technologies'],
  // Hobi dari pemilik (bukan dari CV), ditambahkan atas permintaannya.
  hobbies: ['Drawing', 'Playing music', 'Fishing', 'Chess', 'Football', 'Badminton'],
  goal: 'I am eager to gain more experience, improve my technical skills, and explore new ideas in electrical engineering.',
};

/*
 * Projects & Activities dari CV. CV tidak mencantumkan tahun, status, atau foto,
 * jadi plate memakai nomor urut dan gambar skema generik bernomor.
 * images[1] (opsional) = plate samping. link: null = tidak ditampilkan.
 */
export const projects = [
  {
    title: 'Remote-controlled car',
    summary: 'Designed and assembled a remote-controlled car using Arduino Uno as the main controller.',
    tech: ['Arduino Uno'],
    images: ['assets/images/project-01.svg'],
    // Video rakitan dari pemilik; versi web dikompres dari assets/images/project rc car.mp4.
    video: 'assets/video/rc-car.mp4',
    poster: 'assets/video/rc-car.jpg',
    link: null,
  },
  {
    title: 'Rain & flame detection',
    summary: 'Implemented rain and flame detection systems through Arduino-based sensor interfacing.',
    tech: ['Arduino', 'Sensor interfacing'],
    images: ['assets/images/project-02.svg'],
    link: null,
  },
  {
    title: 'RFID access gate',
    summary: 'Developed an RFID-based access gate system controlled by an Arduino.',
    tech: ['Arduino', 'RFID'],
    images: ['assets/images/project-03.svg'],
    link: null,
  },
  {
    title: 'Radar prototype',
    summary: 'Built a simple radar prototype using Arduino to detect objects within range.',
    tech: ['Arduino'],
    images: ['assets/images/project-04.svg'],
    link: null,
  },
  {
    title: 'Distance measurement',
    summary: 'Developed a simple distance measurement system using Arduino and a distance sensor.',
    tech: ['Arduino', 'Distance sensor'],
    images: ['assets/images/project-05.svg'],
    link: null,
  },
];

/*
 * Experience dari CV. image: null = tidak ada foto kegiatan, figur disembunyikan.
 * current: true hanya untuk posisi yang masih dijalani.
 */
export const experience = [
  // Dua entri ini dari pemilik langsung (belum ada di CV). Tahun dan deskripsi belum diberikan, jadi dikosongkan.
  {
    year: '',
    org: 'PK2L Culture Festival, Gadjah Mada University',
    role: 'Committee member',
    desc: '',
    image: null,
  },
  {
    year: '',
    org: 'Micro Club',
    role: 'Programmer Division',
    desc: '',
    image: null,
  },
  {
    year: '2021 – 2022',
    org: 'SMAN 1 Cikarang Utara',
    role: 'Member, Futsal & Badminton Extracurriculars',
    desc: 'Participated actively in futsal and badminton extracurricular programs, developing teamwork, discipline, and sportsmanship.',
    image: null,
  },
];

/* Hard skill (alat sesuai CV) + soft skill. CV tidak memberi level, jadi tidak ada level. */
export const skills = [
  { id: '01', name: 'Embedded Systems & Programming', icon: 'chip', items: ['Arduino Uno', 'Visual Studio Code'] },
  { id: '02', name: 'Scientific Documentation', icon: 'pen', items: ['LaTeX'] },
  { id: '03', name: 'Basic Python Programming', icon: 'code', items: ['Google Colab'] },
  { id: '04', name: 'Circuit Design', icon: 'bolt', items: ['Wokwi', 'Tinkercad'] },
];

export const softSkills = [
  'Analytical Thinking',
  'Eagerness to Learn',
  'Attention to Detail',
  'Adaptability',
  'Teamwork',
  'Time Management',
];

/* Kontak. null = tidak ada di CV, tidak ditampilkan. */
export const contact = {
  email: 'sirullahialakbar2006@mail.ugm.ac.id',
  phone: null,
  linkedin: 'https://www.linkedin.com/in/sirulahialakbar',
  instagram: null,
  github: null,
};

/*
 * Playlist. type 'file' memutar audio dari assets/audio/ (mp3/ogg).
 * type 'synth' membuat ambient pad langsung di browser via Web Audio.
 */
export const playlist = [
  // { type: 'file', title: 'Judul Lagu', artist: 'Artis', src: 'assets/audio/track-01.mp3' },
  { type: 'synth', title: 'Idle Current', artist: 'Generated · Web Audio', root: 220, chord: [0, 3, 7, 10] },
  { type: 'synth', title: 'Grid Frequency', artist: 'Generated · Web Audio', root: 196, chord: [0, 4, 7, 11] },
  { type: 'synth', title: 'Low Ripple', artist: 'Generated · Web Audio', root: 174.6, chord: [0, 5, 7, 12] },
];

/*
 * Tempat di bola bumi footer.
 * - Bekasi: domisili (profile.location) dan sekolah (SMAN 1 Cikarang Utara ada di Kabupaten Bekasi), satu pin.
 * - Yogyakarta: Gadjah Mada University.
 * - dream: negara impian dari pemilik. Titik di tengah negara; nama diambil dari i18n (globe.c.*).
 * edu = indeks about.education untuk periode. tz untuk jam lokal.
 */
export const places = [
  { id: 'ugm', kinds: ['study'], name: 'Yogyakarta', place: 'Gadjah Mada University', edu: 0, lat: -7.7713, lon: 110.3776, tz: 'Asia/Jakarta' },
  { id: 'home', kinds: ['home', 'study'], name: 'Bekasi', place: 'SMAN 1 Cikarang Utara', edu: 1, lat: -6.2383, lon: 106.9756, tz: 'Asia/Jakarta' },
  { id: 'ch', kinds: ['dream'], nameKey: 'globe.c.ch', lat: 46.82, lon: 8.23, tz: 'Europe/Zurich' },
  { id: 'de', kinds: ['dream'], nameKey: 'globe.c.de', lat: 51.17, lon: 10.45, tz: 'Europe/Berlin' },
  { id: 'fi', kinds: ['dream'], nameKey: 'globe.c.fi', lat: 62.4, lon: 25.75, tz: 'Europe/Helsinki' },
  { id: 'jp', kinds: ['dream'], nameKey: 'globe.c.jp', lat: 36.2, lon: 138.25, tz: 'Asia/Tokyo' },
];
