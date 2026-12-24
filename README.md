# Engineering Portfolio System

Portofolio personal mahasiswa teknik. HTML + CSS + ES modules, Three.js untuk hero 3D, Lenis untuk smooth scroll. Tanpa framework dan tanpa build step.

## Menjalankan

```bash
npm install        # sekali saja (three, lenis)
npm run vendor     # salin three & lenis ke js/vendor/ (sudah tersalin)
npm start          # http://127.0.0.1:4817
```

Buka lewat server lokal, bukan `file://`, karena ES modules dan WebGL texture butuh HTTP.

## Data

Semua isi di **`js/data.js`** diambil dari `assets/documents/CV_Sirulahi_Al_Akbar.pdf`. Field yang tidak ada di CV bernilai `null` atau kosong dan tidak ditampilkan. Contohnya tahun dan status project, foto kegiatan, Instagram, GitHub, prestasi, dan sertifikasi.

| Objek | Isi |
|---|---|
| `profile` | nama, role, universitas, jurusan, lokasi, `photo`, `cv` |
| `about` | summary CV, pendidikan, minat, tujuan |
| `projects` | 5 project dari "Projects & Activities". Field opsional: `year`, `status`, `category`, `detail`, `link`, `images[1]` |
| `experience` | pengalaman dari CV. `image: null` menyembunyikan figur; `current: true` untuk posisi aktif |
| `skills`, `softSkills` | hard skill per kategori (tanpa level) dan soft skill |
| `contact` | email, phone, linkedin (`null` = tidak ditampilkan) |
| `playlist` | synth Web Audio; untuk mp3 pakai `{ type: 'file', title, artist, src }` |

## Aset

- `assets/images/profile-placeholder.svg`: monogram sementara. Ganti dengan foto PNG/WebP latar transparan, rasio ~4:5, lalu ubah `profile.photo`.
- `assets/images/project-0X.svg`: diagram garis per project. Ganti dengan foto asli project bila ada.
- `assets/documents/CV_Sirulahi_Al_Akbar.pdf`: file untuk tombol Download CV.

## Struktur

```
index.html          markup + SVG sprite
css/style.css       token, layout, responsive band
js/data.js          SEMUA data pribadi
js/main.js          render data, animasi masuk, gambar project yang tergambar sendiri, smooth scroll, menu
js/solar.js         hero three.js: tata surya tanpa bingkai (Matahari, 8 planet bertekstur prosedural, Bulan,
                    cincin Saturnus, sabuk asteroid, komet berekor, black hole dengan
                    piringan akresi shader + halo lensa + debu yang tersedot; bisa diklik). Intro GSAP: orbit tergambar satu per satu.
                    Drag = putar, klik planet = kamera terbang ke planet (waktu melambat), klik kosong/Escape = kembali,
                    Enter = planet berikutnya. Scroll = sistem rebah dan kamera menyelam (ScrollTrigger).
js/orbit.js         (lama, tidak dipakai) hero bumi + satelit
js/soft.js          (lama, tidak dipakai) hero breadboard
js/lab.js           section Lab: dekoder warna resistor + kalkulator resistor LED (E12)
js/player.js        music player (Web Audio)
js/animations.js    ticker bersama (dipakai player dan smooth scroll)
js/vendor/          three, lenis, addons/RoomEnvironment.js

Background: 3 bidang warna lembut + grain, warnanya ganti per section (data-tone).
Tema "soft": warna di css/style.css (--paper, --ink, --clay, --sage, --sky, --butter). Font Boska + Switzer.
File lama yang tidak dipakai lagi: js/scene.js, js/season.js, js/signal.js.

Tema warna diatur di css/style.css (token --surface-dark, --on-dark, --accent). Sekarang semua terang, aksen teal #00838f.
```

## Performa (target ThinkPad T480)

- DPR dibatasi 1.25 di desktop, 1 di mobile. Geometri low-poly, tanpa post-processing.
- Satu `requestAnimationFrame` bersama. Kanvas berhenti render saat di luar layar atau tab tersembunyi.
- Hero berhenti render setelah di-scroll lewat. Gambar memakai `loading="lazy"`.
- Jika WebGL tidak tersedia, halaman memakai foto statis.
- `prefers-reduced-motion` mematikan animasi scroll, parallax, dan burn.

## Bahasa, tema, motion, 404

