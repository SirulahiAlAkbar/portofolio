# Portofolio — Sirulahi Al Akbar

Website portofolio interaktif: React + Vite, Three.js (React Three Fiber), GSAP, Framer Motion, dan Lenis.
Palet warna biru cobalt dan krem. Tersedia dalam 4 bahasa: Indonesia, English, Deutsch, 日本語.

---

## 1. Menjalankan di komputer sendiri

Butuh **Node.js 20.19+ atau 22.12+** (syarat Vite 8) dan npm. Cek dengan `node -v`.

```bash
npm install        # pasang dependensi (sekali saja)
npm run dev        # server pengembangan → http://localhost:5173
npm run build      # build produksi → folder ./dist
npm run preview    # coba hasil build → http://localhost:4173
```

Di console browser akan muncul satu warning `THREE.Clock … use THREE.Timer`. Warning itu berasal dari library R3F, bukan dari kode ini, jadi aman diabaikan.

## 2. Di mana mengedit apa

| Yang ingin diubah | File |
|---|---|
| Nama, email, sosial, tahun/gambar/tautan proyek (sama untuk semua bahasa) | `src/data/content.js` |
| Semua teks yang terlihat (hero, about, proyek, keahlian, tombol, label) | `src/i18n/locales/id.js`, `en.js`, `de.js`, `ja.js` |
| Warna situs (token `--paper`, `--ink`, `--cobalt`, `--cobalt-soft`, `--yellow`) | `src/styles/global.css` |
| Warna objek 3D | `PALETTE` di `src/scenes/Objects.jsx` |
| Gambar proyek (rasio 4:3) | `public/images/projects/` |
| Potret (rasio 4:5) | `public/images/portrait.svg` |
| Judul tab, deskripsi, tag OG | `index.html` |

### Bahasa
- Pemilih bahasa ada di bar atas (ID · EN · DE · JA). Pilihan pengunjung disimpan di browser; kunjungan pertama mengikuti bahasa browser, lalu Bahasa Indonesia.
- Keempat file bahasa punya struktur yang sama. Kalau mengubah teks di `id.js`, ubah juga bagian yang sama di file lain.
- `about.statement`: kata di dalam `{kurung kurawal}` tampil dengan gaya serif biru. Di `ja.js` kata dipisah dengan `|` karena bahasa Jepang tidak memakai spasi.
- `hero.lines`: tiga kata pendek (kata kedua bergaya serif). Jaga tetap pendek (±6 huruf) agar tidak meluber di HP.
- Bahasa Jepang memakai font Jepang bawaan perangkat (Hiragino / Yu Gothic / Noto Sans JP).

Cara mengganti gambar proyek: taruh file (misalnya `radar.jpg`, lebar sekitar 1600px) di `public/images/projects/`, lalu ubah field `image` proyek itu di `content.js` menjadi `asset('images/projects/radar.jpg')`. Selalu pakai `asset(...)` supaya path tetap benar di GitHub Pages.

Tautan proyek: isi `links: { github: '...', demo: '...' }`. Tautan yang kosong tidak ditampilkan; sebagai gantinya muncul teks "Tautan segera ditambahkan".

## 3. Placeholder yang masih harus Anda isi

Cari `TODO` di `src/data/content.js`, lalu `[lengkapi` / `[fill in` / `[ergänzen` / `[記入` di keempat file bahasa (`src/i18n/locales/`):

- [ ] **Tahun** keempat proyek (sekarang `—`).
- [ ] **Tautan GitHub / video demo** keempat proyek (`links`).
- [ ] **Foto proyek**: ganti 4 SVG placeholder di `public/images/projects/`.
- [ ] **Teks placeholder di 4 bahasa** — isi juga terjemahannya di `en.js`, `de.js`, `ja.js`.
- [ ] **Sensor Air**: indikator/output (LED, buzzer, Serial Monitor, …) dan catatan tambahan.
- [ ] **Sensor Api**: indikator/output dan catatan tambahan.
- [ ] **Mobil Remote**: metode kendali (Bluetooth/IR/RF/…) dan modul driver motor. Keduanya juga ada di field `platform`.
- [ ] **Potret**: ganti `public/images/portrait.svg` dengan foto Anda.

