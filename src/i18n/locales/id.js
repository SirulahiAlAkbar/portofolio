/**
 * Bahasa Indonesia (bahasa utama).
 * - Teks bertanda [lengkapi: ...] adalah placeholder — isi juga di en.js, de.js, ja.js.
 * - about.statement: kata di dalam {kurung kurawal} tampil dengan gaya serif aksen.
 * - {name}, {institution}, {cohort} diisi otomatis.
 */
export default {
  meta: {
    title: 'Sirulahi Al Akbar — Portofolio',
    description:
      'Portofolio Sirulahi Al Akbar — mahasiswa D4 Teknologi Rekayasa Elektro, Sekolah Vokasi UGM. Proyek Arduino: radar, sensor air, sensor api, dan mobil remote.',
  },
  site: {
    role: 'Mahasiswa D4 Teknologi Rekayasa Elektro',
    institution: 'Sekolah Vokasi UGM — Departemen Teknik Elektro dan Informatika',
    availability: 'Terbuka untuk diskusi proyek dan kolaborasi',
  },
  sections: {
    hero: 'Beranda',
    playground: 'Playground',
    about: 'Tentang',
    work: 'Proyek',
    skills: 'Keahlian',
    contact: 'Kontak',
  },
  hero: {
    kicker: 'Mahasiswa D4 TRE — Sekolah Vokasi UGM',
    // Kata kedua tampil dengan gaya serif aksen.
    lines: ['Ide,', 'kode,', 'nyala.'],
    intro:
      'Saya merakit dan memprogram proyek elektronika berbasis Arduino — sensor, servo, dan motor yang merespons dunia nyata.',
    hintTouch: 'Ketuk bentuk biru',
    hintPointer: 'Mendekat · klik bentuknya',
  },
  about: {
    statement:
      'Saya belajar elektronika dengan cara paling jujur: {merakit,} mengukur, lalu memperbaiki. Setiap proyek dimulai dari papan Arduino dan beberapa kabel, lalu berakhir sebagai sesuatu yang bisa {bergerak.}',
    body: [
      'Saya {name}, mahasiswa D4 Teknologi Rekayasa Elektro di {institution}, angkatan {cohort}.',
      'Proyek di halaman ini saya buat dengan Arduino Uno: radar ultrasonik, sensor air, sensor api, dan mobil remote. Saat ini saya sedang belajar Python dasar dan penggunaan berbagai alat ukur listrik.',
    ],
    statLabels: ['Angkatan', 'Proyek ditampilkan', 'Alat & teknologi'],
    sticker: ['Rakit', 'sendiri'],
    portraitAlt: 'Potret ilustrasi {name} (sementara)',
    figure: 'Gbr.',
  },
  projects: {
    radar: {
      title: 'Radar Sederhana',
      category: 'Sensor · Visualisasi',
      platform: 'Arduino Uno, HC-SR04, Servo, Processing',
      summary:
        'Sensor ultrasonik HC-SR04 dipasang di atas servo yang berputar bolak-balik. Arduino Uno mengirim data sudut dan jarak lewat serial, lalu sketsa Processing menggambarnya sebagai layar radar.',
      details: [
        'Servo memutar sensor HC-SR04 untuk memindai area di depannya.',
        'Pasangan data sudut dan jarak dikirim dari Arduino Uno lewat komunikasi serial.',
        'Processing membaca data serial dan menampilkannya sebagai layar radar.',
      ],
    },
    'sensor-air': {
      title: 'Sensor Air Sederhana',
      category: 'Sensor · Deteksi air',
      platform: 'Arduino Uno, Modul sensor hujan',
      summary:
        'Arduino Uno membaca modul sensor hujan untuk mendeteksi keberadaan air. Saat air terdeteksi, [lengkapi: indikator/output] memberi tanda.',
      details: [
        'Modul sensor hujan dibaca oleh Arduino Uno untuk mendeteksi air.',
        'Output: [lengkapi: indikator/output, mis. LED, buzzer, atau Serial Monitor].', // TODO
        '[lengkapi: catatan tambahan, mis. ambang batas pembacaan].', // TODO
      ],
    },
    'sensor-api': {
      title: 'Sensor Api Sederhana',
      category: 'Sensor · Deteksi api',
      platform: 'Arduino Uno, Modul sensor api (flame sensor)',
      summary:
        'Arduino Uno membaca modul sensor api (flame sensor) untuk mendeteksi nyala api di dekatnya. Saat api terdeteksi, [lengkapi: indikator/output] memberi tanda.',
      details: [
        'Modul flame sensor dibaca oleh Arduino Uno untuk mendeteksi nyala api.',
        'Output: [lengkapi: indikator/output, mis. LED, buzzer, atau Serial Monitor].', // TODO
        '[lengkapi: catatan tambahan, mis. jarak deteksi yang diuji].', // TODO
      ],
    },
    'mobil-remote': {
      title: 'Mobil Remote Sederhana',
      category: 'Robotika · Kendali',
      platform: 'Arduino Uno, [lengkapi: driver motor], [lengkapi: modul kendali]', // TODO
      summary:
        'Mobil kecil yang dikendalikan dari jarak jauh dengan Arduino Uno sebagai otaknya. Metode kendali: [lengkapi]. Driver motor: [lengkapi].',
      details: [
        'Arduino Uno menerima perintah dan mengatur arah gerak motor.',
        'Metode kendali: [lengkapi: mis. Bluetooth, IR, atau RF].', // TODO
        'Driver motor: [lengkapi: nama modul driver motor].', // TODO
      ],
    },
  },
  skills: [
    {
      title: 'Mikrokontroler',
      blurb: 'Memprogram Arduino Uno untuk membaca input dan mengendalikan output.',
      items: ['Arduino Uno', 'Arduino C/C++', 'Arduino IDE'],
    },
    {
      title: 'Sensor & Aktuator',
      blurb: 'Membaca kondisi di sekitar, lalu menggerakkan sesuatu sebagai jawabannya.',
      items: ['HC-SR04', 'RFID', 'Sensor hujan', 'Sensor api', 'Servo'],
    },
    {
      title: 'Desain & Simulasi',
      blurb: 'Mencoba rangkaian di simulator dan menggambar skema sebelum dirakit.',
      items: ['Tinkercad', 'Wokwi', 'KiCad', 'Processing'],
    },
    {
      title: 'Software & Dokumentasi',
      blurb: 'Menulis program pendukung dan mendokumentasikan hasil kerja dengan rapi.',
      items: ['Python dasar', 'Dasar algoritma', 'VS Code', 'LaTeX'],
    },
  ],
  ui: {
    skipLink: 'Langsung ke konten',
    nav: {
      home: 'kembali ke atas',
      menu: 'Menu',
      close: 'Tutup',
      main: 'Navigasi utama',
      language: 'Pilih bahasa',
    },
    preloader: {
      portfolio: 'Portofolio',
      status: 'Menyiapkan rangkaian',
      loading: 'Memuat portofolio',
      parts: ['resistor', 'sensor', 'servo', 'LED'],
      ready: 'Siap',
      hello: 'Halo, selamat datang di portofolio',
      enter: 'Masuk',
      hint: 'atau tekan',
    },
    cursor: { view: 'Lihat', drag: 'Seret', play: 'Main', copy: 'Salin', close: 'Tutup' },
    scroll: { aria: 'Gulir ke playground', ring: 'Gulir & main · Gulir & main · ' },
    playground: {
      title: ['Meja', 'komponen', 'lepas.'],
      copy: 'Enam belas benda, satu aturan: semuanya punya bobot. Mirip merakit rangkaian — mulai dari komponen lepas, lalu cari tahu bagaimana semuanya bekerja bersama.',
      touch: [
        ['Ketuk', 'benda untuk menendangnya'],
        ['Ketuk', 'meja untuk gelombang kejut'],
      ],
      pointer: [
        ['Seret', 'untuk mengangkat · lepas untuk melempar'],
        ['Klik', 'meja untuk gelombang kejut'],
        ['Magnet', 'menarik semua benda ke kursor'],
      ],
      loading: 'Menyiapkan meja…',
      figure: 'Gbr. 02 — Studi fisika',
      throws: 'Lemparan',
      dock: 'Kontrol playground',
      gravityOn: 'Gravitasi',
      zeroG: 'Nol-G',
      magnet: 'Magnet',
      shake: 'Guncang',
      reset: 'Reset',
    },
    projects: {
      title: ['Proyek', 'pilihan'],
      note: 'Empat proyek berbasis Arduino Uno — dari sensor sederhana sampai mobil remote.',
      open: 'Buka proyek',
      detail: 'Detail proyek',
      close: 'Tutup',
      closeAria: 'Tutup proyek',
      meta: { platform: 'Komponen', category: 'Kategori', year: 'Tahun' },
      imageAlt: 'gambar proyek',
      github: 'GitHub',
      demo: 'Video demo',
      linksSoon: 'Tautan segera ditambahkan',
      next: 'Proyek berikutnya',
    },
    skills: {
      title: ['Kotak', 'perkakas'],
      lede: 'Empat area yang saya pelajari dan pakai di proyek — dari memilih sensor sampai menulis dan mendokumentasikan kode.',
      hint: 'Terus gulir →',
      marquee: 'Alat dan teknologi yang saya gunakan',
    },
    contact: {
      title1: 'Punya ide',
      title2: ['untuk ', 'dirakit', '?'],
      cta: ['Ajak', 'diskusi'],
      subject: 'Diskusi proyek',
      email: 'Email',
      copyAria: 'Salin alamat email',
      copied: 'Tersalin ke papan klip',
      elsewhere: 'Di tempat lain',
      status: 'Status',
      localTime: 'waktu setempat',
    },
    footer: {
      navAria: 'Navigasi footer',
      nav: 'Navigasi',
      social: 'Sosial',
      top: 'Kembali ke atas',
      built: 'Dibuat dengan React, Three.js, GSAP',
    },
  },
}