- Bahasa EN / ID / DE: `js/i18n.js`. Teks antarmuka di `ui`, terjemahan isi CV di `content` (urutan sama dengan `data.js`). Ubah isi CV di `data.js` (bahasa Inggris), lalu sesuaikan terjemahannya di `i18n.js`.
- Tema terang/gelap: token warna di `css/style.css` (`:root` dan `[data-theme="dark"]`). Pilihan disimpan di localStorage.
- Motion: GSAP 3 (gsap, ScrollTrigger, SplitText) di `js/vendor/gsap/`, Lenis berjalan di ticker GSAP. Efek kursor, magnet, ripple, dan tilt di `js/fx.js`.
- 404: `404.html` + `js/game.js` (game "Close the circuit"). Error script di halaman utama menampilkan banner ke `404.html?e=1`.
  404.html memakai path absolut (`/css/...`), jadi situs harus di-hosting di root domain.

## Motion tambahan (v9)

- Intro tirai: nama muncul per huruf, garis terisi, tirai naik. Dilewati bila `prefers-reduced-motion`; CSS menghilangkannya sendiri setelah 4 detik bila JS gagal.
- Section Toolbox menggantikan pita teks berjalan: jalur sirkuit terisi mengikuti scroll dan menyalakan tiap tool dari CV (vertikal di mobile).
- Baris project miring sedikit mengikuti kecepatan scroll. Kartu kini menyesuaikan tinggi layar; pin horizontal hanya aktif bila layar ≥1024×700.
- Foto About terbuka dari bingkai kecil, kartu Lab/Pengalaman terangkat dari bawah, nama besar di footer naik saat scroll.

## v10

- Palet baru: porcelain + tinta navy + aksen spruce (`--accent #2f5b54`); malam: deep space + mint (`#9ccfbf`). Tidak ada oranye lagi.
- Kursor kustom dihapus (HTML, CSS, fx.js).

## v11: bersih dari pola AI

- Label "— Section" di atas setiap judul dihapus. Judul section sekarang kata benda biasa (Projects, Lab, Experience, Skills, Contact), tanpa kata italic berwarna aksen.
- Background bola blur dan grain dihapus; halaman memakai satu warna kertas.
- Nav berupa bar biasa dengan garis bawah, tanpa glass. Tombol bersudut 6px, bukan pill.
- Tag dan daftar skill ditulis sebagai teks dipisah koma, bukan pill.
- Intro tirai nama, section Toolbox (isinya sama dengan Skills), nama raksasa di footer, indikator scroll, efek ripple, dan tilt kartu dihapus.
- Contact rata kiri; alamat email jadi fokus utama.
- Em dash diganti en dash (rentang tahun) atau titik tengah (judul tab).

## v12: gradient cahaya matahari

Satu gradient dipakai berulang dan diambil dari scene 3D: spruce di sisi bayangan, brass di sisi yang kena cahaya (`--accent` ke `--brass`).

- Hero: langit (`--sky-top`) turun ke warna kertas, dengan cahaya matahari tepat di posisi matahari 3D (`--sun-x`, `--sun-y`).
- Nama "Al Akbar": satu-satunya teks yang memakai gradient.
- Kartu project: latar gambar memakai gradient yang sama, dengan garis tepi gradient saat hover.
- Tombol: isian hover memakai gradient.
- Progress bar: memakai gradient yang sama.
- Contact: panel malam dengan horizon planet (garis mint dan cahaya hangat), sama di kedua tema. Footer menyatu dengan permukaan planet.
- Nav transparan di atas hero, lalu solid setelah halaman di-scroll (`.nav.is-solid`).

## v13: font dan langit footer

- Font: Boska untuk judul (serif kontras tinggi, potongan tajam), Switzer untuk teks (grotesk Swiss yang polos). Keduanya dimuat dari Fontshare lewat dua `<link>` terpisah, karena request gabungan membuat Fontshare mengembalikan font yang salah. Nama di hero tidak lagi italic.
- Langit contact (`#contactSky`, `initSky()` di `js/main.js`): bintang di atas horizon planet, lampu kota di sisi malamnya, dan satu bintang jatuh setiap kali section masuk layar. Bintang berkelip paling lama 5 detik lalu diam. Dengan reduced motion, langit digambar diam.

## v14: galaxy dan lampu kota

