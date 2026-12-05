/** Deutsch. Platzhalter: [ergänzen: ...] — siehe TODO-Liste in der README. */
export default {
  meta: {
    title: 'Sirulahi Al Akbar — Portfolio',
    description:
      'Portfolio von Sirulahi Al Akbar — Student im angewandten Bachelor (D4) Elektrotechnik, Vocational College der Universitas Gadjah Mada. Arduino-Projekte: Radar, Wassersensor, Flammensensor und RC-Auto.',
  },
  site: {
    role: 'Student, angewandte Elektrotechnik (D4)',
    institution: 'Vocational College der Universitas Gadjah Mada — Fachbereich Elektrotechnik und Informatik',
    availability: 'Offen für Projektgespräche und Zusammenarbeit',
  },
  sections: {
    hero: 'Start',
    playground: 'Playground',
    about: 'Über mich',
    work: 'Projekte',
    skills: 'Fähigkeiten',
    contact: 'Kontakt',
  },
  hero: {
    kicker: 'D4 Elektrotechnik — Vocational College UGM',
    lines: ['Idee,', 'Code,', 'Strom.'],
    intro:
      'Ich baue und programmiere Elektronikprojekte mit Arduino — Sensoren, Servos und Motoren, die auf die reale Welt reagieren.',
    hintTouch: 'Tippe auf die blaue Form',
    hintPointer: 'Näher kommen · Form anklicken',
  },
  about: {
    statement:
      'Ich lerne Elektronik auf die ehrlichste Art: {bauen,} messen, dann verbessern. Jedes Projekt beginnt mit einem Arduino-Board und ein paar Kabeln und endet als etwas, das sich {bewegt.}',
    body: [
      'Ich bin {name}, Student im angewandten Bachelor (D4) Elektrotechnik am {institution}, Jahrgang {cohort}.',
      'Die Projekte auf dieser Seite habe ich mit einem Arduino Uno gebaut: ein Ultraschall-Radar, einen Wassersensor, einen Flammensensor und ein ferngesteuertes Auto. Zurzeit lerne ich Python-Grundlagen und den Umgang mit verschiedenen elektrischen Messgeräten.',
    ],
    statLabels: ['Jahrgang', 'Gezeigte Projekte', 'Tools & Technologien'],
    sticker: ['Selbst', 'gebaut'],
    portraitAlt: 'Illustriertes Porträt von {name} (Platzhalter)',
    figure: 'Abb.',
  },
  projects: {
    radar: {
      title: 'Einfaches Radar',
      category: 'Sensor · Visualisierung',
      platform: 'Arduino Uno, HC-SR04, Servo, Processing',
      summary:
        'Ein HC-SR04-Ultraschallsensor sitzt auf einem Servo, der hin und her schwenkt. Der Arduino Uno sendet Winkel- und Abstandsdaten seriell, und ein Processing-Sketch zeichnet sie als Radarbildschirm.',
      details: [
        'Der Servo dreht den HC-SR04, um den Bereich davor abzutasten.',
        'Winkel- und Abstandspaare werden vom Arduino Uno über die serielle Schnittstelle gesendet.',
        'Processing liest die seriellen Daten und zeigt sie als Radarbildschirm an.',
      ],
    },
    'sensor-air': {
      title: 'Einfacher Wassersensor',
      category: 'Sensor · Wassererkennung',
      platform: 'Arduino Uno, Regensensor-Modul',
      summary:
        'Der Arduino Uno liest ein Regensensor-Modul aus, um Wasser zu erkennen. Wird Wasser erkannt, gibt [ergänzen: Anzeige/Ausgabe] ein Signal.',
      details: [
        'Das Regensensor-Modul wird vom Arduino Uno ausgelesen, um Wasser zu erkennen.',
        'Ausgabe: [ergänzen: Anzeige/Ausgabe, z. B. LED, Summer oder Serial Monitor].',
        '[ergänzen: weitere Hinweise, z. B. Schwellenwert].',
      ],
    },
    'sensor-api': {
      title: 'Einfacher Flammensensor',
      category: 'Sensor · Flammenerkennung',
      platform: 'Arduino Uno, Flammensensor-Modul',
      summary:
        'Der Arduino Uno liest ein Flammensensor-Modul aus, um eine Flamme in der Nähe zu erkennen. Wird eine Flamme erkannt, gibt [ergänzen: Anzeige/Ausgabe] ein Signal.',
      details: [
        'Das Flammensensor-Modul wird vom Arduino Uno ausgelesen, um eine Flamme zu erkennen.',
        'Ausgabe: [ergänzen: Anzeige/Ausgabe, z. B. LED, Summer oder Serial Monitor].',
        '[ergänzen: weitere Hinweise, z. B. getestete Erkennungsdistanz].',
      ],
    },
    'mobil-remote': {
      title: 'Einfaches RC-Auto',
      category: 'Robotik · Steuerung',
      platform: 'Arduino Uno, [ergänzen: Motortreiber], [ergänzen: Steuermodul]',
      summary:
        'Ein kleines ferngesteuertes Auto mit einem Arduino Uno als Gehirn. Steuerungsart: [ergänzen]. Motortreiber: [ergänzen].',
      details: [
        'Der Arduino Uno empfängt Befehle und steuert die Fahrtrichtung der Motoren.',
        'Steuerungsart: [ergänzen: z. B. Bluetooth, IR oder RF].',
        'Motortreiber: [ergänzen: Name des Motortreiber-Moduls].',
      ],
    },
  },
  skills: [
    {
      title: 'Mikrocontroller',
      blurb: 'Den Arduino Uno programmieren, um Eingänge zu lesen und Ausgänge zu steuern.',
      items: ['Arduino Uno', 'Arduino C/C++', 'Arduino IDE'],
    },
    {
      title: 'Sensoren & Aktoren',
      blurb: 'Die Umgebung erfassen und darauf mit Bewegung reagieren.',
      items: ['HC-SR04', 'RFID', 'Regensensor', 'Flammensensor', 'Servo'],
    },
    {
      title: 'Design & Simulation',
      blurb: 'Schaltungen im Simulator testen und Schaltpläne zeichnen, bevor sie aufgebaut werden.',
      items: ['Tinkercad', 'Wokwi', 'KiCad', 'Processing'],
    },
    {
      title: 'Software & Doku',
      blurb: 'Hilfsprogramme schreiben und die eigene Arbeit sauber dokumentieren.',
      items: ['Python-Grundlagen', 'Algorithmen-Grundlagen', 'VS Code', 'LaTeX'],
    },
  ],
  ui: {
    skipLink: 'Zum Inhalt springen',
    nav: { home: 'nach oben', menu: 'Menü', close: 'Schließen', main: 'Hauptnavigation', language: 'Sprache wählen' },
    preloader: {
      portfolio: 'Portfolio',
      status: 'Schaltung wird verdrahtet',
      loading: 'Portfolio wird geladen',
      parts: ['Widerstand', 'Sensor', 'Servo', 'LED'],
      ready: 'Bereit',
      hello: 'Hallo, willkommen im Portfolio von',
      enter: 'Eintreten',
      hint: 'oder drücke',
    },
    cursor: { view: 'Ansehen', drag: 'Ziehen', play: 'Spielen', copy: 'Kopieren', close: 'Schließen' },
    scroll: { aria: 'Zum Playground scrollen', ring: 'Scroll & spiel · Scroll & spiel · ' },
    playground: {
      title: ['Tisch', 'voller', 'Teile.'],
      copy: 'Sechzehn Objekte, eine Regel: Alles hat Gewicht. Wie beim Aufbau einer Schaltung — erst lose Teile, dann herausfinden, wie sie zusammenwirken.',
      touch: [
        ['Tippen', 'stößt ein Objekt an'],
        ['Tippen', 'auf den Tisch erzeugt eine Druckwelle'],
      ],
      pointer: [
        ['Ziehen', 'zum Anheben · loslassen zum Werfen'],
        ['Klick', 'auf den Tisch für eine Druckwelle'],
        ['Magnet', 'zieht alles zum Cursor'],
      ],
      loading: 'Tisch wird gedeckt…',
      figure: 'Abb. 02 — Physikstudie',
      throws: 'Würfe',
      dock: 'Playground-Steuerung',
      gravityOn: 'Schwerkraft',
      zeroG: 'Schwerelos',
      magnet: 'Magnet',
      shake: 'Schütteln',
      reset: 'Reset',
    },
    projects: {
      title: ['Meine', 'Projekte'],
      note: 'Vier Projekte rund um den Arduino Uno — von einfachen Sensoren bis zum RC-Auto.',
      open: 'Projekt öffnen',
      detail: 'Projektdetails',
      close: 'Schließen',
      closeAria: 'Projekt schließen',
      meta: { platform: 'Bauteile', category: 'Kategorie', year: 'Jahr' },
      imageAlt: 'Projektbild',
      github: 'GitHub',
      demo: 'Demo-Video',
      linksSoon: 'Links folgen in Kürze',
      next: 'Nächstes Projekt',
    },
    skills: {
      title: ['Mein', 'Werkzeug'],
      lede: 'Vier Bereiche, die ich lerne und in Projekten nutze — von der Sensorauswahl bis zum Schreiben und Dokumentieren von Code.',
      hint: 'Weiter scrollen →',
      marquee: 'Werkzeuge und Technologien, die ich nutze',
    },
    contact: {
      title1: 'Eine Idee',
      title2: ['zum ', 'Bauen', '?'],
      cta: ['Lass uns', 'reden'],
      subject: 'Projektanfrage',
      email: 'E-Mail',
      copyAria: 'E-Mail-Adresse kopieren',
      copied: 'In die Zwischenablage kopiert',
      elsewhere: 'Anderswo',
      status: 'Status',
      localTime: 'Ortszeit',
    },
    footer: {
      navAria: 'Footer-Navigation',
      nav: 'Navigation',
      social: 'Social',
      top: 'Nach oben',
      built: 'Gebaut mit React, Three.js, GSAP',
    },
  },
}
