/**
 * ──────────────────────────────────────────────────────────────
 *  DATA BERSAMA (sama untuk semua bahasa).
 *  Teks per bahasa ada di src/i18n/locales/{id,en,de,ja}.js.
 *  Gambar proyek ada di /public/images/projects (SVG placeholder 4:3).
 *  Cari "TODO" untuk melihat data yang masih harus dilengkapi.
 * ──────────────────────────────────────────────────────────────
 */

/** Path ke file di /public yang tetap benar saat situs di-deploy di sub-folder (GitHub Pages). */
export const asset = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

export const site = {
  name: 'Sirulahi Al Akbar',
  shortName: 'S.A',
  // Nama raksasa di footer: dibuat pendek supaya tidak meluber.
  footerMark: 'Sirulahi',
  cohort: '2026',
  location: 'Yogyakarta, ID',
  timezone: 'Asia/Jakarta',
  email: 'sirullahialakbar2006@mail.ugm.ac.id',
  socials: [
    { label: 'GitHub', href: 'https://github.com/SirulahiAlAkbar' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sirulahialakbar' },
  ],
  // Potret ditampilkan di bingkai 4:5 (object-fit: cover), jadi foto dipotong ke tengah.
  portrait: asset('images/pp.jpeg'),
}

/** Urutan section. Labelnya ada di file bahasa (sections). */
export const sectionIds = ['hero', 'playground', 'about', 'work', 'skills', 'contact']

/**
 * Data proyek yang tidak diterjemahkan. Judul, kategori, komponen, ringkasan
 * dan detail ada di file bahasa (projects.<id>).
 * hover: 'wipe' | 'iris' | 'split' | 'tilt' — gaya reveal preview tiap proyek.
 * links: isi URL untuk menampilkan tautan; kosong = "Tautan segera ditambahkan".
 */
export const projectsBase = [
  {
    id: 'radar',
    year: '—', // TODO: isi tahun pembuatan
    image: asset('images/projects/radar.svg'), // TODO: ganti dengan foto proyek
    hover: 'wipe',
    links: { github: '', demo: '' }, // TODO: isi tautan GitHub / video demo
  },
  {
    id: 'sensor-air',
    year: '—', // TODO: isi tahun pembuatan
    image: asset('images/projects/sensor-air.svg'), // TODO: ganti dengan foto proyek
    hover: 'iris',
    links: { github: '', demo: '' }, // TODO: isi tautan GitHub / video demo
  },
  {
    id: 'sensor-api',
    year: '—', // TODO: isi tahun pembuatan
    image: asset('images/projects/sensor-api.svg'), // TODO: ganti dengan foto proyek
    hover: 'split',
    links: { github: '', demo: '' }, // TODO: isi tautan GitHub / video demo
  },
  {
    id: 'mobil-remote',
    year: '—', // TODO: isi tahun pembuatan
    image: asset('images/projects/mobil-remote.svg'), // TODO: ganti dengan foto proyek
    hover: 'tilt',
    links: { github: '', demo: '' }, // TODO: isi tautan GitHub / video demo
  },
]

/** Panel keahlian: nomor + glyph. Judul, deskripsi dan item ada di file bahasa (skills). */
export const skillsBase = [
  { index: '01', glyph: 'grid' },
  { index: '02', glyph: 'wave' },
  { index: '03', glyph: 'orbit' },
  { index: '04', glyph: 'stack' },
]