- Hero (`js/solar.js`): galaxy spiral jauh di belakang tata surya, kanan atas. Terdiri dari 3200 titik dengan inti hangat dan dua lengan mint, berputar pelan (diam saat reduced motion).
- Langit contact: pita Bima Sakti diagonal dan galaxy spiral miring di kanan atas, digambar sekali ke layer offscreen.
- Lampu kota seperti Bumi malam hari: muncul hanya di daratan (dari value noise; lautan tetap gelap), bergerombol jadi kota, ada untaian tipis di garis pantai, dan makin rapat ke arah horizon. Footer (`#footLights`) melanjutkan permukaan planet yang sama. Lampu memudar di sekitar baris teks footer supaya teks tetap terbaca.

## v15: galaxy lukis, awan malam, hobi

- `js/galaxy.js`: galaxy spiral yang dilukis per piksel. Bulge-nya hangat, dua lengannya mint dengan jalur debu gelap, dan sudah dibuat miring. Dipakai sebagai sprite di hero dan digambar di langit contact. Versi lama yang berupa titik-titik dihapus.
- Awan malam: garis-garis abu kebiruan di atas lampu kota, di contact dan footer. Awan meredupkan lampu di bawahnya. Digambar di resolusi 1/4 supaya lembut.
- Hobi (`about.hobbies` di `js/data.js`, terjemahan ID/DE di `js/i18n.js`): menggambar, bermain musik, memancing, catur, sepak bola, badminton. Sumbernya pemilik langsung, bukan CV.

## v16: pengalaman organisasi

- Ditambahkan di `experience` (`js/data.js`) dan diterjemahkan ke ID/DE: Panitia PK2L Culture Festival UGM, dan Micro Club (Divisi Programmer). Sumbernya pemilik langsung, belum ada di CV.
- `year` dan `desc` sengaja dikosongkan karena belum diberikan. Isi field itu untuk menampilkannya: kolom tahun tetap disediakan di desktop, deskripsi hanya muncul kalau ada.

## v17: video proyek RC car

- `assets/video/rc-car.mp4` (5.5 MB, H.264 + AAC, faststart) dikompres dari `assets/images/project rc car.mp4` milik pemilik. `rc-car.jpg` adalah poster dari detik ke-2.
- Di `js/data.js`, proyek pertama punya field `video` dan `poster`. Kartu yang punya video menampilkan poster dengan tombol "Tonton perakitannya". Video tidak autoplay (`preload="none"`), kontrol bawaan browser baru muncul setelah tombol diklik, dan video berhenti sendiri saat kartunya digulir keluar layar.
- Untuk menambah video di proyek lain: kompres dulu dengan `ffmpeg -i in.mp4 -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart out.mp4`, lalu isi `video` dan `poster`.

## v18: bumi di footer berputar

- Permukaan malam (lampu kota dan awan) dilukis sekali ke dua strip datar, lalu setiap frame ditempel ke lengkungan planet kolom per kolom dengan geseran ke samping. Bumi bergerak 5 px/detik, awan 3 px/detik lebih cepat. Noise dibuat berulang supaya strip menyambung tanpa garis.
- Permukaan dilengkungkan oleh fragment shader WebGL di dua canvas, `#contactSurf` dan `#footLights`, jadi bisa bergeser per pecahan piksel di setiap frame. Peredupan footer juga dikerjakan di shader. Tanpa WebGL, kedua canvas mendapat salinan 2D yang diam. Animasi hanya berjalan saat contact atau footer terlihat di layar.
- Hasil ukur di Chrome dengan Intel UHD 620 (D3D11): frame stabil di 25 ms dengan p95 25.3 ms, sama dengan saat bagian atas halaman.
- Tombol "Hentikan bumi / Putar bumi" di footer (`#earthToggle`, `aria-pressed`) menghentikan putaran, karena gerak yang lebih dari 5 detik perlu tombol jeda. Kalau `prefers-reduced-motion` aktif, bumi diam dan tombolnya disembunyikan.

## v19: tab browser

- Favicon baru (`assets/icons/favicon.svg`): huruf A serif dengan gradasi mint ke kuningan, di atas kotak spruce membulat. Ikon cyan "E1" dari tema lama dihapus.
- Judul tab ikut bahasa lewat key `meta.title` di `js/i18n.js`. Contoh: "Sirulahi Al Akbar, Teknologi Rekayasa Elektro". `theme-color` mode gelap sekarang `#0e2321`, sama dengan langit hero.

