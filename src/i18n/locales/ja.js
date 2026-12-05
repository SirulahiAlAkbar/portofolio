/**
 * 日本語。プレースホルダー:[記入:...]
 * about.statement は単語の区切りに「|」を使います(日本語には空白がないため)。
 * {波かっこ} の部分はセリフ体のアクセントで表示されます。
 */
export default {
  meta: {
    title: 'Sirulahi Al Akbar — ポートフォリオ',
    description:
      'Sirulahi Al Akbar のポートフォリオ — ガジャマダ大学 職業教育学部 電気工学技術専攻(D4)の学生。Arduino プロジェクト:レーダー、水センサー、炎センサー、リモコンカー。',
  },
  site: {
    role: '電気工学技術専攻(D4)学生',
    institution: 'ガジャマダ大学 職業教育学部(電気工学・情報学科)',
    availability: 'プロジェクトの相談・コラボレーション歓迎',
  },
  sections: {
    hero: 'ホーム',
    playground: 'プレイグラウンド',
    about: '自己紹介',
    work: 'プロジェクト',
    skills: 'スキル',
    contact: '連絡先',
  },
  hero: {
    kicker: 'UGM 職業教育学部 — 電気工学技術 D4',
    lines: ['発想、', 'コード、', '点灯。'],
    intro: 'Arduino を使った電子工作を組み立て、プログラムしています。現実の世界に反応するセンサー、サーボ、モーター。',
    hintTouch: '青い形をタップ',
    hintPointer: '近づいて · 形をクリック',
  },
  about: {
    statement:
      '私は|いちばん|正直な|方法で|電子工作を|学んでいます。|{組み立て、}|測り、|直す。|どの|プロジェクトも|Arduino|ボードと|数本の|配線から|始まり、|最後には|{動くもの}|になります。',
    body: [
      '{name}です。{institution}の電気工学技術専攻(応用学士・D4)に在籍しています({cohort}年入学)。',
      'このページのプロジェクトは Arduino Uno で作りました:超音波レーダー、水センサー、炎センサー、リモコンカー。現在は Python の基礎と、さまざまな電気計測器の使い方を学んでいます。',
    ],
    statLabels: ['入学年', '掲載プロジェクト', 'ツール・技術'],
    sticker: ['自作'],
    portraitAlt: '{name}のイラスト肖像(仮)',
    figure: '図',
  },
  projects: {
    radar: {
      title: 'シンプルなレーダー',
      category: 'センサー · 可視化',
      platform: 'Arduino Uno、HC-SR04、サーボ、Processing',
      summary:
        'HC-SR04 超音波センサーを、左右に往復するサーボの上に取り付けました。Arduino Uno が角度と距離のデータをシリアル通信で送り、Processing のスケッチがそれをレーダー画面として描きます。',
      details: [
        'サーボが HC-SR04 を回転させ、前方のエリアをスキャンします。',
        '角度と距離のペアを Arduino Uno からシリアル通信で送信します。',
        'Processing がシリアルデータを読み取り、レーダー画面として表示します。',
      ],
    },
    'sensor-air': {
      title: 'シンプルな水センサー',
      category: 'センサー · 水の検知',
      platform: 'Arduino Uno、雨センサーモジュール',
      summary:
        'Arduino Uno が雨センサーモジュールを読み取り、水の有無を検知します。水を検知すると、[記入:インジケーター/出力] が知らせます。',
      details: [
        '雨センサーモジュールを Arduino Uno で読み取り、水を検知します。',
        '出力:[記入:インジケーター/出力。例:LED、ブザー、シリアルモニター]',
        '[記入:補足。例:読み取りのしきい値]',
      ],
    },
    'sensor-api': {
      title: 'シンプルな炎センサー',
      category: 'センサー · 炎の検知',
      platform: 'Arduino Uno、炎センサーモジュール(フレームセンサー)',
      summary:
        'Arduino Uno が炎センサーモジュールを読み取り、近くの炎を検知します。炎を検知すると、[記入:インジケーター/出力] が知らせます。',
      details: [
        '炎センサーモジュールを Arduino Uno で読み取り、炎を検知します。',
        '出力:[記入:インジケーター/出力。例:LED、ブザー、シリアルモニター]',
        '[記入:補足。例:テストした検知距離]',
      ],
    },
    'mobil-remote': {
      title: 'シンプルなリモコンカー',
      category: 'ロボティクス · 制御',
      platform: 'Arduino Uno、[記入:モータードライバー]、[記入:制御モジュール]',
      summary: 'Arduino Uno を頭脳にした、遠隔操作の小さな車です。制御方法:[記入]。モータードライバー:[記入]。',
      details: [
        'Arduino Uno が命令を受け取り、モーターの進む向きを制御します。',
        '制御方法:[記入:例 Bluetooth、IR、RF]',
        'モータードライバー:[記入:モジュール名]',
      ],
    },
  },
  skills: [
    {
      title: 'マイコン',
      blurb: 'Arduino Uno をプログラムして、入力を読み取り、出力を制御します。',
      items: ['Arduino Uno', 'Arduino C/C++', 'Arduino IDE'],
    },
    {
      title: 'センサーとアクチュエーター',
      blurb: 'まわりの状態を読み取り、それに応じて何かを動かします。',
      items: ['HC-SR04', 'RFID', '雨センサー', '炎センサー', 'サーボ'],
    },
    {
      title: '設計とシミュレーション',
      blurb: '組み立てる前に、シミュレーターで回路を試し、回路図を描きます。',
      items: ['Tinkercad', 'Wokwi', 'KiCad', 'Processing'],
    },
    {
      title: 'ソフトウェアと記録',
      blurb: '補助的なプログラムを書き、作業をきちんと記録します。',
      items: ['Python の基礎', 'アルゴリズムの基礎', 'VS Code', 'LaTeX'],
    },
  ],
  ui: {
    skipLink: '本文へスキップ',
    nav: { home: 'トップへ戻る', menu: 'メニュー', close: '閉じる', main: 'メインナビゲーション', language: '言語を選択' },
    preloader: {
      portfolio: 'ポートフォリオ',
      status: '回路を組み立て中',
      loading: 'ポートフォリオを読み込み中',
      parts: ['抵抗', 'センサー', 'サーボ', 'LED'],
      ready: '準備完了',
      hello: 'ようこそ、ポートフォリオへ',
      enter: '入る',
      hint: 'または',
    },
    cursor: { view: '見る', drag: 'ドラッグ', play: '遊ぶ', copy: 'コピー', close: '閉じる' },
    scroll: { aria: 'プレイグラウンドへスクロール', ring: 'スクロールして遊ぶ · スクロールして遊ぶ · ' },
    playground: {
      title: ['バラバラの', '部品', 'テーブル。'],
      copy: '16 個の物体、ルールはひとつ:すべてに重さがある。回路づくりと同じで、まずはバラバラの部品から始めて、どう一緒に動くかを確かめます。',
      touch: [
        ['タップ', 'で物体をはじく'],
        ['タップ', 'でテーブルに衝撃波'],
      ],
      pointer: [
        ['ドラッグ', 'で持ち上げ · 離して投げる'],
        ['クリック', 'でテーブルに衝撃波'],
        ['マグネット', 'でカーソルに引き寄せる'],
      ],
      loading: 'テーブルを準備中…',
      figure: '図 02 — 物理スタディ',
      throws: '投げた回数',
      dock: 'プレイグラウンドの操作',
      gravityOn: '重力',
      zeroG: '無重力',
      magnet: 'マグネット',
      shake: 'シェイク',
      reset: 'リセット',
    },
    projects: {
      title: ['主な', '作品'],
      note: 'Arduino Uno を使った 4 つのプロジェクト — シンプルなセンサーからリモコンカーまで。',
      open: 'プロジェクトを開く',
      detail: 'プロジェクト詳細',
      close: '閉じる',
      closeAria: 'プロジェクトを閉じる',
      meta: { platform: '部品', category: 'カテゴリー', year: '年' },
      imageAlt: 'プロジェクト画像',
      github: 'GitHub',
      demo: 'デモ動画',
      linksSoon: 'リンクは近日公開',
      next: '次のプロジェクト',
    },
    skills: {
      title: ['道具', '箱'],
      lede: '学びながらプロジェクトで使っている 4 つの分野 — センサー選びから、コードを書いて記録するまで。',
      hint: 'スクロールを続ける →',
      marquee: '使っているツールと技術',
    },
    contact: {
      title1: '作りたい',
      title2: ['', 'アイデア', 'は?'],
      cta: ['話して', 'みよう'],
      subject: 'プロジェクトの相談',
      email: 'メール',
      copyAria: 'メールアドレスをコピー',
      copied: 'クリップボードにコピーしました',
      elsewhere: 'SNS',
      status: 'ステータス',
      localTime: '現地時間',
    },
    footer: {
      navAria: 'フッターナビゲーション',
      nav: 'ナビゲーション',
      social: 'SNS',
      top: 'トップへ戻る',
      built: 'React、Three.js、GSAP で制作',
    },
  },
}
