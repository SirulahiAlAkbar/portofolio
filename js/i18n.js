/*
 * Languages: English (base, from js/data.js), Bahasa Indonesia, Deutsch.
 * CV content is translated only; nothing is added that is not in the CV.
 * Interface strings live in `ui`; translated CV fields live in `content`,
 * keyed and ordered exactly like data.js so they can be merged by index.
 */
import * as base from './data.js';

export const LANGS = [
  { code: 'en', short: 'EN', name: 'English' },
  { code: 'id', short: 'ID', name: 'Bahasa Indonesia' },
  { code: 'de', short: 'DE', name: 'Deutsch' },
];

const ui = {
  en: {
    skip: 'Skip to content',
    'nav.about': 'About', 'nav.projects': 'Projects', 'nav.lab': 'Lab', 'nav.experience': 'Experience', 'nav.skills': 'Skills', 'nav.contact': 'Contact',
    'nav.sound': 'Sound', 'nav.menu': 'Menu', 'nav.close': 'Close', 'nav.lang': 'Language', 'theme.toDark': 'Switch to dark theme', 'theme.toLight': 'Switch to light theme',
    'player.label': 'Music player', 'player.prev': 'Previous track', 'player.next': 'Next track', 'player.volume': 'Volume',
    'hero.see': 'See projects', 'hero.cv': 'Download CV',
    'hero.hint': 'Drag to turn the solar system. Tap a planet or the black hole to fly to it, tap empty space to come back.', 'scene.sun': 'Sun', 'scene.blackhole': 'Black hole', 'scene.comet': 'Comet', 'scene.planets': ['Mercury', 'Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    'hero.canvas': 'A solar system: the Sun, eight planets, an asteroid belt, a comet and a black hole. Arrow keys turn it, Enter flies to the next planet, Escape returns.',
    'hero.scroll': 'Scroll',
    'about.eyebrow': 'About', 'about.edu': 'Education', 'about.interests': 'Interests', 'about.hobbies': 'Hobbies', 'about.present': 'Present',
    'projects.eyebrow': 'Projects', 'projects.open': 'View project', 'projects.close': 'Close project', 'projects.tools': 'Tools and parts', 'projects.title': 'Small builds, each one <em>around an Arduino</em>.', 'projects.drawing': 'Drawing of', 'projects.watch': 'Watch the build', 'projects.video': 'Build video:', 'projects.prev': 'Previous project', 'projects.next': 'Next project', 'projects.slide': 'Project', 'projects.pause': 'Pause the turning cards', 'projects.play': 'Turn the cards again',
    'lab.eyebrow': 'Lab', 'lab.title': 'Two bench tools. <em>Try them.</em>',
    'lab.lead': 'The small sums every Arduino build needs, and two hobbies next to them: drawing and chess, plus a cube to turn.',
    'lab.drag': 'Drag to turn it', 'lab.pauseFlow': 'Pause the current', 'lab.playFlow': 'Run the current', 'lab.res.title': 'Resistor colour code', 'lab.res.sub': 'Pick the four bands.',
    'lab.led.title': 'LED resistor', 'lab.led.sub': 'Set the supply, the current and the LED.',
    'lab.d1': 'First digit', 'lab.d2': 'Second digit', 'lab.mult': 'Multiplier', 'lab.tol': 'Tolerance',
    'lab.supply': 'Supply', 'lab.current': 'Current', 'lab.colour': 'LED colour', 'lab.use': 'use',
    'lab.low': 'Not enough voltage', 'lab.needs': (n, v) => `A ${n.toLowerCase()} LED needs more than ${v} V.`,
    'lab.note': (n, v, mw, big) => `${n} LED, about ${v} V forward. The resistor burns ${mw} mW, ${big ? 'so pick a 0.5 W part' : 'a 0.25 W part is fine'}.`,
    'lab.gateK': 'The bench is closed', 'lab.gateT': 'Four things wait behind the doors: the electronics tools, a sketchpad, a 3×3 cube and a chess board.', 'lab.enter': 'Open the lab', 'lab.exit': 'Leave the lab', 'lab.tabs': 'Lab tools', 'lab.toolErr': 'This tool could not start in this browser.',
    'lab.tab.elec': 'Electronics', 'lab.tab.draw': 'Drawing', 'lab.tab.cube': 'Cube', 'lab.tab.chess': 'Chess',
    'lab.draw.title': 'Sketchpad', 'lab.draw.sub': 'Drawing is one of my hobbies. Leave a sketch, then save it as an image.', 'lab.draw.colour': 'Ink colour', 'lab.draw.inks': ['Black', 'Spruce', 'Mint', 'Brass', 'Red', 'Blue'], 'lab.draw.size': 'Brush size', 'lab.draw.eraser': 'Eraser', 'lab.draw.mirror': 'Mirror', 'lab.draw.undo': 'Undo', 'lab.draw.clear': 'Clear', 'lab.draw.save': 'Save image', 'lab.draw.canvas': 'Drawing area', 'lab.draw.hint': 'Draw here with a mouse, finger or pen',
    'lab.cube.title': '3×3 cube', 'lab.cube.sub': 'Scramble it, then try to bring every face back to one colour.', 'lab.cube.hint': 'Drag across a sticker to turn its layer, drag outside the cube to look around it. Keys U D L R F B turn the faces, with Shift the other way.', 'lab.cube.turns': 'Face turns', 'lab.cube.turn': (m, p) => `Turn ${m} ${p ? 'counter-clockwise' : 'clockwise'}`, 'lab.cube.scramble': 'Scramble', 'lab.cube.rewind': 'Rewind', 'lab.cube.ready': 'Solved. Scramble it to start.', 'lab.cube.moves': (n) => `${n} ${n === 1 ? 'turn' : 'turns'} so far`, 'lab.cube.solved': (n) => `Solved in ${n} ${n === 1 ? 'turn' : 'turns'}.`,
    'lab.chess.title': 'Chess', 'lab.chess.sub': 'Chess is one of my hobbies. You play white against a small engine.', 'lab.chess.board': 'Chess board', 'lab.chess.hint': 'Pick a piece, then one of the marked squares. Pawns promote to a queen.', 'lab.chess.new': 'New game', 'lab.chess.undo': 'Take back', 'lab.chess.white': 'white', 'lab.chess.black': 'black', 'lab.chess.k': 'king', 'lab.chess.q': 'queen', 'lab.chess.r': 'rook', 'lab.chess.b': 'bishop', 'lab.chess.n': 'knight', 'lab.chess.p': 'pawn', 'lab.chess.won': 'Checkmate. You win.', 'lab.chess.lost': 'Checkmate. The engine wins.', 'lab.chess.draw': 'Stalemate. A draw.', 'lab.chess.thinking': 'The engine is thinking', 'lab.chess.check': 'Check. Your move.', 'lab.chess.yourTurn': 'Your move, white.',
    colours: ['Black', 'Brown', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Violet', 'Grey', 'White', 'Gold', 'Silver'],
    'experience.eyebrow': 'Experience',
    'skills.eyebrow': 'Skills', 'skills.title': 'Tools I use, and how I work.', 'skills.soft': 'Soft skills',
    'contact.eyebrow': 'Contact', 'contact.title': 'Let’s <em>talk</em>.',
    'meta.title': 'Sirulahi Al Akbar, Electrical Engineering Technology', 'globe.title': 'Home, campus and dreams', 'globe.dreamF': 'Dreams', 'globe.dream': 'Dream country', 'globe.dreamLine': 'One of the countries I dream of', 'globe.prev': 'Previous place', 'globe.next': 'Next place', 'globe.c.ch': 'Switzerland', 'globe.c.de': 'Germany', 'globe.c.fi': 'Finland', 'globe.c.jp': 'Japan', 'globe.lead': 'Bekasi is home and where I finished school, Yogyakarta is where I study now. The four other points are the countries I dream of: Switzerland, Finland, Germany and Japan. Drag the globe to look around.', 'globe.leadFlat': 'Bekasi is home and where I finished school, Yogyakarta is where I study now. The countries I dream of: Switzerland, Finland, Germany and Japan.', 'globe.all': 'All', 'globe.study': 'Study', 'globe.homeF': 'Home', 'globe.home': 'Home', 'globe.homeLine': 'Where I live', 'globe.time': 'Local time', 'globe.dist': 'km from home', 'globe.drag': 'Drag to turn the Earth', 'globe.places': 'Places on the map', 'foot.top': 'Back to top', 'loading': 'Loading', 'foot.maps': 'Earth maps', 'foot.pause': 'Pause Earth', 'foot.play': 'Turn Earth',
    'scene.parts': ['Microcontroller', 'Resistor', 'LED', 'Capacitor', 'Potentiometer'],
    'scene.pot': 'Potentiometer · drag to dim', 'scene.led': 'LED · tap to switch',
    'scene.earth': 'Earth · drag to turn', 'scene.sat': 'Satellite · tap to spin', 'scene.rocket': 'Rocket · tap to boost', 'toolbox.eyebrow': 'Toolbox', 'toolbox.title': 'The bench, <em>wired up</em>.',
    'cursor.drag': 'Drag',
    'error.text': 'Something on this page broke.', 'error.link': 'Play the circuit game while it is fixed',
  },
  id: {
    skip: 'Lewati ke konten',
    'nav.about': 'Tentang', 'nav.projects': 'Proyek', 'nav.lab': 'Lab', 'nav.experience': 'Pengalaman', 'nav.skills': 'Keahlian', 'nav.contact': 'Kontak',
    'nav.sound': 'Suara', 'nav.menu': 'Menu', 'nav.close': 'Tutup', 'nav.lang': 'Bahasa', 'theme.toDark': 'Ganti ke tema gelap', 'theme.toLight': 'Ganti ke tema terang',
    'player.label': 'Pemutar musik', 'player.prev': 'Lagu sebelumnya', 'player.next': 'Lagu berikutnya', 'player.volume': 'Volume',
    'hero.see': 'Lihat proyek', 'hero.cv': 'Unduh CV',
    'hero.hint': 'Geser untuk memutar tata surya. Ketuk planet atau lubang hitam untuk terbang ke sana, ketuk ruang kosong untuk kembali.', 'scene.sun': 'Matahari', 'scene.blackhole': 'Lubang hitam', 'scene.comet': 'Komet', 'scene.planets': ['Merkurius', 'Venus', 'Bumi', 'Mars', 'Jupiter', 'Saturnus', 'Uranus', 'Neptunus'],
    'hero.canvas': 'Tata surya: Matahari, delapan planet, sabuk asteroid, sebuah komet, dan lubang hitam. Tombol panah memutarnya, Enter terbang ke planet berikutnya, Escape kembali.',
    'hero.scroll': 'Gulir',
    'about.eyebrow': 'Tentang', 'about.edu': 'Pendidikan', 'about.interests': 'Minat', 'about.hobbies': 'Hobi', 'about.present': 'Sekarang',
    'projects.eyebrow': 'Proyek', 'projects.open': 'Lihat proyek', 'projects.close': 'Tutup proyek', 'projects.tools': 'Alat dan komponen', 'projects.title': 'Proyek kecil, semuanya <em>berbasis Arduino</em>.', 'projects.drawing': 'Gambar', 'projects.watch': 'Tonton perakitannya', 'projects.video': 'Video perakitan:', 'projects.prev': 'Proyek sebelumnya', 'projects.next': 'Proyek berikutnya', 'projects.slide': 'Proyek', 'projects.pause': 'Jeda putaran kartu', 'projects.play': 'Putar kartu lagi',
    'lab.eyebrow': 'Lab', 'lab.title': 'Dua alat kerja. <em>Coba sendiri.</em>',
    'lab.lead': 'Hitungan kecil yang dibutuhkan setiap proyek Arduino, ditambah dua hobi saya: menggambar dan catur, juga rubik untuk diputar.',
    'lab.drag': 'Geser untuk memutar', 'lab.pauseFlow': 'Jeda aliran arus', 'lab.playFlow': 'Jalankan aliran arus', 'lab.res.title': 'Kode warna resistor', 'lab.res.sub': 'Pilih empat gelang warna.',
    'lab.led.title': 'Resistor untuk LED', 'lab.led.sub': 'Atur tegangan, arus, dan jenis LED.',
    'lab.d1': 'Digit pertama', 'lab.d2': 'Digit kedua', 'lab.mult': 'Pengali', 'lab.tol': 'Toleransi',
    'lab.supply': 'Tegangan', 'lab.current': 'Arus', 'lab.colour': 'Warna LED', 'lab.use': 'pakai',
    'lab.low': 'Tegangan kurang', 'lab.needs': (n, v) => `LED ${n.toLowerCase()} butuh lebih dari ${v} V.`,
    'lab.note': (n, v, mw, big) => `LED ${n.toLowerCase()}, tegangan maju sekitar ${v} V. Resistor membuang ${mw} mW, ${big ? 'jadi pilih yang 0,5 W' : 'resistor 0,25 W sudah cukup'}.`,
    'lab.gateK': 'Meja kerja masih tertutup', 'lab.gateT': 'Empat hal menunggu di balik pintu: alat elektronika, buku sketsa, kubus 3×3, dan papan catur.', 'lab.enter': 'Buka lab', 'lab.exit': 'Keluar dari lab', 'lab.tabs': 'Alat lab', 'lab.toolErr': 'Alat ini tidak bisa berjalan di browser ini.',
    'lab.tab.elec': 'Elektronika', 'lab.tab.draw': 'Gambar', 'lab.tab.cube': 'Rubik', 'lab.tab.chess': 'Catur',
    'lab.draw.title': 'Buku sketsa', 'lab.draw.sub': 'Menggambar adalah salah satu hobi saya. Tinggalkan sketsa, lalu simpan sebagai gambar.', 'lab.draw.colour': 'Warna tinta', 'lab.draw.inks': ['Hitam', 'Hijau tua', 'Mint', 'Kuningan', 'Merah', 'Biru'], 'lab.draw.size': 'Ukuran kuas', 'lab.draw.eraser': 'Penghapus', 'lab.draw.mirror': 'Cermin', 'lab.draw.undo': 'Batal', 'lab.draw.clear': 'Bersihkan', 'lab.draw.save': 'Simpan gambar', 'lab.draw.canvas': 'Area menggambar', 'lab.draw.hint': 'Gambar di sini dengan mouse, jari, atau pena',
    'lab.cube.title': 'Rubik 3×3', 'lab.cube.sub': 'Acak, lalu coba kembalikan setiap sisi ke satu warna.', 'lab.cube.hint': 'Geser di atas stiker untuk memutar lapisannya, geser di luar kubus untuk melihat sekeliling. Tombol U D L R F B memutar sisi, dengan Shift ke arah sebaliknya.', 'lab.cube.turns': 'Putaran sisi', 'lab.cube.turn': (m, p) => `Putar ${m} ${p ? 'berlawanan arah jarum jam' : 'searah jarum jam'}`, 'lab.cube.scramble': 'Acak', 'lab.cube.rewind': 'Putar balik', 'lab.cube.ready': 'Sudah rapi. Acak untuk mulai.', 'lab.cube.moves': (n) => `${n} putaran sejauh ini`, 'lab.cube.solved': (n) => `Selesai dalam ${n} putaran.`,
    'lab.chess.title': 'Catur', 'lab.chess.sub': 'Catur adalah salah satu hobi saya. Kamu main putih melawan mesin kecil.', 'lab.chess.board': 'Papan catur', 'lab.chess.hint': 'Pilih bidak, lalu salah satu petak yang ditandai. Pion yang sampai ujung jadi menteri.', 'lab.chess.new': 'Main baru', 'lab.chess.undo': 'Ambil kembali', 'lab.chess.white': 'putih', 'lab.chess.black': 'hitam', 'lab.chess.k': 'raja', 'lab.chess.q': 'menteri', 'lab.chess.r': 'benteng', 'lab.chess.b': 'gajah', 'lab.chess.n': 'kuda', 'lab.chess.p': 'pion', 'lab.chess.won': 'Skakmat. Kamu menang.', 'lab.chess.lost': 'Skakmat. Mesin menang.', 'lab.chess.draw': 'Remis karena pat.', 'lab.chess.thinking': 'Mesin sedang berpikir', 'lab.chess.check': 'Skak. Giliranmu.', 'lab.chess.yourTurn': 'Giliranmu, putih.',
    colours: ['Hitam', 'Cokelat', 'Merah', 'Oranye', 'Kuning', 'Hijau', 'Biru', 'Ungu', 'Abu-abu', 'Putih', 'Emas', 'Perak'],
    'experience.eyebrow': 'Pengalaman',
    'skills.eyebrow': 'Keahlian', 'skills.title': 'Alat yang saya pakai, dan cara saya bekerja.', 'skills.soft': 'Soft skill',
    'contact.eyebrow': 'Kontak', 'contact.title': 'Ayo <em>ngobrol</em>.',
    'meta.title': 'Sirulahi Al Akbar, Teknologi Rekayasa Elektro', 'globe.title': 'Rumah, kampus, dan impian', 'globe.dreamF': 'Impian', 'globe.dream': 'Negara impian', 'globe.dreamLine': 'Salah satu negara impian saya', 'globe.prev': 'Tempat sebelumnya', 'globe.next': 'Tempat berikutnya', 'globe.c.ch': 'Swiss', 'globe.c.de': 'Jerman', 'globe.c.fi': 'Finlandia', 'globe.c.jp': 'Jepang', 'globe.lead': 'Bekasi rumah saya sekaligus tempat saya lulus SMA, Yogyakarta tempat saya kuliah sekarang. Empat titik lainnya negara impian saya: Swiss, Finlandia, Jerman, dan Jepang. Geser bumi untuk melihat-lihat.', 'globe.leadFlat': 'Bekasi rumah saya sekaligus tempat saya lulus SMA, Yogyakarta tempat saya kuliah sekarang. Negara impian saya: Swiss, Finlandia, Jerman, dan Jepang.', 'globe.all': 'Semua', 'globe.study': 'Pendidikan', 'globe.homeF': 'Domisili', 'globe.home': 'Domisili', 'globe.homeLine': 'Tempat tinggal', 'globe.time': 'Waktu lokal', 'globe.dist': 'km dari rumah', 'globe.drag': 'Geser untuk memutar bumi', 'globe.places': 'Tempat di peta', 'foot.top': 'Kembali ke atas', 'loading': 'Memuat', 'foot.maps': 'Peta bumi', 'foot.pause': 'Hentikan bumi', 'foot.play': 'Putar bumi',
    'scene.parts': ['Mikrokontroler', 'Resistor', 'LED', 'Kapasitor', 'Potensiometer'],
    'scene.pot': 'Potensiometer · geser untuk meredupkan', 'scene.led': 'LED · ketuk untuk menyalakan',
    'scene.earth': 'Bumi · geser untuk memutar', 'scene.sat': 'Satelit · ketuk untuk memutar', 'scene.rocket': 'Roket · ketuk untuk melaju', 'toolbox.eyebrow': 'Perkakas', 'toolbox.title': 'Meja kerja, <em>tersambung</em>.',
    'cursor.drag': 'Geser',
    'error.text': 'Ada yang rusak di halaman ini.', 'error.link': 'Main game sirkuit sambil menunggu',
  },
  de: {
    skip: 'Zum Inhalt springen',
    'nav.about': 'Über mich', 'nav.projects': 'Projekte', 'nav.lab': 'Labor', 'nav.experience': 'Erfahrung', 'nav.skills': 'Fähigkeiten', 'nav.contact': 'Kontakt',
    'nav.sound': 'Ton', 'nav.menu': 'Menü', 'nav.close': 'Schließen', 'nav.lang': 'Sprache', 'theme.toDark': 'Zum dunklen Design wechseln', 'theme.toLight': 'Zum hellen Design wechseln',
    'player.label': 'Musikplayer', 'player.prev': 'Vorheriger Titel', 'player.next': 'Nächster Titel', 'player.volume': 'Lautstärke',
    'hero.see': 'Projekte ansehen', 'hero.cv': 'Lebenslauf laden',
    'hero.hint': 'Ziehen, um das Sonnensystem zu drehen. Planet oder Schwarzes Loch antippen, um hinzufliegen, leere Fläche antippen, um zurückzukehren.', 'scene.sun': 'Sonne', 'scene.blackhole': 'Schwarzes Loch', 'scene.comet': 'Komet', 'scene.planets': ['Merkur', 'Venus', 'Erde', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptun'],
    'hero.canvas': 'Ein Sonnensystem: die Sonne, acht Planeten, ein Asteroidengürtel, ein Komet und ein Schwarzes Loch. Pfeiltasten drehen es, Enter fliegt zum nächsten Planeten, Escape kehrt zurück.',
    'hero.scroll': 'Scrollen',
    'about.eyebrow': 'Über mich', 'about.edu': 'Ausbildung', 'about.interests': 'Interessen', 'about.hobbies': 'Hobbys', 'about.present': 'heute',
    'projects.eyebrow': 'Projekte', 'projects.open': 'Projekt ansehen', 'projects.close': 'Projekt schließen', 'projects.tools': 'Werkzeuge und Bauteile', 'projects.title': 'Kleine Projekte, alle <em>rund um Arduino</em>.', 'projects.drawing': 'Zeichnung:', 'projects.watch': 'Bau ansehen', 'projects.video': 'Bauvideo:', 'projects.prev': 'Vorheriges Projekt', 'projects.next': 'Nächstes Projekt', 'projects.slide': 'Projekt', 'projects.pause': 'Kartendrehung anhalten', 'projects.play': 'Karten wieder drehen',
    'lab.eyebrow': 'Labor', 'lab.title': 'Zwei Werkbank-Tools. <em>Probier sie aus.</em>',
    'lab.lead': 'Die kleinen Rechnungen jedes Arduino-Projekts und daneben zwei Hobbys: Zeichnen und Schach, dazu ein Würfel zum Drehen.',
    'lab.drag': 'Ziehen zum Drehen', 'lab.pauseFlow': 'Stromfluss anhalten', 'lab.playFlow': 'Stromfluss starten', 'lab.res.title': 'Widerstands-Farbcode', 'lab.res.sub': 'Wähle die vier Ringe.',
    'lab.led.title': 'LED-Vorwiderstand', 'lab.led.sub': 'Spannung, Strom und LED einstellen.',
    'lab.d1': 'Erste Ziffer', 'lab.d2': 'Zweite Ziffer', 'lab.mult': 'Multiplikator', 'lab.tol': 'Toleranz',
    'lab.supply': 'Spannung', 'lab.current': 'Strom', 'lab.colour': 'LED-Farbe', 'lab.use': 'nimm',
    'lab.low': 'Spannung zu niedrig', 'lab.needs': (n, v) => `Eine ${n.toLowerCase()}e LED braucht mehr als ${v} V.`,
    'lab.note': (n, v, mw, big) => `${n}e LED, etwa ${v} V Flussspannung. Der Widerstand verbraucht ${mw} mW, ${big ? 'also ein 0,5-W-Bauteil wählen' : 'ein 0,25-W-Bauteil reicht'}.`,
    'lab.gateK': 'Die Werkbank ist geschlossen', 'lab.gateT': 'Hinter den Türen warten vier Dinge: die Elektronik-Tools, ein Skizzenblock, ein 3×3-Würfel und ein Schachbrett.', 'lab.enter': 'Labor öffnen', 'lab.exit': 'Labor verlassen', 'lab.tabs': 'Labor-Tools', 'lab.toolErr': 'Dieses Tool startet in diesem Browser nicht.',
    'lab.tab.elec': 'Elektronik', 'lab.tab.draw': 'Zeichnen', 'lab.tab.cube': 'Würfel', 'lab.tab.chess': 'Schach',
    'lab.draw.title': 'Skizzenblock', 'lab.draw.sub': 'Zeichnen ist eines meiner Hobbys. Hinterlass eine Skizze und speichere sie als Bild.', 'lab.draw.colour': 'Tintenfarbe', 'lab.draw.inks': ['Schwarz', 'Tannengrün', 'Mint', 'Messing', 'Rot', 'Blau'], 'lab.draw.size': 'Pinselgröße', 'lab.draw.eraser': 'Radierer', 'lab.draw.mirror': 'Spiegeln', 'lab.draw.undo': 'Rückgängig', 'lab.draw.clear': 'Leeren', 'lab.draw.save': 'Bild speichern', 'lab.draw.canvas': 'Zeichenfläche', 'lab.draw.hint': 'Hier mit Maus, Finger oder Stift zeichnen',
    'lab.cube.title': '3×3-Würfel', 'lab.cube.sub': 'Verdrehe ihn und bring dann jede Seite wieder auf eine Farbe.', 'lab.cube.hint': 'Über einen Aufkleber ziehen dreht seine Ebene, außerhalb des Würfels ziehen dreht die Ansicht. Die Tasten U D L R F B drehen die Seiten, mit Umschalt andersherum.', 'lab.cube.turns': 'Seitendrehungen', 'lab.cube.turn': (m, p) => `${m} ${p ? 'gegen den Uhrzeigersinn' : 'im Uhrzeigersinn'} drehen`, 'lab.cube.scramble': 'Verdrehen', 'lab.cube.rewind': 'Zurückspulen', 'lab.cube.ready': 'Gelöst. Verdrehe ihn zum Start.', 'lab.cube.moves': (n) => `Bisher ${n} ${n === 1 ? 'Zug' : 'Züge'}`, 'lab.cube.solved': (n) => `Gelöst in ${n} ${n === 1 ? 'Zug' : 'Zügen'}.`,
    'lab.chess.title': 'Schach', 'lab.chess.sub': 'Schach ist eines meiner Hobbys. Du spielst Weiß gegen eine kleine Engine.', 'lab.chess.board': 'Schachbrett', 'lab.chess.hint': 'Wähle eine Figur, dann eines der markierten Felder. Bauern werden zur Dame.', 'lab.chess.new': 'Neue Partie', 'lab.chess.undo': 'Zurücknehmen', 'lab.chess.white': 'weißer', 'lab.chess.black': 'schwarzer', 'lab.chess.k': 'König', 'lab.chess.q': 'Dame', 'lab.chess.r': 'Turm', 'lab.chess.b': 'Läufer', 'lab.chess.n': 'Springer', 'lab.chess.p': 'Bauer', 'lab.chess.won': 'Schachmatt. Du gewinnst.', 'lab.chess.lost': 'Schachmatt. Die Engine gewinnt.', 'lab.chess.draw': 'Patt. Remis.', 'lab.chess.thinking': 'Die Engine denkt', 'lab.chess.check': 'Schach. Du bist dran.', 'lab.chess.yourTurn': 'Du bist dran, Weiß.',
    colours: ['Schwarz', 'Braun', 'Rot', 'Orange', 'Gelb', 'Grün', 'Blau', 'Violett', 'Grau', 'Weiß', 'Gold', 'Silber'],
    'experience.eyebrow': 'Erfahrung',
    'skills.eyebrow': 'Fähigkeiten', 'skills.title': 'Meine Werkzeuge, und wie ich arbeite.', 'skills.soft': 'Soft Skills',
    'contact.eyebrow': 'Kontakt', 'contact.title': 'Lass uns <em>reden</em>.',
    'meta.title': 'Sirulahi Al Akbar, Elektrotechnik', 'globe.title': 'Zuhause, Uni und Träume', 'globe.dreamF': 'Träume', 'globe.dream': 'Traumland', 'globe.dreamLine': 'Eines meiner Traumländer', 'globe.prev': 'Vorheriger Ort', 'globe.next': 'Nächster Ort', 'globe.c.ch': 'Schweiz', 'globe.c.de': 'Deutschland', 'globe.c.fi': 'Finnland', 'globe.c.jp': 'Japan', 'globe.lead': 'Bekasi ist mein Zuhause, dort habe ich auch die Schule abgeschlossen. In Yogyakarta studiere ich jetzt. Die vier anderen Punkte sind meine Traumländer: die Schweiz, Finnland, Deutschland und Japan. Ziehe die Erde, um dich umzusehen.', 'globe.leadFlat': 'Bekasi ist mein Zuhause, dort habe ich auch die Schule abgeschlossen. In Yogyakarta studiere ich jetzt. Meine Traumländer: die Schweiz, Finnland, Deutschland und Japan.', 'globe.all': 'Alle', 'globe.study': 'Ausbildung', 'globe.homeF': 'Wohnort', 'globe.home': 'Wohnort', 'globe.homeLine': 'Hier wohne ich', 'globe.time': 'Ortszeit', 'globe.dist': 'km von zu Hause', 'globe.drag': 'Ziehen, um die Erde zu drehen', 'globe.places': 'Orte auf der Karte', 'foot.top': 'Nach oben', 'loading': 'Wird geladen', 'foot.maps': 'Erdkarten', 'foot.pause': 'Erde anhalten', 'foot.play': 'Erde drehen',
    'scene.parts': ['Mikrocontroller', 'Widerstand', 'LED', 'Kondensator', 'Potentiometer'],
    'scene.pot': 'Potentiometer · ziehen zum Dimmen', 'scene.led': 'LED · antippen zum Schalten',
    'scene.earth': 'Erde · ziehen zum Drehen', 'scene.sat': 'Satellit · antippen zum Drehen', 'scene.rocket': 'Rakete · antippen zum Beschleunigen', 'toolbox.eyebrow': 'Werkzeugkiste', 'toolbox.title': 'Die Werkbank, <em>verdrahtet</em>.',
    'cursor.drag': 'Ziehen',
    'error.text': 'Auf dieser Seite ist etwas kaputtgegangen.', 'error.link': 'Spiel solange das Schaltkreis-Spiel',
  },
};

/* LED colour names used by the LED tool, in the order of lab.js LEDS. German uses adjective stems. */
export const ledNames = {
  en: ['Red', 'Yellow', 'Green', 'Blue', 'White'],
  id: ['Merah', 'Kuning', 'Hijau', 'Biru', 'Putih'],
  de: ['Rot', 'Gelb', 'Grün', 'Blau', 'Weiß'],
};

/* Translated CV fields. Same order as data.js. */
const content = {
  id: {
    profile: {
      role: 'Mahasiswa Teknologi Rekayasa Elektro',
      university: 'Universitas Gadjah Mada',
      major: 'Teknologi Rekayasa Elektro',
      tagline: 'Proyek langsung dengan Arduino, sensor, dan mikrokontroler.',
      photoAlt: 'Foto Sirulahi Al Akbar',
    },
    about: {
      lead: 'Saya mahasiswa Teknologi Rekayasa Elektro dengan minat besar pada elektronika, otomasi, dan teknologi baru.',
      body: ['Saya senang mempelajari cara kerja sesuatu dan menerapkan ilmu saya lewat proyek langsung, terutama yang melibatkan Arduino, sensor, dan mikrokontroler.'],
      education: [
        { title: 'Teknologi Rekayasa Elektro', place: 'Universitas Gadjah Mada' },
        { title: 'Matematika dan Ilmu Pengetahuan Alam (MIPA)' },
      ],
      interests: ['Elektronika', 'Otomasi', 'Teknologi baru'],
      hobbies: ['Menggambar', 'Bermain musik', 'Memancing', 'Bermain catur', 'Sepak bola', 'Badminton'],
      goal: 'Saya ingin menambah pengalaman, meningkatkan kemampuan teknis, dan menjelajahi ide baru di bidang teknik elektro.',
    },
    projects: [
      { title: 'Mobil remote control', summary: 'Merancang dan merakit mobil remote control dengan Arduino Uno sebagai pengendali utama.' },
      { title: 'Deteksi hujan & api', summary: 'Menerapkan sistem deteksi hujan dan api melalui antarmuka sensor berbasis Arduino.', tech: ['Arduino', 'Antarmuka sensor'] },
      { title: 'Gerbang akses RFID', summary: 'Mengembangkan sistem gerbang akses berbasis RFID yang dikendalikan Arduino.' },
      { title: 'Prototipe radar', summary: 'Membuat prototipe radar sederhana dengan Arduino untuk mendeteksi objek dalam jangkauan.' },
      { title: 'Pengukur jarak', summary: 'Mengembangkan sistem pengukur jarak sederhana dengan Arduino dan sensor jarak.', tech: ['Arduino', 'Sensor jarak'] },
    ],
    experience: [
      { role: 'Panitia', org: 'PK2L Culture Festival, Universitas Gadjah Mada' },
      { role: 'Divisi Programmer' },
      { role: 'Anggota, Ekstrakurikuler Futsal & Bulu Tangkis', desc: 'Aktif mengikuti ekstrakurikuler futsal dan bulu tangkis, melatih kerja sama tim, disiplin, dan sportivitas.' },
    ],
    skills: [
      { name: 'Sistem Tertanam & Pemrograman' },
      { name: 'Dokumentasi Ilmiah' },
      { name: 'Pemrograman Python Dasar' },
      { name: 'Desain Rangkaian' },
    ],
    softSkills: ['Berpikir analitis', 'Semangat belajar', 'Teliti', 'Mudah beradaptasi', 'Kerja sama tim', 'Manajemen waktu'],
  },
  de: {
    profile: {
      role: 'Student der Elektrotechnischen Technologie',
      university: 'Gadjah-Mada-Universität',
      major: 'Elektrotechnische Technologie',
      tagline: 'Praktische Projekte mit Arduino, Sensoren und Mikrocontrollern.',
      photoAlt: 'Foto von Sirulahi Al Akbar',
    },
    about: {
      lead: 'Ich studiere Elektrotechnische Technologie und interessiere mich besonders für Elektronik, Automatisierung und neue Technologien.',
      body: ['Ich lerne gern, wie Dinge funktionieren, und setze mein Wissen in praktischen Projekten um, vor allem mit Arduino, Sensoren und Mikrocontrollern.'],
      education: [
        { title: 'Elektrotechnische Technologie', place: 'Gadjah-Mada-Universität' },
        { title: 'Mathematik und Naturwissenschaften (MIPA)' },
      ],
      interests: ['Elektronik', 'Automatisierung', 'Neue Technologien'],
      hobbies: ['Zeichnen', 'Musizieren', 'Angeln', 'Schach', 'Fußball', 'Badminton'],
      goal: 'Ich möchte mehr Erfahrung sammeln, meine technischen Fähigkeiten verbessern und neue Ideen in der Elektrotechnik erkunden.',
    },
    projects: [
      { title: 'Ferngesteuertes Auto', summary: 'Ein ferngesteuertes Auto mit einem Arduino Uno als Hauptsteuerung entworfen und gebaut.' },
      { title: 'Regen- & Flammenerkennung', summary: 'Regen- und Flammenerkennung über Arduino-basierte Sensoranbindung umgesetzt.', tech: ['Arduino', 'Sensoranbindung'] },
      { title: 'RFID-Zugangstor', summary: 'Ein RFID-basiertes Zugangstor mit Arduino-Steuerung entwickelt.' },
      { title: 'Radar-Prototyp', summary: 'Einen einfachen Radar-Prototyp mit Arduino gebaut, der Objekte in Reichweite erkennt.' },
      { title: 'Entfernungsmessung', summary: 'Ein einfaches Entfernungsmesssystem mit Arduino und Abstandssensor entwickelt.', tech: ['Arduino', 'Abstandssensor'] },
    ],
    experience: [
      { role: 'Mitglied des Organisationskomitees', org: 'PK2L Culture Festival, Gadjah-Mada-Universität' },
      { role: 'Abteilung Programmierung' },
      { role: 'Mitglied, AGs Futsal & Badminton', desc: 'Aktive Teilnahme an den AGs Futsal und Badminton; dabei Teamarbeit, Disziplin und Sportsgeist entwickelt.' },
    ],
    skills: [
      { name: 'Eingebettete Systeme & Programmierung' },
      { name: 'Wissenschaftliche Dokumentation' },
      { name: 'Grundlagen der Python-Programmierung' },
      { name: 'Schaltungsentwurf' },
    ],
    softSkills: ['Analytisches Denken', 'Lernbereitschaft', 'Sorgfalt', 'Anpassungsfähigkeit', 'Teamfähigkeit', 'Zeitmanagement'],
  },
};

const mergeList = (list, over = []) => list.map((item, i) => ({ ...item, ...(over[i] || {}) }));

/* Data for one language: data.js with that language's translations laid over it. */
export function localized(lang) {
  const c = content[lang];
  const present = ui[lang]['about.present'];
  const about = c ? { ...base.about, ...c.about, education: mergeList(base.about.education, c.about.education) } : base.about;
  return {
    profile: { ...base.profile, ...(c?.profile || {}) },
    about: { ...about, education: about.education.map((e) => ({ ...e, period: e.period.replace('Present', present) })) },
    projects: mergeList(base.projects, c?.projects),
    experience: mergeList(base.experience, c?.experience),
    skills: mergeList(base.skills, c?.skills),
    softSkills: c?.softSkills || base.softSkills,
    contact: base.contact,
    playlist: base.playlist,
  };
}

export const pickLang = () => {
  const saved = localStorage.getItem('lang');
  if (ui[saved]) return saved;
  const nav = (navigator.language || 'en').slice(0, 2);
  return ui[nav] ? nav : 'en';
};

/* t(key, ...args): string, or the result of a function entry. Falls back to English. */
export const translator = (lang) => (key, ...args) => {
  const v = ui[lang][key] ?? ui.en[key];
  return typeof v === 'function' ? v(...args) : v;
};