## v20: About sebagai buku

- Di desktop, `.book-stage` di-pin selama 130% tinggi layar. Mengikuti scroll, sampul hijau tua (nama dan "Tentang") berputar di punggung buku (`--turn` 0deg ke -180deg), buku bergeser ke tengah, lalu teks halaman kanan muncul. Bagian dalam sampul menjadi halaman kiri yang berisi foto.
- Di HP (di bawah 768 px) bukunya satu halaman. Foto dipindah ke halaman (`initBook()`), dan sampul terbuka sekali ke kiri saat buku terlihat di layar.
- Kalau `prefers-reduced-motion` aktif atau GSAP tidak ada, buku langsung tampil terbuka.
- Efek lama di foto About (parallax dan clip-path) dihapus. Lead About tidak lagi memakai SplitText.
- Backup versi sebelum buku ada di `scratchpad/v19-prebook/`.

## v21: header berupa pulau terpisah

- Header terdiri dari tiga pulau mengambang dengan jarak di antaranya: nama (dengan logo A), tab bagian, dan kontrol (suara, bahasa, tema). Kaca buram hanya dipakai di sini, dengan garis tepi tipis bergradasi mint ke kuningan.
- Setiap menu adalah tab tersendiri. Bidang hijau (`.nav__ind`) meluncur ke tab bagian yang sedang dibaca, dan ukurannya dihitung ulang lewat `ResizeObserver` saat lebar tab berubah karena ganti bahasa. Di mode gelap bidangnya berwarna mint.
- Di layar 1024–1140 px hanya logonya yang tampil. Di bawah 1024 px tab disembunyikan dan diganti tombol Menu hijau.
- Backup versi sebelumnya ada di `scratchpad/v20-prenav/`.

## v22: navbar mengikuti `reference/navbar.png`

- Header sekarang satu kapsul gelap di tengah atas (`.nav__bar`), gelap di kedua tema. Isinya berurutan: logo planet dalam lingkaran putih (link ke atas), link bagian berupa teks putih, kontrol suara/bahasa/tema di balik garis pemisah tipis, lalu pill putih berisi email (`mailto:`).
- Bagian yang sedang dibaca ditandai teks putih penuh dan titik kuningan kecil yang meluncur di bawahnya.
- Di bawah 1280 px pill email cukup bertuliskan "Email". Di bawah 1024 px link dan pill email disembunyikan, diganti pill putih "Menu".
- Backup header pulau (v21) ada di `scratchpad/v21-islands/`.

## v23: navbar lebih mewah dan teks beranimasi

- Badan kapsul sekarang bergradasi gelap dengan cahaya mint tipis dari atas, dibingkai garis tepi 1 px yang memudar dari mint ke kuningan. Logo dan pill email bergradasi krem dengan sorotan di tepi atas.
- Teks berguling (`roll()` di main.js): setiap huruf menu dan email membawa salinan dirinya satu baris di bawah (lewat `text-shadow`, kuningan untuk menu dan hijau untuk email). Saat disorot atau difokus keyboard, huruf naik satu per satu. Pembaca layar tetap membaca kata utuh lewat `.sr-only`.
- Animasi masuk saat halaman dibuka: kapsul melebar dari tengah (`clip-path`), logo berputar masuk, kontrol muncul, lalu huruf menu naik berurutan.
- Dengan `prefers-reduced-motion`, kedua animasi dimatikan.
- Backup versi sebelumnya ada di `scratchpad/v22-capsule/`.

## v24: navbar kaca tembus pandang bergradasi

- Kapsul sekarang kaca agak tembus pandang (`backdrop-filter: blur(18px) saturate(1.6)`). Gradasinya bergerak dari hijau spruce di kiri, hampir hitam di tengah, ke nuansa hangat kuningan di sisi pill email, ditambah cahaya mint di kiri atas dan kilau kuningan di kanan bawah.
- Mode terang memakai opasitas sekitar 0,8 supaya teks putih tetap terbaca di atas latar terang. Mode gelap lebih tembus (sekitar 0,6).
- Cincin hitam tebal diganti garis tipis 1 px. Browser tanpa `backdrop-filter` mendapat latar padat `#142624`.

