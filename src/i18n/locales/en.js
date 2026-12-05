/** English. Placeholders: [fill in: ...] — see TODO list in README. */
export default {
  meta: {
    title: 'Sirulahi Al Akbar — Portfolio',
    description:
      'Portfolio of Sirulahi Al Akbar — Applied Bachelor (D4) student in Electrical Engineering Technology, Vocational College, Universitas Gadjah Mada. Arduino projects: radar, water sensor, flame sensor and remote car.',
  },
  site: {
    role: 'D4 Electrical Engineering Technology student',
    institution: 'the Vocational College, Universitas Gadjah Mada — Department of Electrical Engineering and Informatics',
    availability: 'Open to project discussions and collaboration',
  },
  sections: {
    hero: 'Home',
    playground: 'Playground',
    about: 'About',
    work: 'Projects',
    skills: 'Skills',
    contact: 'Contact',
  },
  hero: {
    kicker: 'D4 Electrical Eng. Technology — UGM Vocational College',
    lines: ['Idea,', 'code,', 'spark.'],
    intro:
      'I build and program Arduino-based electronics projects — sensors, servos and motors that respond to the real world.',
    hintTouch: 'Tap the blue form',
    hintPointer: 'Move closer · click the form',
  },
  about: {
    statement:
      'I learn electronics the most honest way: {building,} measuring, then fixing. Every project starts with an Arduino board and a few wires, and ends as something that can {move.}',
    body: [
      'I’m {name}, an Applied Bachelor (D4) student in Electrical Engineering Technology at {institution}, class of {cohort}.',
      'The projects on this page were built with an Arduino Uno: an ultrasonic radar, a water sensor, a flame sensor and a remote-controlled car. Right now I’m learning basic Python and how to use various electrical measuring instruments.',
    ],
    statLabels: ['Class of', 'Projects shown', 'Tools & technologies'],
    sticker: ['Self', 'built'],
    portraitAlt: 'Illustrated portrait of {name} (placeholder)',
    figure: 'Fig.',
  },
  projects: {
    radar: {
      title: 'Simple Radar',
      category: 'Sensor · Visualisation',
      platform: 'Arduino Uno, HC-SR04, Servo, Processing',
      summary:
        'An HC-SR04 ultrasonic sensor sits on top of a servo that sweeps back and forth. The Arduino Uno sends angle and distance data over serial, and a Processing sketch draws it as a radar screen.',
      details: [
        'The servo rotates the HC-SR04 sensor to scan the area in front of it.',
        'Angle and distance pairs are sent from the Arduino Uno over serial communication.',
        'Processing reads the serial data and displays it as a radar screen.',
      ],
    },
    'sensor-air': {
      title: 'Simple Water Sensor',
      category: 'Sensor · Water detection',
      platform: 'Arduino Uno, Rain sensor module',
      summary:
        'The Arduino Uno reads a rain sensor module to detect the presence of water. When water is detected, [fill in: indicator/output] gives a signal.',
      details: [
        'The rain sensor module is read by the Arduino Uno to detect water.',
        'Output: [fill in: indicator/output, e.g. LED, buzzer or Serial Monitor].',
        '[fill in: extra notes, e.g. reading threshold].',
      ],
    },
    'sensor-api': {
      title: 'Simple Flame Sensor',
      category: 'Sensor · Flame detection',
      platform: 'Arduino Uno, Flame sensor module',
      summary:
        'The Arduino Uno reads a flame sensor module to detect a flame nearby. When a flame is detected, [fill in: indicator/output] gives a signal.',
      details: [
        'The flame sensor module is read by the Arduino Uno to detect a flame.',
        'Output: [fill in: indicator/output, e.g. LED, buzzer or Serial Monitor].',
        '[fill in: extra notes, e.g. tested detection distance].',
      ],
    },
    'mobil-remote': {
      title: 'Simple Remote Car',
      category: 'Robotics · Control',
      platform: 'Arduino Uno, [fill in: motor driver], [fill in: control module]',
      summary:
        'A small remote-controlled car with an Arduino Uno as its brain. Control method: [fill in]. Motor driver: [fill in].',
      details: [
        'The Arduino Uno receives commands and sets the direction of the motors.',
        'Control method: [fill in: e.g. Bluetooth, IR or RF].',
        'Motor driver: [fill in: name of the motor driver module].',
      ],
    },
  },
  skills: [
    {
      title: 'Microcontrollers',
      blurb: 'Programming the Arduino Uno to read inputs and control outputs.',
      items: ['Arduino Uno', 'Arduino C/C++', 'Arduino IDE'],
    },
    {
      title: 'Sensors & Actuators',
      blurb: 'Reading what is around, then moving something in response.',
      items: ['HC-SR04', 'RFID', 'Rain sensor', 'Flame sensor', 'Servo'],
    },
    {
      title: 'Design & Simulation',
      blurb: 'Trying circuits in a simulator and drawing schematics before building them.',
      items: ['Tinkercad', 'Wokwi', 'KiCad', 'Processing'],
    },
    {
      title: 'Software & Documentation',
      blurb: 'Writing supporting programs and documenting my work neatly.',
      items: ['Basic Python', 'Algorithm basics', 'VS Code', 'LaTeX'],
    },
  ],
  ui: {
    skipLink: 'Skip to content',
    nav: { home: 'back to top', menu: 'Menu', close: 'Close', main: 'Main navigation', language: 'Choose language' },
    preloader: {
      portfolio: 'Portfolio',
      status: 'Wiring the circuit',
      loading: 'Loading portfolio',
      parts: ['resistor', 'sensor', 'servo', 'LED'],
      ready: 'Ready',
      hello: 'Hello, welcome to the portfolio of',
      enter: 'Enter',
      hint: 'or press',
    },
    cursor: { view: 'View', drag: 'Drag', play: 'Play', copy: 'Copy', close: 'Close' },
    scroll: { aria: 'Scroll to the playground', ring: 'Scroll & play · Scroll & play · ' },
    playground: {
      title: ['Loose', 'parts', 'table.'],
      copy: 'Sixteen objects, one rule: everything has weight. A bit like building a circuit — start with loose parts, then work out how they behave together.',
      touch: [
        ['Tap', 'an object to kick it'],
        ['Tap', 'the table for a shockwave'],
      ],
      pointer: [
        ['Drag', 'to lift · release to throw'],
        ['Click', 'the table for a shockwave'],
        ['Magnet', 'pulls everything to your cursor'],
      ],
      loading: 'Setting the table…',
      figure: 'Fig. 02 — Physics study',
      throws: 'Throws',
      dock: 'Playground controls',
      gravityOn: 'Gravity',
      zeroG: 'Zero-G',
      magnet: 'Magnet',
      shake: 'Shake',
      reset: 'Reset',
    },
    projects: {
      title: ['Selected', 'projects'],
      note: 'Four projects built around the Arduino Uno — from simple sensors to a remote car.',
      open: 'Open project',
      detail: 'Project details',
      close: 'Close',
      closeAria: 'Close project',
      meta: { platform: 'Components', category: 'Category', year: 'Year' },
      imageAlt: 'project image',
      github: 'GitHub',
      demo: 'Demo video',
      linksSoon: 'Links coming soon',
      next: 'Next project',
    },
    skills: {
      title: ['The', 'toolbox'],
      lede: 'Four areas I study and use in my projects — from choosing sensors to writing and documenting code.',
      hint: 'Keep scrolling →',
      marquee: 'Tools and technologies I use',
    },
    contact: {
      title1: 'Got an idea',
      title2: ['worth ', 'building', '?'],
      cta: ['Let’s', 'talk'],
      subject: 'Project discussion',
      email: 'Email',
      copyAria: 'Copy email address',
      copied: 'Copied to clipboard',
      elsewhere: 'Elsewhere',
      status: 'Status',
      localTime: 'local time',
    },
    footer: {
      navAria: 'Footer navigation',
      nav: 'Navigation',
      social: 'Social',
      top: 'Back to top',
      built: 'Made with React, Three.js, GSAP',
    },
  },
}
