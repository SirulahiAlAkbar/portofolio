# Portofolio Sirulahi Al Akbar

Website portofolio pribadi: React + TypeScript + Vite, Tailwind CSS, Framer Motion, GSAP ScrollTrigger, Lenis (smooth scroll), React Three Fiber (model 3D radar di detail proyek), WebGL (efek riak pada foto), dan Lucide Icons.

## Menjalankan

```bash
npm install
npm run dev      # buka http://localhost:5173
npm run build    # hasil siap unggah ada di folder dist/
npm run preview  # cek hasil build
```

Butuh Node.js 18 atau lebih baru.

## Mengganti isi

Semua teks ada di **`src/content.ts`**. Kolom yang dibiarkan kosong (`''` atau `[]`) tampil sebagai kotak **Placeholder** saat `npm run dev`, supaya kelihatan mana yang belum diisi. Di hasil build, kolom kosong disembunyikan.

| Yang diganti | Di `src/content.ts` |
| --- | --- |
| Nama, peran, status, judul besar, perkenalan | `site` |
| Foto profil | taruh file di `public/`, lalu isi `site.photo: './foto-profil.jpg'` |
| Tentang, prinsip kerja, minat | `about` |
| Organisasi dan kepanitiaan (peran, periode, tanggung jawab, pencapaian, foto) | `experiences` |
| Proyek (kategori, tahun, deskripsi, alat, tautan kode dan demo) | `projects` |
| Keahlian | `skillGroups` (nama yang sama dengan `tools` proyek otomatis tersambung) |
| Playlist Spotify | `soundtrack.spotifyUrl`, `soundtrack.title`, `soundtrack.note` |
| Email dan media sosial (Instagram, LinkedIn, GitHub) | `site.email`, `site.socials` |

### Playlist Spotify

Di Spotify: buka playlist, pilih **Bagikan**, lalu **Salin tautan playlist**. Tempel tautannya ke `soundtrack.spotifyUrl`. Pemutar resmi Spotify (embed) akan muncul di bagian "The soundtrack of my creative mind".

Catatan: pemutar Spotify hanya tampil kalau website dibuka dari hosting biasa (Vercel, Netlify, GitHub Pages, dan sejenisnya). Pratinjau di Claude memblokir iframe dari situs lain.

## Unggah ke internet (gratis)

- **Vercel**: unggah folder proyek ke GitHub, lalu impor repositorinya di vercel.com. Build command `npm run build`, output `dist`.
- **Netlify**: jalankan `npm run build`, lalu seret folder `dist/` ke app.netlify.com/drop.

## Struktur

```
src/
  content.ts          semua isi website
  App.tsx             susunan halaman
  components/         Deck (tumpukan kartu foto), PhotoCard (riak WebGL), ProximityText (huruf menebal dekat kursor), RadarModel (3D), Nav, Cursor, Loader
  sections/           Hero, Projects, Experience, About, Soundtrack, Lab, Contact
  lab/                eksperimen: osiloskop, langkah kuda, coretan
  lib/smooth.ts       Lenis + GSAP ScrollTrigger
```

Animasi mengikuti pengaturan "kurangi gerakan" di perangkat: loader, smooth scroll, dan animasi berulang dimatikan.