## v25: proyek di dalam layar monitor

- Bagian Proyek kini berupa monitor (bingkai, kamera kecil, leher, dan kaki). Layarnya tetap gelap di kedua tema, layaknya layar sungguhan. Satu layar memuat satu proyek: gambar atau video di kiri dan teks di kanan. Di HP tampilannya seperti tablet, gambar di atas dan teks di bawah.
- Cara ganti proyek: geser atau drag di layar, tombol panah, titik-titik di bawah, tombol ← → di keyboard, atau usap trackpad ke samping. Dari proyek terakhir, panah lanjut kembali ke proyek pertama.
- Slide yang tidak tampil diberi `inert` dan videonya dijeda. Gambar garis digambar saat slidenya tampil.
- Lebar monitor mengikuti tinggi layar supaya monitor, kaki, dan tombol muat dalam satu layar laptop.
- Scroll menyamping lama (`--work-h`, `#workBar`) sudah dihapus.
- Backup versi sebelumnya ada di `scratchpad/v24-prescreen/`.

## v26: layar proyek mengikuti `reference/Screen.png`

- Monitor ber-kaki diganti panel LED lebar (21:9) yang terpasang di dinding gelap. Dinding diberi tekstur beton halus, sambungan panel tipis, dan lampu strip di atasnya.
- Cahaya panel memancar ke dinding (mint dan kuningan) dan ke lantai di bawahnya. Permukaan layar bertekstur titik LED halus.
- Warna referensi (biru dan magenta) tidak dipakai. Palet tetap spruce, mint, dan kuningan.
- Di tablet panel 16:9. Di HP tingginya mengikuti isi.
- Cara ganti proyek tidak berubah. Backup ada di `scratchpad/v25-monitor/`.

## v27: billboard digital malam

- Panel dinding diganti billboard digital sungguhan: kabinet hitam tipis, jalur servis berpagar, dan dua tiang baja, dengan latar langit malam dan cahaya panel yang memancar ke sekitarnya. Tekstur titik LED dihapus supaya gambar tetap tajam.
- Gambar atau video kini memenuhi panel dari tepi ke tepi (rasio 2:1). Teks proyek diletakkan seperti iklan di atas gradasi gelap dari kiri. Saat video diputar, teks dan gradasinya hilang (`.is-playing`) sehingga seluruh panel menampilkan video.
- Di HP billboard berdiri tegak (4:5) dengan teks di bawah.
- Catatan: video RC car dari pemilik beresolusi 1024×576, jadi resolusinya tidak bisa dinaikkan tanpa sumber yang lebih tajam.
- Backup ada di `scratchpad/v26-wall/`.

## v28: kartu proyek berputar (mengikuti `reference/project.png`)

- Billboard diganti cincin kartu 3D. Kartu potret berdiri di sisi dalam lingkaran yang berputar pelan (sekitar satu kartu per 9 detik), dipantulkan di lantai gelap (`-webkit-box-reflect`, tanpa pantulan di Firefox). Judul tiap proyek tampil di atas kartunya.
- Putaran berhenti saat kursor di atas kartu, saat fokus keyboard ada di dalam, saat drag, dan saat video diputar. Ada tombol jeda/putar, dan putaran mati untuk `prefers-reduced-motion`.
- Cara pindah proyek: drag ke samping, tombol panah, tombol ← → di keyboard, atau klik kartu samping. Keterangan, teknologi, dan nomor (01 / 05) proyek yang di depan tampil di bawah cincin.
- Backup ada di `scratchpad/v27-billboard/`.


## v29: bumi di footer

- Footer sekarang memuat bola bumi three.js (`js/globe.js`). Teksturnya dari contoh resmi three.js dan disimpan di `assets/textures/`: peta siang, lampu kota, awan, dan specular laut.
- Garis siang dan malam dihitung dari jam UTC dan tanggal sekarang. Lampu kota menyala di sisi malam, dan atmosfer tampil sebagai pinggiran biru.
- Ada tiga pin dari `places` di `js/data.js`:
  - Bekasi, domisili dari `profile.location`.
  - Cikarang Utara, SMAN 1 Cikarang Utara.
  - Yogyakarta, Gadjah Mada University.