## 4. Deploy

Hasil build adalah situs statis di folder `dist/`. Pilih salah satu cara di bawah.

### a) Vercel

**Lewat website (paling mudah):**
1. Upload proyek ini ke repo GitHub.
2. Buka [vercel.com](https://vercel.com), login dengan akun GitHub.
3. Klik **Add New… → Project**, lalu pilih repo portofolio Anda dan klik **Import**.
4. Vercel otomatis mendeteksi **Vite**. Pastikan Build Command `npm run build` dan Output Directory `dist`.
5. Klik **Deploy**. Setiap kali Anda `git push`, Vercel otomatis deploy ulang.

**Lewat CLI:**
```bash
npm i -g vercel
vercel          # pertama kali: ikuti pertanyaannya (framework: Vite)
vercel --prod   # deploy ke URL produksi
```

### b) Netlify

**Lewat website:**
1. Buka [app.netlify.com](https://app.netlify.com), lalu pilih **Add new site → Import an existing project → GitHub** dan pilih repo Anda.
2. Isi Build command `npm run build` dan Publish directory `dist`.
3. Klik **Deploy**.

**Lewat CLI:**
```bash
npm run build
npx netlify deploy --prod --dir=dist
```

### c) GitHub Pages

Situs akan tampil di `https://SirulahiAlAkbar.github.io/<nama-repo>/`. Proyek ini sudah siap untuk itu:
- `vite.config.js` membaca `base` dari variabel `BASE_PATH` (default `/`).
- Semua path gambar memakai `import.meta.env.BASE_URL` (lewat helper `asset()` di `content.js`).
- Workflow `.github/workflows/deploy.yml` otomatis build dengan `BASE_PATH=/<nama-repo>/` lalu deploy memakai `actions/deploy-pages`.

Langkah-langkahnya:
1. Buat repo di GitHub, misalnya `portfolio`, lalu push kode ini ke branch `main`:
   ```bash
   git init
   git add .
   git commit -m "Portofolio pertama"
   git branch -M main
   git remote add origin https://github.com/SirulahiAlAkbar/portfolio.git
   git push -u origin main
   ```
2. Di repo GitHub buka **Settings → Pages**, lalu pada **Source** pilih **GitHub Actions**.
3. Buka tab **Actions**. Workflow "Deploy ke GitHub Pages" berjalan otomatis setiap push ke `main`. Kalau belum jalan, klik workflow itu lalu **Run workflow**.
4. Setelah selesai (centang hijau), situs bisa dibuka di `https://SirulahiAlAkbar.github.io/portfolio/`.

Catatan:
- Kalau nama repo Anda **`SirulahiAlAkbar.github.io`**, situs tampil di root domain. Ubah baris `BASE_PATH` di `deploy.yml` menjadi `BASE_PATH: /`.
- Untuk mencoba build GitHub Pages di komputer sendiri (Git Bash): `MSYS_NO_PATHCONV=1 BASE_PATH=/portfolio/ npm run build`. Tanpa `MSYS_NO_PATHCONV=1`, Git Bash mengubah `/portfolio/` menjadi path Windows.

## 5. Struktur singkat

```
public/                 favicon, potret, gambar proyek
src/data/content.js     data bersama (nama, email, tautan, gambar)
src/i18n/               sistem bahasa + teks per bahasa (locales/)
src/styles/global.css   token warna & font
src/components/         tiap section (Hero, Playground, About, Projects, Skills, Contact, Footer, …)
src/scenes/             scene 3D (HeroScene, InteractiveScene, Objects, Particles)
.github/workflows/      deploy otomatis ke GitHub Pages
```