- Periode diambil dari `about.education`, dan garis putus-putus menghubungkan sekolah ke kampus.
- Kartu menampilkan tempat yang dipilih, jam lokal (WIB), dan jarak lurus dari rumah dalam km, yang dihitung dengan rumus haversine.
- Filter Semua, Pendidikan, dan Domisili menyaring pin. Geser bumi untuk memutar: ke samping memutar, dan dengan mouse juga bisa memiringkan. Di layar sentuh, geser vertikal tetap menggulir halaman.
- Tombol "Hentikan bumi" menghentikan awan. Dengan reduced motion, awan tidak bergerak dan tombol itu tidak ditampilkan.
- Tanpa WebGL, bagian ini menjadi daftar tiga tempat. Render berhenti saat bagian ini tidak terlihat, dan DPR dibatasi 1,25.
- Kanvas `#contactSurf` dan `#footLights` (permukaan planet lama) dihapus. Bintang di bagian kontak tetap ada.


## v30: impian di bumi, detail project, air, Lab 3D, papan skill

- Globe: Bekasi dan Cikarang Utara sekarang satu pin ("Bekasi"), karena SMAN 1 Cikarang Utara ada di Kabupaten Bekasi. Kartunya menampilkan domisili, nama sekolah, dan periodenya.
- Empat negara impian (Swiss, Finlandia, Jerman, Jepang) tampil sebagai pin mint di tengah tiap negara, dengan nama dari i18n. Busur dari Bekasi tumbuh saat filternya aktif, dan cahaya kecil berjalan di sepanjang busur.
- Filter baru "Impian". Tombol ‹ › di kartu bergiliran ke setiap pin, termasuk yang ada di balik bumi, sambil memutar bumi ke arahnya. Jarak dari rumah dihitung dari koordinat. Data ada di `places` (`js/data.js`).
- Project: klik kartu depan atau tombol "Lihat proyek" membuka panel detail (`<dialog>`). Kartu membesar menjadi panel (FLIP, GSAP), dan isinya video dengan kontrol atau gambar yang tergambar ulang. Panel memuat judul, ringkasan, dan alat dari CV. Tombol ‹ › dan panah keyboard berpindah project dan ikut memutar ring. Escape menutup panel.
- Air di lantai ring (`js/water.js`): simulasi riak height-field di kanvas kecil. Gerakan pointer meninggalkan jejak riak, tap atau klik menjatuhkan riak besar, dan kartu yang tiba di depan memberi riak kecil. Loop berhenti saat air tenang. Fitur ini mati dengan reduced motion.
- Lab (`js/lab3d.js`):
  - Resistor 3D bisa diputar dengan geser. Saat pita diganti, pita itu memantul dan resistor berputar satu kali.
  - Rangkaian LED 3D berisi baterai, resistor standar dengan pita warna sesuai nilainya, LED yang menyala sesuai arus, dan elektron yang mengalir lebih cepat saat arus naik. Aliran bisa dijeda.
  - Tanpa WebGL, gambar SVG lama tetap dipakai.
- Skills (`js/skills3d.js`): papan PCB dengan satu chip per kelompok skill dan satu komponen kecil per alat. Saat pertama terlihat, papan naik, chip jatuh ke soketnya, dan jalur tergambar.
  - Memilih kelompok (klik chip, atau hover, fokus, atau klik barisnya) mengangkat chip, menyalakan jalurnya, dan mengirim beberapa pulsa sinyal yang berhenti sendiri.
  - Tanpa WebGL, yang tampil hanya daftar.

## v31: keluar dari lab, kartu skill lembut

- Lab: tombol "Keluar dari lab" di samping tab menutup pintu lagi. Tab yang terakhir dibuka, sketsa, posisi rubik, dan papan catur tetap tersimpan saat lab dibuka kembali (selama halaman tidak dimuat ulang).
- Skills: satu kartu pastel per kelompok (`--sage`, `--sky`, `--butter`, `--rose`), dan soft skill di kartu selebar halaman. Tanpa nomor, ikon, atau pill.

## v32: About di layar LED, satu warna latar

- About: buku diganti layar LED mengikuti `reference/Screen.png` (`.led`, `initLed()`): bingkai logam, gradasi biru ke magenta, lingkaran, cincin, dan tekstur titik LED. Warnanya sedikit lebih tua dari referensi supaya teks putih terbaca. Dinding di referensi tidak dipakai karena latar halaman satu warna. Layar menyala sekali saat terlihat; dengan `prefers-reduced-motion` langsung menyala.
- Latar: semua section memakai `--paper`. Band gelap di Proyek, Kontak, dan footer dihapus. Bintang di Kontak hanya tampil di mode gelap.

## v33: navbar lebih kecil, gerak tambahan

- Navbar: tinggi 64 px menjadi 50 px (52 px di bawah 1024 px supaya tombol sentuh tetap 44 px). Pill alamat email sekarang selalu bertuliskan "Email". Bercak cahaya meluncur ke menu yang disorot.
- Judul section dan judul footer muncul per huruf. Alamat email di Kontak juga muncul per huruf.
- Layar LED: lingkaran dan cincin bergerak mengikuti scroll dan kursor, dan klik memancarkan cincin cahaya.
- Kartu skill punya cahaya yang mengikuti kursor. Pengalaman, tombol hero, dan logo juga merespons kursor.
- Semua ada di `js/fx.js`, dipicu oleh pengunjung, tidak ada yang berputar terus, dan mati dengan `prefers-reduced-motion`.

## v34: bumi lebih tajam, bintang terang

- Shader bumi (`js/globe.js`): peta dibaca dengan filter bicubic, daratan punya relief dan butiran halus, lampu kota terpecah jadi titik-titik, dan sisi malam mendapat cahaya bulan.
- Perbaikan: bentuk awan ada di kanal alpha `earth_clouds_1024.png`. Sebelumnya yang dibaca kanal merah, sehingga muncul kotak-kotak.
- Resolusi render mulai dari 1,5x sampai 2x dan turun sendiri (paling rendah 1x) kalau frame terlalu lambat.
- Bintang: 46 bintang besar dengan empat garis cahaya dan sekitar 570 bintang kecil di belakang bumi. Di mode gelap putih dan emas, di mode terang hijau tua dan emas karena putih tidak terlihat di latar krem. Bintang di Kontak (mode gelap) juga punya kilau.

## v35: debu kosmik di hero, bumi 4K

- Hero: `js/cosmicdust.js` menambah awan nebula (noise dipanggang sekali ke tekstur 768 px, lalu digeser pelan) dan butiran debu di dua lengan spiral yang mengitari matahari (3200 butir, 1500 di HP). Debu menyebar dari matahari saat intro, menyingkir dari kursor, dan diam dengan `prefers-reduced-motion`.
- Bumi: tekstur 4096 px dari repo three.js r180 (`earth_day_4096.jpg`, `earth_night_4096.jpg`, `earth_bump_roughness_clouds_4096.jpg`), aslinya dari Solar System Scope, lisensi CC BY 4.0. Lisensinya mewajibkan kredit, jadi ada tulisan kecil di footer. Jangan dihapus selama tekstur ini dipakai.
- Tekstur lama (`earth_atmos_2048.jpg`, `earth_lights_2048.png`, `earth_specular_2048.jpg`, `earth_clouds_1024.png`) tidak dipakai lagi oleh `globe.js`.

## v36: debu kosmik lebih detail

- Nebula: tekstur noise 2048 px (1024 px di HP), dipanggang satu petak per frame supaya halaman tidak tersendat. Matahari menerangi awan dari dalam, ada serat halus dan jalur debu gelap.
- Butiran debu 9000 (3200 di HP), emas di dekat matahari lalu toska dan ungu di luar. Ditambah bintang jauh dengan empat garis cahaya.
- Resolusi hero mulai dari 1,5x sampai 2x dan turun sendiri bila frame lambat.
- Nebula digambar di target sendiri pada 1x, di belakang planet; butiran, bintang, dan planet tetap di resolusi penuh. Jumlah petak harus membagi habis ukuran tekstur (2048 / 8), kalau tidak muncul garis retak.
- Tekstur planet memakai hash bilangan bulat supaya halaman lebih cepat terbuka.

## v37: layar loading

- Tata surya kecil di `#loader` (`index.html`, gaya di akhir `css/style.css`). Garis orbit luar mengikuti kemajuan yang sebenarnya: skrip, bumi, adegan hero, lalu tekstur nebula. Tidak ada jeda buatan.
- Selesai saat nebula siap, paling lama 6 detik setelah adegan siap. Bila skrip gagal, layar hilang sendiri setelah 15 detik. Tanpa JavaScript layar tidak muncul.
