(() => {
  'use strict';

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const canvas = $('gameCanvas');
  const ctx = canvas.getContext('2d');
  const miniCanvas = $('miniMap');
  const miniCtx = miniCanvas.getContext('2d');

  const introOverlay = $('introOverlay');
  const startBtn = $('startBtn');
  const pauseOverlay = $('pauseOverlay');
  const resumeBtn = $('resumeBtn');
  const resetBtn = $('resetBtn');
  const closePauseBtn = $('closePauseBtn');
  const pauseBtn = $('pauseBtn');
  const soundBtn = $('soundBtn');
  const soundOnIcon = $('soundOnIcon');
  const soundOffIcon = $('soundOffIcon');
  const fullscreenBtn = $('fullscreenBtn');
  const restartBtn = $('restartBtn');
  const toTitleBtn = $('toTitleBtn');
  const exitBtn = $('exitBtn');
  const mobileHpFill = $('mobileHpFill');
  const mobileHpText = $('mobileHpText');
  const heroPhoto = $('heroPhoto');
  const characterChoices = $('characterChoices');
  const characterNameLabel = $('characterNameLabel');
  const characterSkillNote = $('characterSkillNote');
  const playerAvatar = $('playerAvatar');
  const playerName = $('playerName');
  const modeNormal = $('modeNormal');
  const modeEndless = $('modeEndless');
  const endlessBestLabel = $('endlessBestLabel');
  const startHint = $('startHint');

  const damageVignette = $('damageVignette');
  const runHud = $('runHud');
  const waveLabel = $('waveLabel');
  const runTimer = $('runTimer');
  const killCount = $('killCount');
  const weaponRack = document.querySelector('.weapon-rack');
  const volleyLevel = $('volleyLevel');
  const orbitPill = $('orbitPill');
  const orbitLevelText = $('orbitLevelText');
  const playerLevelBadge = $('playerLevelBadge');
  const hpFill = $('hpFill');
  const hpText = $('hpText');
  const hpTrack = document.querySelector('.hp-track');
  const speedReadout = $('speedReadout');
  const miniMapState = $('miniMapState');
  const joystick = $('joystick');
  const joystickNub = $('joystickNub');
  const sprintBtn = $('sprintBtn');
  const skillCard = $('skillCard');
  const skillFill = $('skillFill');
  const skillStateLabel = $('skillStateLabel');
  const skillSubLabel = $('skillSubLabel');
  const skillName = $('skillName');
  const skillBtn = $('skillBtn');
  const skillBtnText = $('skillBtnText');
  const skillBtnFill = $('skillBtnFill');
  const skillBtnIcon = $('skillBtnIcon');
  const skillFlash = $('skillFlash');
  const skillFlashTitle = $('skillFlashTitle');
  const skillFlashText = $('skillFlashText');
  const skillIcon = $('skillIcon');
  const skillKicker = $('skillKicker');
  const skillDesc = $('skillDesc');
  const pauseSkillControl = $('pauseSkillControl');
  const pauseSkillText = $('pauseSkillText');
  const bossBar = $('bossBar');
  const bossFill = $('bossFill');
  const waveBanner = $('waveBanner');
  const waveBannerKicker = $('waveBannerKicker');
  const waveBannerTitle = $('waveBannerTitle');
  const waveBannerText = $('waveBannerText');
  const levelUpFlash = $('levelUpFlash');
  const toast = $('toast');
  const toastIcon = $('toastIcon');
  const toastText = $('toastText');
  const xpBar = $('xpBar');
  const xpLevel = $('xpLevel');
  const xpFill = $('xpFill');
  const xpText = $('xpText');
  const upgradeOverlay = $('upgradeOverlay');
  const upgradeCards = $('upgradeCards');
  const upgradeLevelNote = $('upgradeLevelNote');
  const resultOverlay = $('resultOverlay');
  const resultCard = $('resultCard');
  const resultEmblem = $('resultEmblem');
  const resultKicker = $('resultKicker');
  const resultTitle = $('resultTitle');
  const resultSubtitle = $('resultSubtitle');
  const resultTime = $('resultTime');
  const resultKills = $('resultKills');
  const resultLevel = $('resultLevel');
  const keyCaps = Array.from(document.querySelectorAll('kbd[data-key]'));

  // ---------- Constants ----------
  const TILE = { w: 2800, h: 1900, cols: 3, rows: 3 };
  const MAP_SCALE = TILE.cols;
  const WORLD = { w: TILE.w * TILE.cols, h: TILE.h * TILE.rows, margin: 30 };
  const tileOffsets = [];
  for (let row = 0; row < TILE.rows; row++) {
    for (let col = 0; col < TILE.cols; col++) {
      tileOffsets.push({ x: col * TILE.w, y: row * TILE.h, col, row, index: row * TILE.cols + col });
    }
  }
  const PLAYER_RADIUS = 22;
  const DEFAULT_SPRITE_BOUNDS = Object.freeze({ x0: 0, y0: 0, x1: 1, y1: 1 });
  const ORBIT_RADIUS = 112;
  const ORBIT_HIT_RADIUS = 18;
  const BASE_MAX_HP = 100;
  const BASE_SPEED = 238;
  const SPRINT_SPEED = 368;
  const ACCELERATION = 1850;
  const FRICTION = 2250;
  const CELL = 64;
  const START = { x: TILE.w + 1430, y: TILE.h + 930 };
  const GOAL = { x: START.x, y: TILE.h + 1738, radius: 76 };
  const TAU = Math.PI * 2;

  // Four protagonists share base stats, while each owns one exclusive active skill.
  const SKILL_OWNER_ID = 'original';
  const EX_SKILL_OWNER_ID = 'glasses';
  const EARTH_SKILL_OWNER_ID = 'jacket';
  const VOID_SKILL_OWNER_ID = 'bangs';
  const CHARACTERS = [
    { id: 'original', name: '猫耳主角', badge: '初代', imageSrc: 'assets/protagonist.webp', realImageSrc: 'assets/real/protagonist.webp', note: '红白外套 · 初代猫耳主角', accent: '#b33f50', exclusiveSkill: '颗秒' },
    { id: 'glasses', name: '眼镜学长', badge: '新', imageSrc: 'assets/character-glasses.webp', realImageSrc: 'assets/real/character-glasses.webp', note: '圆框眼镜 · 薄荷绿背包', accent: '#6ea99d', exclusiveSkill: '前女友' },
    { id: 'jacket', name: '红白学弟', badge: '新', imageSrc: 'assets/character-jacket.webp', realImageSrc: 'assets/real/character-jacket.webp', note: '红白外套 · 侧身微笑', accent: '#b54859', exclusiveSkill: '老吴撼地掌' },
    { id: 'bangs', name: '刘海同学', badge: '新', imageSrc: 'assets/character-bangs.webp', realImageSrc: 'assets/real/character-bangs.webp', note: '红白外套 · 黑色刘海', accent: '#cf6874', exclusiveSkill: '虚式：呲' }
  ];
  CHARACTERS.forEach((character) => {
    character.image = new Image();
    character.image.src = character.imageSrc;
    character.realImage = new Image();
    character.realImage.src = character.realImageSrc;
    setupImageBounds(character.image);
    setupImageBounds(character.realImage);
  });
  const VOID_IMAGES = {
    snap: new Image(),
    bolt: new Image(),
    guitar: new Image()
  };
  VOID_IMAGES.snap.src = 'assets/void-snap.webp';
  VOID_IMAGES.bolt.src = 'assets/void-bolt.webp';
  VOID_IMAGES.guitar.src = 'assets/void-guitar.webp';
  const exGirlfriendImg = new Image();
  exGirlfriendImg.src = 'assets/character-ex-girlfriend.png';

  let characterButtons = [];
  let selectedCharacter = CHARACTERS[0];
  let realModeEnabled = false;
  let heroImg = selectedCharacter.image;
  const getCharacterImage = (character) => realModeEnabled ? character.realImage : character.image;
  const getCharacterImageSrc = (character) => realModeEnabled ? character.realImageSrc : character.imageSrc;

  function setRealMode(enabled) {
    realModeEnabled = !!enabled;
    document.body.classList.toggle('real-photo-mode', realModeEnabled);
    exGirlfriendImg.src = realModeEnabled ? 'assets/real/character-ex-girlfriend.png' : 'assets/character-ex-girlfriend.png';
    VOID_IMAGES.snap.src = realModeEnabled ? 'assets/real/void-snap.webp' : 'assets/void-snap.webp';
    heroImg = getCharacterImage(selectedCharacter);
    if (heroPhoto) heroPhoto.src = getCharacterImageSrc(selectedCharacter);
    if (playerAvatar) playerAvatar.src = getCharacterImageSrc(selectedCharacter);
    characterButtons.forEach((button, index) => {
      const character = CHARACTERS[index];
      const image = button.querySelector('.character-choice-avatar img');
      if (character && image) image.src = getCharacterImageSrc(character);
    });
  }
  window.addEventListener('bfsu:real-mode-changed', (event) => setRealMode(!!event.detail?.enabled));

  function computeImageAlphaBounds(img) {
    try {
      const sample = 128;
      const sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = sample;
      sampleCanvas.height = sample;
      const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
      if (!sampleCtx) return null;
      sampleCtx.clearRect(0, 0, sample, sample);
      sampleCtx.drawImage(img, 0, 0, sample, sample);
      const data = sampleCtx.getImageData(0, 0, sample, sample).data;
      let minX = sample, minY = sample, maxX = -1, maxY = -1;
      for (let y = 0; y < sample; y++) {
        for (let x = 0; x < sample; x++) {
          if (data[(y * sample + x) * 4 + 3] < 24) continue;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
      if (maxX < minX || maxY < minY) return null;
      return { x0: minX / sample, y0: minY / sample, x1: (maxX + 1) / sample, y1: (maxY + 1) / sample };
    } catch (error) {
      return null;
    }
  }

  function setupImageBounds(img) {
    img.alphaBounds = DEFAULT_SPRITE_BOUNDS;
    const update = () => {
      const bounds = computeImageAlphaBounds(img);
      if (bounds) img.alphaBounds = bounds;
    };
    if (typeof img.addEventListener === 'function') img.addEventListener('load', update, { once: true });
    if (img.complete && img.naturalWidth > 0) update();
  }

  const characterCanUseSkill = (character = selectedCharacter) => !!character.exclusiveSkill;

  // ---------- World data (one tile, repeated 3 × 3 across the enlarged map) ----------
  const buildings = [
    { x: 380, y: 300, w: 560, h: 270, name: '图书馆', en: 'LIBRARY', roof: '#8d3447', accent: '#b65a61', doorX: 660, seed: 11 },
    { x: 1120, y: 230, w: 560, h: 260, name: '第一教学楼', en: 'TEACHING HALL', roof: '#93394a', accent: '#bd625e', doorX: 1400, seed: 23 },
    { x: 1900, y: 270, w: 510, h: 280, name: '艺术楼', en: 'ARTS BUILDING', roof: '#7c3449', accent: '#aa5266', doorX: 2155, seed: 37 },
    { x: 170, y: 1390, w: 460, h: 270, name: '学生公寓', en: 'DORMITORY', roof: '#8e3944', accent: '#c46d62', doorX: 400, seed: 41 },
    { x: 700, y: 1460, w: 520, h: 250, name: '食堂', en: 'CANTEEN', roof: '#973b46', accent: '#cf795f', doorX: 960, seed: 53 }
  ];

  const grassPatches = [
    { x: 110, y: 675, w: 680, h: 610, r: 56, seed: 2, hue: 0 },
    { x: 1600, y: 80, w: 1100, h: 585, r: 62, seed: 7, hue: 1 },
    { x: 1615, y: 1100, w: 1080, h: 690, r: 62, seed: 12, hue: 0 },
    { x: 90, y: 1090, w: 790, h: 450, r: 54, seed: 19, hue: 1 },
    { x: 980, y: 1020, w: 230, h: 600, r: 42, seed: 29, hue: 0 }
  ];

  const paths = [
    { x: 1315, y: 0, w: 250, h: 1900, dir: 'v' },
    { x: 0, y: 790, w: 2800, h: 160, dir: 'h' },
    { x: 595, y: 558, w: 130, h: 240, dir: 'v' },
    { x: 1335, y: 478, w: 130, h: 320, dir: 'v' },
    { x: 2090, y: 538, w: 130, h: 260, dir: 'v' },
    { x: 335, y: 948, w: 130, h: 724, dir: 'v' },
    { x: 895, y: 948, w: 130, h: 770, dir: 'v' }
  ];

  const pond = { x: 1880, y: 1270, w: 520, h: 300, r: 135 };
  const plaza = { x: 1430, y: 915, radius: 326 };

  const tileTrees = [
    [115, 132, 1.08, 0], [252, 96, .94, 1], [392, 150, 1.00, 0], [1036, 116, 1.00, 1],
    [1734, 122, 1.06, 0], [1830, 172, .90, 1], [2492, 124, 1.08, 1], [2642, 242, 1.00, 0],
    [175, 710, 1.00, 0], [330, 704, 1.04, 1], [500, 700, .95, 0], [668, 706, .91, 1],
    [155, 1030, 1.05, 0], [306, 1005, .93, 1], [448, 1010, .94, 0], [706, 1028, 1.04, 1],
    [180, 1215, 1.05, 1], [350, 1220, .94, 0], [600, 1210, 1.00, 1], [745, 1222, .86, 0],
    [1668, 176, 1.05, 0], [1708, 438, 1.00, 1], [1656, 640, .92, 0], [2524, 398, 1.05, 1],
    [2632, 570, 1.00, 0], [1700, 1172, 1.02, 0], [2478, 1162, 1.08, 1], [2632, 1280, 1.00, 0],
    [1692, 1466, .98, 1], [1760, 1642, 1.05, 0], [1910, 1668, 1.00, 1], [2118, 1652, 1.05, 0],
    [2310, 1664, .98, 1], [2500, 1648, 1.06, 0], [2636, 1528, 1.00, 1], [1814, 1820, 1.00, 0],
    [1084, 1790, 1.00, 1], [1046, 1864, .88, 0], [852, 1182, 1.00, 1], [860, 1270, 1.00, 0],
    [120, 1562, 1.05, 1], [160, 1776, 1.00, 0], [808, 1814, 1.05, 1], [1110, 1048, .96, 1],
    [1768, 1056, .98, 0]
  ].map(([x, y, scale, variant], id) => ({ x, y, scale, variant, id }));

  const tileLamps = [
    [1430 + Math.cos(0) * 292, 915 + Math.sin(0) * 292],
    [1430 + Math.cos(TAU * 45 / 360) * 292, 915 + Math.sin(TAU * 45 / 360) * 292],
    [1430 + Math.cos(TAU * 135 / 360) * 292, 915 + Math.sin(TAU * 135 / 360) * 292],
    [1430 + Math.cos(Math.PI) * 292, 915 + Math.sin(Math.PI) * 292],
    [1430 + Math.cos(TAU * 225 / 360) * 292, 915 + Math.sin(TAU * 225 / 360) * 292],
    [1430 + Math.cos(TAU * 270 / 360) * 292, 915 + Math.sin(TAU * 270 / 360) * 292],
    [1430 + Math.cos(TAU * 315 / 360) * 292, 915 + Math.sin(TAU * 315 / 360) * 292],
    [1272, 626], [1608, 632], [1272, 1152], [1608, 1146], [1738, 1658], [985, 936], [1806, 944]
  ].map(([x, y], id) => ({ x, y, id }));

  const tileBenches = [
    { x: 260, y: 1082, w: 92, h: 28, id: 0 },
    { x: 556, y: 986, w: 92, h: 28, id: 1 },
    { x: 1660, y: 1098, w: 92, h: 28, id: 2 },
    { x: 1988, y: 1690, w: 84, h: 26, id: 3 },
    { x: 930, y: 712, w: 92, h: 28, id: 4 }
  ];

  const baseGatePillars = [
    { x: 1206, y: 1740, w: 88, h: 142 },
    { x: 1566, y: 1740, w: 88, h: 142 }
  ];

  function repeatAcrossMap(items) {
    const result = [];
    tileOffsets.forEach((tile) => {
      items.forEach((item) => {
        const copy = { ...item, x: item.x + tile.x, y: item.y + tile.y };
        if (copy.id !== undefined) copy.id = copy.id + tile.index * 1000;
        result.push(copy);
      });
    });
    return result;
  }

  const trees = repeatAcrossMap(tileTrees);
  const lamps = repeatAcrossMap(tileLamps);
  const benches = repeatAcrossMap(tileBenches);
  const gates = tileOffsets.map((tile) => ({ x: tile.x, y: tile.y, index: tile.index }));

  // Requested: remove all scene collision volumes. Only the outer world border remains.
  const colliders = [];
  // ---------- Run state ----------
  const RUN_DURATION = 180;
  const MAX_ENEMIES = 160;
  const BOSS_SPAWN_TIME = 120;
  const WAVE_INTERVAL = 25;
  const SKILL_DURATION = 5;
  const SKILL_COOLDOWN = 7;
  const BASE_CRIT_CHANCE = .12;
  const CRIT_MULTIPLIER = 2;

  const state = {
    mode: 'normal',
    started: false,
    paused: false,
    levelUpOpen: false,
    resultOpen: false,
    victory: false,
    soundOn: true,
    time: 0,
    runTime: 0,
    lastFrame: 0,
    firstMoveShown: false,
    hudAccumulator: 0,
    mapAccumulator: 0,
    viewW: window.innerWidth,
    viewH: window.innerHeight,
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    zoom: 1,
    spawnAccumulator: 0,
    waveIndex: 1,
    nextWaveAt: WAVE_INTERVAL,
    bossSpawned: false,
    bossCount: 0,
    nextBossAt: BOSS_SPAWN_TIME,
    pendingLevelUps: 0,
    lastPickupSound: 0,
    lastHitSound: 0,
    lastCritSound: 0,
    magnetTime: 0,
    guaranteedMagnetDropped: false,
    damageFlash: 0
  };

  const player = {
    x: START.x,
    y: START.y,
    vx: 0,
    vy: 0,
    r: PLAYER_RADIUS,
    facing: 1,
    walkPhase: 0,
    stepIndex: 0,
    speed: 0,
    moving: false,
    sprinting: false,
    status: 'idle',
    collideCooldown: 0,
    hp: BASE_MAX_HP,
    invuln: 0,
    hurtFlash: 0
  };

  const stats = {
    level: 1,
    xp: 0,
    xpNext: 12,
    kills: 0,
    projectiles: 1,
    damage: 14,
    attackInterval: .72,
    attackTimer: .32,
    pierce: 0,
    projSize: 1,
    orbitLevel: 0,
    orbitCount: 0,
    orbitDamage: 0,
    orbitAngle: 0,
    moveSpeed: BASE_SPEED,
    pickupRadius: 108,
    maxHp: BASE_MAX_HP,
    critChance: BASE_CRIT_CHANCE,
    critMultiplier: CRIT_MULTIPLIER,
    cooldownMultiplier: 1,
    xpGain: 1,
    luck: 0,
    regen: 0,
    skillDamageBonus: 0,
    damageReduction: 0,
    healMultiplier: 1,
    upgradeCounts: {}
  };

  const skill = {
    active: false,
    activeRemaining: 0,
    cooldownRemaining: 0,
    duration: SKILL_DURATION,
    cooldown: SKILL_COOLDOWN
  };

  const earthSkill = {
    cooldownRemaining: 0,
    cooldown: 15,
    radius: 300,
    damage: 260
  };

  const voidSkill = {
    cooldownRemaining: 0,
    cooldown: 18,
    radius: 180,
    healPerPulse: 5,
    pulseInterval: .34,
    guitarRemaining: 0,
    guitarPulseTimer: 0
  };

  const exSkill = {
    active: false,
    activeRemaining: 0,
    cooldownRemaining: 0,
    duration: 5,
    cooldown: 15,
    attackSpeedBonus: .20,
    critBonus: .10,
    regenPerSecond: 5,
    summon: {
      x: 0,
      y: 0,
      r: 20,
      hp: BASE_MAX_HP,
      maxHp: BASE_MAX_HP,
      facing: 1,
      moving: false,
      walkPhase: 0,
      attackTimer: 0,
      orbitAngle: 0
    }
  };

  const input = {
    keys: new Set(),
    joy: { x: 0, y: 0, active: false, pointerId: null },
    touchSprint: false,
    sprintBtnPointer: null
  };

  const autoMove = {
    active: false,
    target: null,
    path: [],
    index: 0,
    stuckTime: 0
  };

  const camera = { x: START.x, y: START.y, shake: 0 };

  let enemies = [];
  let projectiles = [];
  let xpGems = [];
  let pickups = [];
  let sparks = [];
  let floaters = [];
  let shockwaves = [];
  let voidEffects = [];
  let activeBoss = null;
  let nextEnemyId = 1;
  let currentUpgradeChoices = [];
  let toastTimer = 0;
  let waveTimer = 0;
  let levelFlashTimer = 0;
  let skillFlashTimer = 0;
  let introHideTimer = 0;
  let startBannerTimer = 0;
  let upgradeReturnTimer = 0;
  let baseMap = null;
  let navOpen = null;
  let navCols = 0;
  let navRows = 0;

  const dust = [];
  const confetti = [];
  const leaves = [];

  // Enemy templates. Colours are deliberately warm and readable against the campus.
  const ENEMY_TYPES = {
    ghost: {
      radius: 23, hp: 25, hpScale: .23, speed: 64, speedScale: .11, damage: 8, xp: 3,
      body: ['#5fb19d', '#347c78'], face: '#153d41', accent: '#a6e2ca'
    },
    runner: {
      radius: 18, hp: 18, hpScale: .16, speed: 108, speedScale: .12, damage: 7, xp: 4,
      body: ['#e37a75', '#a53e51'], face: '#4d1f31', accent: '#ffd0ad'
    },
    brute: {
      radius: 33, hp: 92, hpScale: .85, speed: 45, speedScale: .055, damage: 14, xp: 11,
      body: ['#9b7bc0', '#5a3d7b'], face: '#2d254d', accent: '#e3ceff'
    },
    boss: {
      radius: 60, hp: 1150, hpScale: 0, speed: 54, speedScale: 0, damage: 24, xp: 150,
      body: ['#7d5db3', '#3e2d62'], face: '#21142f', accent: '#ffd98c'
    }
  };

  // ---------- Math & helpers ----------
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const wrap = (v, size) => ((v % size) + size) % size;
  const wrapDelta = (delta, size) => {
    const wrapped = wrap(delta, size);
    return wrapped > size / 2 ? wrapped - size : wrapped;
  };
  const wrapNear = (value, center, size) => value + Math.round((center - value) / size) * size;
  const lerp = (a, b, t) => a + (b - a) * t;
  const distance = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const fract = (v) => v - Math.floor(v);

  function approach(current, target, maxDelta) {
    if (current < target) return Math.min(current + maxDelta, target);
    if (current > target) return Math.max(current - maxDelta, target);
    return target;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function random() {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rr(c, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + radius, y);
    c.arcTo(x + w, y, x + w, y + h, radius);
    c.arcTo(x + w, y + h, x, y + h, radius);
    c.arcTo(x, y + h, x, y, radius);
    c.arcTo(x, y, x + w, y, radius);
    c.closePath();
  }

  function circleRectOverlap(cx, cy, radius, rect) {
    const nx = clamp(cx, rect.x, rect.x + rect.w);
    const ny = clamp(cy, rect.y, rect.y + rect.h);
    const dx = cx - nx;
    const dy = cy - ny;
    return dx * dx + dy * dy < radius * radius;
  }

  function sceneCollidesAt(x, y, radius) {
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.type === 'rect') {
        if (circleRectOverlap(x, y, radius, c)) return true;
      } else {
        const dx = x - c.x;
        const dy = y - c.y;
        const rr2 = radius + c.r;
        if (dx * dx + dy * dy < rr2 * rr2) return true;
      }
    }
    return false;
  }

  function collidesAt(x, y, radius) {
    if (x - radius < WORLD.margin || x + radius > WORLD.w - WORLD.margin || y - radius < WORLD.margin || y + radius > WORLD.h - WORLD.margin) return true;
    for (let i = 0; i < colliders.length; i++) {
      const c = colliders[i];
      if (c.type === 'rect') {
        if (circleRectOverlap(x, y, radius, c)) return true;
      } else {
        const dx = x - c.x;
        const dy = y - c.y;
        const rr2 = radius + c.r;
        if (dx * dx + dy * dy < rr2 * rr2) return true;
      }
    }
    return false;
  }

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    state.viewW = Math.max(1, rect.width);
    state.viewH = Math.max(1, rect.height);
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(state.viewW * state.dpr);
    canvas.height = Math.round(state.viewH * state.dpr);
    const idealZoom = Math.min(state.viewW / 1120, state.viewH / 700);
    state.zoom = state.started ? clamp(idealZoom, .72, 1.34) : clamp(idealZoom, .68, 1.16);
  }

  // ---------- Static campus map ----------
  function drawGrass(b, patch) {
    const rand = mulberry32(patch.seed);
    const gradient = b.createLinearGradient(patch.x, patch.y, patch.x + patch.w, patch.y + patch.h);
    if (patch.hue === 0) {
      gradient.addColorStop(0, '#86aa74');
      gradient.addColorStop(.55, '#77a16d');
      gradient.addColorStop(1, '#6d9868');
    } else {
      gradient.addColorStop(0, '#8caf78');
      gradient.addColorStop(.55, '#7fa670');
      gradient.addColorStop(1, '#709b6a');
    }

    b.save();
    b.shadowColor = 'rgba(45, 61, 37, .22)';
    b.shadowBlur = 16;
    b.shadowOffsetY = 8;
    rr(b, patch.x, patch.y, patch.w, patch.h, patch.r);
    b.fillStyle = gradient;
    b.fill();
    b.restore();

    b.save();
    rr(b, patch.x, patch.y, patch.w, patch.h, patch.r);
    b.clip();

    // Sunlit and shaded organic bands.
    b.globalAlpha = .12;
    b.fillStyle = '#d7dd9a';
    b.beginPath();
    b.ellipse(patch.x + patch.w * .28, patch.y + patch.h * .25, patch.w * .32, patch.h * .22, -.2, 0, TAU);
    b.fill();
    b.fillStyle = '#365f4d';
    b.beginPath();
    b.ellipse(patch.x + patch.w * .8, patch.y + patch.h * .82, patch.w * .34, patch.h * .24, -.35, 0, TAU);
    b.fill();
    b.globalAlpha = 1;

    const bladeCount = Math.round((patch.w * patch.h) / 6200);
    for (let i = 0; i < bladeCount; i++) {
      const x = patch.x + rand() * patch.w;
      const y = patch.y + rand() * patch.h;
      const len = 3 + rand() * 5;
      const light = rand() > .5;
      b.strokeStyle = light ? 'rgba(232, 238, 184, .22)' : 'rgba(43, 86, 57, .2)';
      b.lineWidth = 1.1;
      b.beginPath();
      b.moveTo(x, y);
      b.lineTo(x + (rand() - .5) * 4, y - len);
      b.stroke();
      if (i % 6 === 0) {
        b.fillStyle = rand() > .72 ? 'rgba(255, 226, 137, .58)' : 'rgba(247, 232, 196, .35)';
        b.beginPath();
        b.arc(x + 3, y - 2, .8 + rand() * 1.2, 0, TAU);
        b.fill();
      }
    }
    b.restore();

    b.save();
    rr(b, patch.x, patch.y, patch.w, patch.h, patch.r);
    b.strokeStyle = 'rgba(47, 77, 50, .42)';
    b.lineWidth = 7;
    b.stroke();
    rr(b, patch.x + 5, patch.y + 5, patch.w - 10, patch.h - 10, patch.r - 4);
    b.strokeStyle = 'rgba(230, 235, 191, .12)';
    b.lineWidth = 2;
    b.stroke();
    b.restore();
  }

  function drawPath(b, p) {
    b.save();
    b.shadowColor = 'rgba(69, 55, 36, .22)';
    b.shadowBlur = 12;
    b.shadowOffsetY = 6;
    b.fillStyle = '#e9dfc4';
    b.fillRect(p.x, p.y, p.w, p.h);
    b.restore();

    b.save();
    b.beginPath();
    b.rect(p.x, p.y, p.w, p.h);
    b.clip();
    b.fillStyle = '#e8ddc3';
    b.fillRect(p.x, p.y, p.w, p.h);
    b.strokeStyle = 'rgba(119, 103, 75, .12)';
    b.lineWidth = 1.2;
    const step = 74;
    for (let x = p.x - (p.y % step); x < p.x + p.w + step; x += step) {
      b.beginPath();
      b.moveTo(x, p.y);
      b.lineTo(x, p.y + p.h);
      b.stroke();
    }
    for (let y = p.y + 38; y < p.y + p.h; y += step) {
      b.beginPath();
      b.moveTo(p.x, y);
      b.lineTo(p.x + p.w, y);
      b.stroke();
    }
    b.fillStyle = 'rgba(255, 250, 231, .16)';
    if (p.dir === 'v') b.fillRect(p.x + 18, p.y, 12, p.h);
    else b.fillRect(p.x, p.y + 16, p.w, 12);
    b.restore();

    b.strokeStyle = 'rgba(112, 92, 61, .2)';
    b.lineWidth = 3;
    b.strokeRect(p.x + 1.5, p.y + 1.5, p.w - 3, p.h - 3);
  }

  function drawPlaza(b) {
    const { x, y, radius } = plaza;
    b.save();
    b.shadowColor = 'rgba(63, 50, 30, .25)';
    b.shadowBlur = 24;
    b.shadowOffsetY = 12;
    b.fillStyle = '#ece2c9';
    b.beginPath();
    b.arc(x, y, radius, 0, TAU);
    b.fill();
    b.restore();

    b.save();
    b.beginPath();
    b.arc(x, y, radius, 0, TAU);
    b.clip();
    const g = b.createRadialGradient(x - 80, y - 90, 30, x, y, radius);
    g.addColorStop(0, '#f5edda');
    g.addColorStop(.72, '#e9dec5');
    g.addColorStop(1, '#ded1b5');
    b.fillStyle = g;
    b.fillRect(x - radius, y - radius, radius * 2, radius * 2);

    b.strokeStyle = 'rgba(111, 91, 61, .16)';
    b.lineWidth = 2;
    for (let r = 64; r < radius; r += 66) {
      b.beginPath();
      b.arc(x, y, r, 0, TAU);
      b.stroke();
    }
    b.save();
    b.translate(x, y);
    for (let i = 0; i < 16; i++) {
      b.rotate(TAU / 16);
      b.strokeStyle = i % 2 ? 'rgba(117, 91, 62, .13)' : 'rgba(255, 251, 235, .2)';
      b.lineWidth = 1.5;
      b.beginPath();
      b.moveTo(52, 0);
      b.lineTo(radius, 0);
      b.stroke();
    }
    b.restore();

    // Central compass / mosaic.
    b.fillStyle = 'rgba(135, 47, 67, .14)';
    b.beginPath();
    b.arc(x, y, 58, 0, TAU);
    b.fill();
    b.strokeStyle = 'rgba(112, 45, 60, .38)';
    b.lineWidth = 3;
    b.beginPath();
    b.arc(x, y, 54, 0, TAU);
    b.stroke();
    b.save();
    b.translate(x, y);
    b.rotate(Math.PI / 4);
    b.fillStyle = 'rgba(112, 45, 60, .32)';
    for (let i = 0; i < 4; i++) {
      b.rotate(Math.PI / 2);
      b.beginPath();
      b.moveTo(0, -49);
      b.lineTo(9, -9);
      b.lineTo(0, 0);
      b.closePath();
      b.fill();
    }
    b.restore();
    b.restore();

    b.strokeStyle = 'rgba(100, 80, 52, .36)';
    b.lineWidth = 7;
    b.beginPath();
    b.arc(x, y, radius, 0, TAU);
    b.stroke();
    b.strokeStyle = 'rgba(255, 249, 231, .32)';
    b.lineWidth = 2;
    b.beginPath();
    b.arc(x, y, radius - 5, 0, TAU);
    b.stroke();
  }

  function drawPondBase(b) {
    const ringPad = 46;
    b.save();
    b.shadowColor = 'rgba(54, 46, 32, .25)';
    b.shadowBlur = 18;
    b.shadowOffsetY = 9;
    rr(b, pond.x - ringPad, pond.y - ringPad, pond.w + ringPad * 2, pond.h + ringPad * 2, pond.r + ringPad);
    b.strokeStyle = '#e7dcc2';
    b.lineWidth = 54;
    b.stroke();
    b.restore();

    b.save();
    rr(b, pond.x - ringPad, pond.y - ringPad, pond.w + ringPad * 2, pond.h + ringPad * 2, pond.r + ringPad);
    b.strokeStyle = 'rgba(112, 92, 61, .22)';
    b.lineWidth = 3;
    b.stroke();
    b.restore();

    b.save();
    b.shadowColor = 'rgba(26, 59, 56, .28)';
    b.shadowBlur = 18;
    b.shadowOffsetY = 8;
    rr(b, pond.x, pond.y, pond.w, pond.h, pond.r);
    const water = b.createLinearGradient(pond.x, pond.y, pond.x + pond.w, pond.y + pond.h);
    water.addColorStop(0, '#79b9ae');
    water.addColorStop(.46, '#55979a');
    water.addColorStop(1, '#3f7f89');
    b.fillStyle = water;
    b.fill();
    b.restore();

    b.save();
    rr(b, pond.x, pond.y, pond.w, pond.h, pond.r);
    b.clip();
    b.fillStyle = 'rgba(225, 247, 229, .12)';
    b.beginPath();
    b.ellipse(pond.x + 150, pond.y + 82, 180, 46, -.08, 0, TAU);
    b.fill();
    b.fillStyle = 'rgba(22, 82, 86, .12)';
    b.beginPath();
    b.ellipse(pond.x + 390, pond.y + 250, 220, 58, -.12, 0, TAU);
    b.fill();

    // Lily pads and blossoms.
    const pads = [[1984, 1340, 23], [2040, 1380, 15], [2330, 1432, 21], [2260, 1482, 13], [2108, 1500, 17], [2226, 1348, 11]];
    pads.forEach(([x, y, r], i) => {
      b.fillStyle = i % 2 ? '#547f53' : '#628d59';
      b.beginPath();
      b.arc(x, y, r, .35, TAU - .25);
      b.lineTo(x, y);
      b.closePath();
      b.fill();
      b.strokeStyle = 'rgba(30, 75, 49, .32)';
      b.lineWidth = 1.5;
      b.stroke();
      if (i === 0 || i === 3) {
        b.fillStyle = '#f6c7bd';
        for (let k = 0; k < 5; k++) {
          const a = k * TAU / 5;
          b.beginPath();
          b.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4, 2.4, a, 0, TAU);
          b.fill();
        }
        b.fillStyle = '#f7d36e';
        b.beginPath();
        b.arc(x, y, 3, 0, TAU);
        b.fill();
      }
    });
    b.restore();

    b.save();
    rr(b, pond.x, pond.y, pond.w, pond.h, pond.r);
    b.strokeStyle = 'rgba(210, 190, 151, .95)';
    b.lineWidth = 14;
    b.stroke();
    b.strokeStyle = 'rgba(70, 113, 97, .48)';
    b.lineWidth = 3;
    b.stroke();
    b.restore();
  }

  function drawBuilding(b, building) {
    const { x, y, w, h } = building;
    const rand = mulberry32(building.seed);

    // Drop shadow.
    b.save();
    b.shadowColor = 'rgba(38, 37, 30, .3)';
    b.shadowBlur = 25;
    b.shadowOffsetX = 24;
    b.shadowOffsetY = 30;
    rr(b, x, y + 12, w, h, 10);
    b.fillStyle = '#674337';
    b.fill();
    b.restore();

    // Building side wall (visible to the south).
    const wallGradient = b.createLinearGradient(0, y + h - 34, 0, y + h + 34);
    wallGradient.addColorStop(0, '#f1e3c5');
    wallGradient.addColorStop(1, '#c9b794');
    rr(b, x + 9, y + h - 34, w - 18, 58, 8);
    b.fillStyle = wallGradient;
    b.fill();
    b.strokeStyle = 'rgba(73, 56, 43, .32)';
    b.lineWidth = 3;
    b.stroke();

    // Windows and entrance across the south wall.
    const windowCount = Math.max(3, Math.floor((w - 150) / 105));
    const windowGap = (w - 170) / windowCount;
    for (let i = 0; i < windowCount; i++) {
      const wx = x + 82 + i * windowGap;
      const ww = Math.min(47, windowGap * .52);
      const wy = y + h + 2;
      if (Math.abs(wx + ww / 2 - building.doorX) < 60) continue;
      rr(b, wx, wy, ww, 17, 3);
      b.fillStyle = '#f7cf7d';
      b.fill();
      b.strokeStyle = 'rgba(87, 57, 44, .55)';
      b.lineWidth = 2;
      b.stroke();
      b.beginPath();
      b.moveTo(wx + ww / 2, wy);
      b.lineTo(wx + ww / 2, wy + 17);
      b.moveTo(wx, wy + 8);
      b.lineTo(wx + ww, wy + 8);
      b.stroke();
    }

    // Door and small awning.
    const doorW = 52;
    const doorX = building.doorX - doorW / 2;
    const doorY = y + h + 3;
    rr(b, doorX - 8, doorY + 8, doorW + 16, 9, 4);
    b.fillStyle = '#7c2b3d';
    b.fill();
    rr(b, doorX, doorY, doorW, 30, 4);
    b.fillStyle = '#4f2730';
    b.fill();
    b.strokeStyle = '#e8c07b';
    b.lineWidth = 2.5;
    b.stroke();
    b.fillStyle = '#f6cd7d';
    b.beginPath();
    b.arc(doorX + doorW - 11, doorY + 16, 2.2, 0, TAU);
    b.fill();

    // Roof.
    b.save();
    rr(b, x, y, w, h - 6, 14);
    const roofGradient = b.createLinearGradient(x, y, x + w, y + h);
    roofGradient.addColorStop(0, building.roof);
    roofGradient.addColorStop(.55, building.accent);
    roofGradient.addColorStop(1, building.roof);
    b.fillStyle = roofGradient;
    b.fill();
    b.clip();

    // Roof tile courses.
    b.strokeStyle = 'rgba(255, 232, 205, .11)';
    b.lineWidth = 2;
    for (let ty = y + 28; ty < y + h; ty += 26) {
      b.beginPath();
      b.moveTo(x, ty);
      b.lineTo(x + w, ty);
      b.stroke();
    }
    b.strokeStyle = 'rgba(50, 22, 30, .12)';
    for (let tx = x + 34; tx < x + w; tx += 58) {
      b.beginPath();
      b.moveTo(tx, y);
      b.lineTo(tx - 16, y + h);
      b.stroke();
    }

    // Roof light planes.
    b.fillStyle = 'rgba(255, 231, 186, .1)';
    b.beginPath();
    b.moveTo(x + 22, y + 12);
    b.lineTo(x + w * .56, y + 12);
    b.lineTo(x + w * .35, y + h * .52);
    b.lineTo(x + 22, y + h * .52);
    b.closePath();
    b.fill();

    // Rooftop skylights / vents.
    const unitCount = Math.max(2, Math.floor(w / 205));
    for (let i = 0; i < unitCount; i++) {
      const ux = x + (i + .5) * (w / unitCount) + (rand() - .5) * 28;
      const uy = y + 46 + rand() * 38;
      rr(b, ux - 30, uy - 13, 60, 26, 5);
      b.fillStyle = 'rgba(47, 42, 45, .22)';
      b.fill();
      b.strokeStyle = 'rgba(255, 230, 189, .22)';
      b.lineWidth = 2;
      b.stroke();
      b.fillStyle = 'rgba(255, 215, 140, .34)';
      for (let k = -1; k <= 1; k++) b.fillRect(ux + k * 17 - 5, uy - 8, 10, 16);
    }
    b.restore();

    // Roof border and ridge highlight.
    rr(b, x, y, w, h - 6, 14);
    b.strokeStyle = 'rgba(49, 23, 31, .45)';
    b.lineWidth = 6;
    b.stroke();
    rr(b, x + 4, y + 4, w - 8, h - 14, 11);
    b.strokeStyle = 'rgba(255, 231, 194, .26)';
    b.lineWidth = 2;
    b.stroke();

    // Decorative cornice blocks.
    b.fillStyle = 'rgba(255, 226, 183, .34)';
    for (let cx = x + 28; cx < x + w - 18; cx += 48) {
      b.beginPath();
      b.arc(cx, y + h - 17, 3, 0, TAU);
      b.fill();
    }

    // Building name plaque.
    const plaqueW = Math.min(176, w * .46);
    const plaqueX = x + w / 2 - plaqueW / 2;
    const plaqueY = y + h * .42;
    b.save();
    b.shadowColor = 'rgba(32, 17, 22, .28)';
    b.shadowBlur = 10;
    b.shadowOffsetY = 3;
    rr(b, plaqueX, plaqueY, plaqueW, 56, 12);
    b.fillStyle = 'rgba(255, 244, 222, .92)';
    b.fill();
    b.restore();
    b.strokeStyle = 'rgba(105, 37, 53, .28)';
    b.lineWidth = 2;
    rr(b, plaqueX, plaqueY, plaqueW, 56, 12);
    b.stroke();
    b.textAlign = 'center';
    b.textBaseline = 'middle';
    b.fillStyle = '#592c37';
    b.font = '700 23px "STKaiti", "KaiTi", "Microsoft YaHei", sans-serif';
    b.fillText(building.name, x + w / 2, plaqueY + 25);
    b.fillStyle = 'rgba(92, 58, 54, .68)';
    b.font = '800 8px "Segoe UI", sans-serif';
    b.letterSpacing = '2px';
    b.fillText(building.en, x + w / 2, plaqueY + 44);
    b.letterSpacing = '0px';
  }

  // The campus is cached once as one 2800 × 1900 tile and repeated 3 × 3 in the world.
  function buildStaticMap() {
    baseMap = document.createElement('canvas');
    baseMap.width = TILE.w;
    baseMap.height = TILE.h;
    const b = baseMap.getContext('2d');

    // Parchment-like base ground.
    const ground = b.createLinearGradient(0, 0, TILE.w, TILE.h);
    ground.addColorStop(0, '#d3c9ac');
    ground.addColorStop(.52, '#cec2a3');
    ground.addColorStop(1, '#c4b797');
    b.fillStyle = ground;
    b.fillRect(0, 0, TILE.w, TILE.h);

    // Subtle paving grid and grain.
    const rand = mulberry32(20261227);
    b.strokeStyle = 'rgba(93, 80, 58, .055)';
    b.lineWidth = 1.5;
    for (let x = 0; x < TILE.w; x += 96) {
      b.beginPath(); b.moveTo(x, 0); b.lineTo(x, TILE.h); b.stroke();
    }
    for (let y = 0; y < TILE.h; y += 96) {
      b.beginPath(); b.moveTo(0, y); b.lineTo(TILE.w, y); b.stroke();
    }
    for (let i = 0; i < 1800; i++) {
      const x = rand() * TILE.w;
      const y = rand() * TILE.h;
      b.fillStyle = rand() > .5 ? 'rgba(255, 248, 227, .08)' : 'rgba(78, 62, 41, .06)';
      b.fillRect(x, y, 1 + rand() * 3, 1 + rand() * 2);
    }

    // A faint warm wash toward the setting sun.
    const sunset = b.createRadialGradient(720, 120, 20, 720, 120, 1500);
    sunset.addColorStop(0, 'rgba(255, 191, 111, .14)');
    sunset.addColorStop(.55, 'rgba(255, 191, 111, .035)');
    sunset.addColorStop(1, 'rgba(255, 191, 111, 0)');
    b.fillStyle = sunset;
    b.fillRect(0, 0, TILE.w, TILE.h);

    grassPatches.forEach((patch) => drawGrass(b, patch));

    // Soft edge shadows under all paths.
    paths.forEach((p) => drawPath(b, p));
    drawPlaza(b);

    // South gate approach markings.
    b.save();
    b.strokeStyle = 'rgba(255, 244, 215, .3)';
    b.lineWidth = 8;
    for (let i = 0; i < 4; i++) {
      const yy = 1585 + i * 48;
      b.beginPath();
      b.moveTo(1414, yy);
      b.lineTo(1430, yy + 15);
      b.lineTo(1446, yy);
      b.stroke();
    }
    b.restore();

    drawPondBase(b);
    buildings.forEach((building) => drawBuilding(b, building));

    // Small chalk doodles to give the campus a lived-in feel.
    b.save();
    b.translate(1060, 1120);
    b.rotate(-.12);
    b.strokeStyle = 'rgba(255, 248, 228, .48)';
    b.lineWidth = 3;
    b.lineCap = 'round';
    b.beginPath();
    b.arc(0, 0, 14, .2, 5.5);
    b.lineTo(17, 18);
    b.moveTo(-13, 9);
    b.lineTo(-24, 14);
    b.moveTo(19, 5);
    b.lineTo(28, -1);
    b.stroke();
    b.restore();
  }

  // ---------- Navigation grid & A* ----------
  function buildNavGrid() {
    navCols = Math.ceil(WORLD.w / CELL);
    navRows = Math.ceil(WORLD.h / CELL);
    navOpen = new Uint8Array(navCols * navRows);
    if (colliders.length === 0) {
      navOpen.fill(1);
      return;
    }
    for (let row = 0; row < navRows; row++) {
      for (let col = 0; col < navCols; col++) {
        const x = (col + .5) * CELL;
        const y = (row + .5) * CELL;
        navOpen[row * navCols + col] = collidesAt(x, y, PLAYER_RADIUS + 7) ? 0 : 1;
      }
    }
  }

  function cellOf(x, y) {
    return {
      col: clamp(Math.floor(x / CELL), 0, navCols - 1),
      row: clamp(Math.floor(y / CELL), 0, navRows - 1)
    };
  }

  function nearestOpenCell(col, row, maxRadius = 12) {
    if (navOpen[row * navCols + col]) return { col, row };
    for (let radius = 1; radius <= maxRadius; radius++) {
      let best = null;
      let bestDist = Infinity;
      for (let oy = -radius; oy <= radius; oy++) {
        for (let ox = -radius; ox <= radius; ox++) {
          if (Math.abs(ox) !== radius && Math.abs(oy) !== radius) continue;
          const nc = col + ox;
          const nr = row + oy;
          if (nc < 0 || nr < 0 || nc >= navCols || nr >= navRows) continue;
          if (!navOpen[nr * navCols + nc]) continue;
          const d = ox * ox + oy * oy;
          if (d < bestDist) {
            bestDist = d;
            best = { col: nc, row: nr };
          }
        }
      }
      if (best) return best;
    }
    return null;
  }

  function lineWalkable(ax, ay, bx, by, radius = PLAYER_RADIUS + 5) {
    const d = distance(ax, ay, bx, by);
    const steps = Math.max(1, Math.ceil(d / 14));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      if (collidesAt(lerp(ax, bx, t), lerp(ay, by, t), radius)) return false;
    }
    return true;
  }

  function simplifyPath(points) {
    if (points.length <= 2) return points;
    const result = [points[0]];
    let anchor = 0;
    while (anchor < points.length - 1) {
      let next = anchor + 1;
      for (let j = points.length - 1; j > anchor + 1; j--) {
        if (lineWalkable(points[anchor].x, points[anchor].y, points[j].x, points[j].y)) {
          next = j;
          break;
        }
      }
      result.push(points[next]);
      anchor = next;
    }
    return result;
  }

  function findPath(startX, startY, targetX, targetY) {
    const tx = clamp(targetX, WORLD.margin, WORLD.w - WORLD.margin);
    const ty = clamp(targetY, WORLD.margin, WORLD.h - WORLD.margin);
    // No scene colliders means the optimal route is always a straight line.
    if (colliders.length === 0) {
      const dx = wrapDelta(tx - startX, WORLD.w);
      const dy = wrapDelta(ty - startY, WORLD.h);
      return [{ x: startX, y: startY }, { x: startX + dx, y: startY + dy }];
    }
    const sCell = cellOf(startX, startY);
    const tCell = cellOf(tx, ty);
    const start = nearestOpenCell(sCell.col, sCell.row);
    const goalCell = nearestOpenCell(tCell.col, tCell.row);
    if (!start || !goalCell) return null;

    const startIdx = start.row * navCols + start.col;
    const goalIdx = goalCell.row * navCols + goalCell.col;
    const total = navCols * navRows;
    const gScore = new Float32Array(total);
    gScore.fill(Infinity);
    const fScore = new Float32Array(total);
    fScore.fill(Infinity);
    const cameFrom = new Int32Array(total);
    cameFrom.fill(-1);
    const closed = new Uint8Array(total);
    const inOpen = new Uint8Array(total);
    const open = [];

    gScore[startIdx] = 0;
    fScore[startIdx] = Math.hypot(goalCell.col - start.col, goalCell.row - start.row);
    open.push(startIdx);
    inOpen[startIdx] = 1;

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]
    ];

    while (open.length) {
      let bestPos = 0;
      let current = open[0];
      for (let i = 1; i < open.length; i++) {
        if (fScore[open[i]] < fScore[current]) {
          current = open[i];
          bestPos = i;
        }
      }
      open.splice(bestPos, 1);
      inOpen[current] = 0;
      if (current === goalIdx) break;
      closed[current] = 1;

      const cRow = Math.floor(current / navCols);
      const cCol = current - cRow * navCols;
      for (let d = 0; d < dirs.length; d++) {
        const [ox, oy, cost] = dirs[d];
        const nc = cCol + ox;
        const nr = cRow + oy;
        if (nc < 0 || nr < 0 || nc >= navCols || nr >= navRows) continue;
        const nIdx = nr * navCols + nc;
        if (!navOpen[nIdx] || closed[nIdx]) continue;
        if (ox !== 0 && oy !== 0) {
          if (!navOpen[cRow * navCols + nc] || !navOpen[nr * navCols + cCol]) continue;
        }
        const tentative = gScore[current] + cost;
        if (tentative < gScore[nIdx]) {
          cameFrom[nIdx] = current;
          gScore[nIdx] = tentative;
          fScore[nIdx] = tentative + Math.hypot(goalCell.col - nc, goalCell.row - nr);
          if (!inOpen[nIdx]) {
            open.push(nIdx);
            inOpen[nIdx] = 1;
          }
        }
      }
    }

    if (cameFrom[goalIdx] === -1 && startIdx !== goalIdx) return null;

    const cellPath = [];
    let cur = goalIdx;
    let safety = 0;
    while (cur !== -1 && safety++ < total + 5) {
      const row = Math.floor(cur / navCols);
      const col = cur - row * navCols;
      cellPath.push({ x: (col + .5) * CELL, y: (row + .5) * CELL });
      if (cur === startIdx) break;
      cur = cameFrom[cur];
    }
    cellPath.reverse();

    let points = [{ x: startX, y: startY }, ...cellPath];
    const exactTargetWalkable = !collidesAt(tx, ty, PLAYER_RADIUS + 4);
    if (exactTargetWalkable) {
      const last = points[points.length - 1];
      if (distance(last.x, last.y, tx, ty) > 6) points.push({ x: tx, y: ty });
    }
    points = simplifyPath(points);
    return points;
  }

  function setAutoTarget(worldX, worldY, silent = false) {
    if (!state.started || state.paused || state.levelUpOpen || state.resultOpen) return;
    const path = findPath(player.x, player.y, worldX, worldY);
    if (!path || path.length < 2) {
      if (!silent) showToast('这里走不通，换个空地试试', 2100, 'tip');
      return;
    }
    autoMove.active = true;
    autoMove.path = path;
    autoMove.index = 1;
    autoMove.stuckTime = 0;
    autoMove.target = { x: path[path.length - 1].x, y: path[path.length - 1].y };
    if (!silent) audioClick();
  }

  function cancelAutoMove() {
    if (!autoMove.active) return;
    autoMove.active = false;
    autoMove.path = [];
    autoMove.index = 0;
    autoMove.target = null;
    autoMove.stuckTime = 0;
  }


  // ---------- Upgrades ----------
  const UPGRADES = [
    {
      id: 'volley', name: '论文连发', icon: '✦', max: 5,
      description: () => '每次多发射 1 枚论文飞弹，弹幕更密，清怪更快。',
      apply() { stats.projectiles += 1; }
    },
    {
      id: 'damage', name: '批判性思维', icon: '✹', max: 5,
      description: () => '论文飞弹与猫爪的伤害提升 28%。',
      apply() { stats.damage *= 1.28; if (stats.orbitLevel > 0) stats.orbitDamage = 12 + stats.orbitLevel * 10; }
    },
    {
      id: 'haste', name: '手速狂飙', icon: '↯', max: 5,
      description: () => '自动攻击间隔缩短 14%，出手快得看不清。',
      apply() { stats.attackInterval = Math.max(.2, stats.attackInterval * .86); }
    },
    {
      id: 'pierce', name: '旁征博引', icon: '➤', max: 4,
      description: () => '飞弹额外穿透 1 个敌人，体积增大 12%。',
      apply() { stats.pierce += 1; stats.projSize *= 1.12; }
    },
    {
      id: 'orbit', name: '猫猫护体', icon: '◉', max: 5,
      description: (next) => next === 1 ? '解锁环绕身体的猫爪光球，碰到怪就会造成伤害。' : '多 1 颗环绕猫爪，同时提升旋转伤害。',
      apply() { stats.orbitLevel += 1; stats.orbitCount = stats.orbitLevel; stats.orbitDamage = 12 + stats.orbitLevel * 9 + (stats.orbitLevel > 1 ? (stats.orbitLevel - 1) * 2 : 0); }
    },
    {
      id: 'speed', name: '校园跑酷', icon: '»', max: 4,
      description: () => '移动速度永久提升 10%，走位更灵活。',
      apply() { stats.moveSpeed *= 1.10; }
    },
    {
      id: 'vitality', name: '保温杯', icon: '♥', max: 4,
      description: () => '最大生命提升 20，并立刻恢复 30 点生命。',
      apply() { stats.maxHp += 20; player.hp = Math.min(stats.maxHp, player.hp + 30 * stats.healMultiplier); }
    },
    {
      id: 'magnet', name: '吸星大法', icon: '◎', max: 4,
      description: () => '经验与补给的拾取范围扩大 30%。',
      apply() { stats.pickupRadius *= 1.30; }
    },
    {
      id: 'cooldown', name: '时间管理', icon: '时', max: 4,
      description: () => '所有专属技能的冷却时间缩短 12%，技能循环更快。',
      apply() { stats.cooldownMultiplier = Math.max(.4, stats.cooldownMultiplier * .88); }
    },
    {
      id: 'crit', name: '考前押题', icon: '题', max: 5,
      description: () => '所有攻击的暴击率提升 5%，暴击伤害倍率提升 10%。',
      apply() { stats.critChance = Math.min(.75, stats.critChance + .05); stats.critMultiplier += .10; }
    },
    {
      id: 'xp', name: '学霸笔记', icon: '记', max: 4,
      description: () => '获得的经验值提升 15%，升级速度更快。',
      apply() { stats.xpGain *= 1.15; }
    },
    {
      id: 'luck', name: '校园锦鲤', icon: '鲤', max: 4,
      description: () => '热咖啡与磁铁道具的掉落概率提升 25%。',
      apply() { stats.luck += .25; }
    },
    {
      id: 'regen', name: '规律作息', icon: '☾', max: 4,
      description: () => '每秒恢复 0.4 点生命，长时间生存更稳。',
      apply() { stats.regen += .4; }
    },
    {
      id: 'skillPower', name: '灵光乍现', icon: '灵', max: 5,
      description: () => '所有专属技能伤害提升 15%。任意通用技能等级提升也会继续增加专属技能伤害。',
      apply() { stats.skillDamageBonus += .15; }
    },
    {
      id: 'area', name: '气场全开', icon: '域', max: 4,
      description: () => '老吴撼地掌和虚式：呲的作用范围扩大 10%。',
      apply() { earthSkill.radius = Math.round(earthSkill.radius * 1.10); voidSkill.radius = Math.round(voidSkill.radius * 1.10); }
    },
    {
      id: 'armor', name: '厚积薄发', icon: '盾', max: 4,
      description: () => '受到的所有伤害降低 8%。',
      apply() { stats.damageReduction = Math.min(.60, stats.damageReduction + .08); }
    },
    {
      id: 'healBoost', name: '养生之道', icon: '养', max: 4,
      description: () => '热咖啡、吉他护体、前女友和生命恢复效果全部提升 15%。',
      apply() { stats.healMultiplier *= 1.15; }
    },
    {
      id: 'mid_combo', name: '学术连携', icon: '合', max: 1, synthesis: true, tier: 2, tierLabel: '中级',
      recipeLabel: '论文连发 + 批判性思维 + 手速狂飙 满级合成',
      components: [{ id: 'volley', level: 5 }, { id: 'damage', level: 5 }, { id: 'haste', level: 5 }],
      description: () => '专属技能伤害额外 +20%，论文飞弹与猫爪伤害提升 15%。',
      apply() { stats.skillDamageBonus += .20; stats.damage *= 1.15; if (stats.orbitDamage > 0) stats.orbitDamage *= 1.15; }
    },
    {
      id: 'mid_vital', name: '不屈意志', icon: '生', max: 1, synthesis: true, tier: 2, tierLabel: '中级',
      recipeLabel: '保温杯 + 厚积薄发 + 规律作息 满级合成',
      components: [{ id: 'vitality', level: 4 }, { id: 'armor', level: 4 }, { id: 'regen', level: 4 }],
      description: () => '最大生命 +60 并回满生命，减伤额外 +10%，治疗效果 +20%。',
      apply() { stats.maxHp += 60; player.hp = stats.maxHp; stats.damageReduction = Math.min(.75, stats.damageReduction + .10); stats.healMultiplier *= 1.20; }
    },
    {
      id: 'mid_resonance', name: '元素共鸣', icon: '共', max: 1, synthesis: true, tier: 2, tierLabel: '中级',
      recipeLabel: '灵光乍现 + 气场全开 + 时间管理 满级合成',
      components: [{ id: 'skillPower', level: 5 }, { id: 'area', level: 4 }, { id: 'cooldown', level: 4 }],
      description: () => '专属技能伤害额外 +25%，技能范围再扩大 10%，冷却缩短 15%。',
      apply() { stats.skillDamageBonus += .25; earthSkill.radius = Math.round(earthSkill.radius * 1.10); voidSkill.radius = Math.round(voidSkill.radius * 1.10); stats.cooldownMultiplier = Math.max(.35, stats.cooldownMultiplier * .85); }
    },
    {
      id: 'high_truth', name: '真理领域', icon: '真', max: 1, synthesis: true, tier: 3, tierLabel: '高级',
      recipeLabel: '学术连携 + 元素共鸣 合成',
      components: [{ id: 'mid_combo', level: 1 }, { id: 'mid_resonance', level: 1 }],
      description: () => '专属技能伤害 +35%，攻击速度 +15%，额外发射 1 枚论文飞弹。',
      apply() { stats.skillDamageBonus += .35; stats.attackInterval = Math.max(.15, stats.attackInterval * .85); stats.projectiles += 1; }
    },
    {
      id: 'high_bastion', name: '不息壁垒', icon: '壁', max: 1, synthesis: true, tier: 3, tierLabel: '高级',
      recipeLabel: '不屈意志 + 元素共鸣 合成',
      components: [{ id: 'mid_vital', level: 1 }, { id: 'mid_resonance', level: 1 }],
      description: () => '减伤 +12%，治疗效果 +30%，最大生命 +80 并回满生命。',
      apply() { stats.damageReduction = Math.min(.80, stats.damageReduction + .12); stats.healMultiplier *= 1.30; stats.maxHp += 80; player.hp = stats.maxHp; }
    },
    {
      id: 'high_omni', name: '全能学者', icon: '全', max: 1, synthesis: true, tier: 3, tierLabel: '高级',
      recipeLabel: '学术连携 + 不屈意志 合成',
      components: [{ id: 'mid_combo', level: 1 }, { id: 'mid_vital', level: 1 }],
      description: () => '专属技能伤害 +25%，暴击倍率 +30%，移动速度 +10%，经验获取 +20%。',
      apply() { stats.skillDamageBonus += .25; stats.critMultiplier += .30; stats.moveSpeed *= 1.10; stats.xpGain *= 1.20; }
    },
    {
      id: 'final_escape', name: '逃离 BFSU', icon: '终', max: 1, synthesis: true, tier: 4, tierLabel: '最终',
      recipeLabel: '真理领域 + 不息壁垒 + 全能学者 合成',
      components: [{ id: 'high_truth', level: 1 }, { id: 'high_bastion', level: 1 }, { id: 'high_omni', level: 1 }],
      description: () => '全属性大幅提升：专属技能伤害 +60%，攻击与冷却大幅加快，伤害提升并回满生命。',
      apply() {
        stats.skillDamageBonus += .60;
        stats.attackInterval = Math.max(.12, stats.attackInterval * .78);
        stats.cooldownMultiplier = Math.max(.30, stats.cooldownMultiplier * .75);
        stats.damage *= 1.30;
        stats.projectiles += 1;
        if (stats.orbitDamage > 0) stats.orbitDamage *= 1.30;
        stats.damageReduction = Math.min(.85, stats.damageReduction + .15);
        stats.healMultiplier *= 1.50;
        stats.maxHp += 100;
        player.hp = stats.maxHp;
      }
    }
  ];

  function upgradeLevel(id) { return stats.upgradeCounts[id] || 0; }

  function canSynthesize(upgrade) {
    if (!upgrade?.synthesis || upgradeLevel(upgrade.id) >= upgrade.max) return false;
    return (upgrade.components || []).every((part) => upgradeLevel(part.id) >= part.level);
  }

  function getAvailableUpgrades() {
    return UPGRADES.filter((upgrade) => !upgrade.synthesis && upgradeLevel(upgrade.id) < upgrade.max);
  }

  function getAvailableSynthesisUpgrades() {
    return UPGRADES
      .filter(canSynthesize)
      .sort((a, b) => (a.tier || 2) - (b.tier || 2));
  }

  function getGeneralUpgradeLevels() {
    return UPGRADES.reduce((total, upgrade) => (
      upgrade.synthesis ? total : total + upgradeLevel(upgrade.id)
    ), 0);
  }

  function getSkillDamageMultiplier() {
    return 1 + getGeneralUpgradeLevels() * .03 + stats.skillDamageBonus;
  }

  function getEarthSkillDamage() {
    return Math.round(earthSkill.damage * getSkillDamageMultiplier());
  }

  function getVoidBoltDamage() {
    return Math.round(140 * getSkillDamageMultiplier());
  }

  // ---------- Procedural audio ----------
  let audioCtx = null;

  function initAudio() {
    if (audioCtx) return;
    const AudioClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioClass) return;
    try { audioCtx = new AudioClass(); } catch (error) { audioCtx = null; }
  }

  function tone(freq, duration, type = 'sine', gain = .025, delay = 0, endFreq = null) {
    if (!state.soundOn) return;
    initAudio();
    if (!audioCtx) return;
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const now = audioCtx.currentTime + delay;
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    amp.gain.setValueAtTime(.0001, now);
    amp.gain.exponentialRampToValueAtTime(gain, now + .012);
    amp.gain.exponentialRampToValueAtTime(.0001, now + duration);
    osc.connect(amp);
    amp.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + .03);
  }

  function audioClick() { tone(520, .06, 'sine', .018, 0, 680); }
  function playStartChime() {
    tone(392, .24, 'sine', .032, 0);
    tone(523.25, .28, 'sine', .03, .11);
    tone(659.25, .42, 'sine', .032, .22);
  }
  function playShoot() { tone(660, .055, 'triangle', .009, 0, 470); }
  function playHit() {
    if (state.time - state.lastHitSound < .05) return;
    state.lastHitSound = state.time;
    tone(210 + Math.random() * 45, .042, 'square', .008, 0, 135);
  }
  function playKill(strong = false) {
    tone(strong ? 115 : 150, strong ? .16 : .085, 'sawtooth', strong ? .022 : .011, 0, strong ? 62 : 82);
  }
  function playPickup() {
    if (state.time - state.lastPickupSound < .055) return;
    state.lastPickupSound = state.time;
    tone(760 + (stats.level % 5) * 30, .055, 'sine', .012, 0, 980);
  }
  function playHurt() {
    tone(145, .18, 'sawtooth', .04, 0, 62);
    tone(90, .24, 'triangle', .03, .03, 48);
  }
  function playLevelUp() {
    [523.25, 659.25, 783.99, 1046.5].forEach((note, i) => tone(note, .38, 'sine', .03, i * .09));
    tone(261.63, .7, 'triangle', .018, .05);
  }
  function playUpgradePick() {
    tone(520, .09, 'triangle', .022, 0, 760);
    tone(780, .16, 'sine', .02, .07, 1040);
  }
  function playBossRoar() {
    tone(92, .6, 'sawtooth', .05, 0, 44);
    tone(138, .55, 'square', .025, .08, 66);
  }
  function playVictory() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((note, i) => tone(note, .5, 'sine', .035, i * .115));
    tone(261.63, 1.0, 'triangle', .02, .08);
  }
  function playDefeat() {
    [392, 329.63, 261.63, 196].forEach((note, i) => tone(note, .45, 'triangle', .032, i * .14, note * .8));
  }

  // ---------- Character selection & exclusive skill ownership ----------
  function characterSkillInfo(character) {
    if (character.id === EX_SKILL_OWNER_ID) {
      return {
        label: character.name + ' · 专属：前女友',
        note: '眼镜学长专属「前女友」：召唤前女友 5 秒。她拥有与眼镜学长同等的技能和数值，并自动攻击附近敌人；期间两人攻速 +20%、暴击率 +10%，每秒回复 5 点生命。'
      };
    }
    if (character.id === SKILL_OWNER_ID) {
      return {
        label: character.name + ' · 专属：颗秒',
        note: '猫耳主角专属「颗秒」：5 秒内自动攻击碰到的非 Boss 敌人直接死亡；Boss 不会被处决，但会强制受到暴击。'
      };
    }
    if (character.id === EARTH_SKILL_OWNER_ID) {
      return {
        label: character.name + ' · 专属：老吴撼地掌',
        note: '红白学弟专属「老吴撼地掌」：以自身为中心震击圆形范围内的全部敌人，造成大量伤害。'
      };
    }
    if (character.id === VOID_SKILL_OWNER_ID) {
      return {
        label: character.name + ' · 专属：虚式：呲',
        note: '刘海同学专属「虚式：呲」：10% 打响指消灭一半敌人；45% 向最近敌人发射贯穿物 6 秒；45% 吉他护体 3 秒，持续击退并回血。'
      };
    }
    return {
      label: character.name + ' · 暂无专属技能',
      note: character.note + ' · 暂无专属技能。'
    };
  }

  function selectCharacter(index, playSound = true) {
    const character = CHARACTERS[index] || CHARACTERS[0];
    const resolvedIndex = CHARACTERS.indexOf(character);
    const canUseSkill = characterCanUseSkill(character);
    const info = characterSkillInfo(character);
    selectedCharacter = character;
    heroImg = getCharacterImage(character);

    characterButtons.forEach((button, buttonIndex) => {
      const selected = buttonIndex === resolvedIndex;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-checked', selected ? 'true' : 'false');
    });

    characterNameLabel.textContent = info.label;
    heroPhoto.src = getCharacterImageSrc(character);
    heroPhoto.alt = character.name + '立绘';
    playerAvatar.src = getCharacterImageSrc(character);
    playerAvatar.alt = character.name + '头像';
    playerName.textContent = character.name;
    characterSkillNote.textContent = info.note;
    introOverlay.style.setProperty('--character-accent', character.accent);

    // Exclusive-skill states never carry over when the selected protagonist changes.
    skill.active = false;
    skill.activeRemaining = 0;
    skill.cooldownRemaining = 0;
    exSkill.active = false;
    exSkill.activeRemaining = 0;
    exSkill.cooldownRemaining = 0;
    exSkill.summon.attackTimer = 0;
    exSkill.summon.orbitAngle = 0;
    earthSkill.cooldownRemaining = 0;
    earthSkill.radius = 300;
    voidSkill.cooldownRemaining = 0;
    voidSkill.radius = 180;
    voidSkill.guitarRemaining = 0;
    voidSkill.guitarPulseTimer = 0;
    voidEffects = [];
    pauseSkillControl.hidden = !canUseSkill;
    updateSkillHUD(true);
    if (playSound) audioClick();
  }
  function initCharacterPicker() {
    characterChoices.innerHTML = '';
    characterButtons = [];
    CHARACTERS.forEach((character, index) => {
      const button = document.createElement('button');
      const exclusiveLabel = character.exclusiveSkill ? `专属技能${character.exclusiveSkill}` : '暂无专属技能';
      button.type = 'button';
      button.className = 'character-choice';
      button.dataset.characterId = character.id;
      button.setAttribute('role', 'radio');
      button.setAttribute('aria-checked', 'false');
      button.setAttribute('aria-label', `${character.name}，${character.badge === '初代' ? '初代主角' : '新主角'}，${exclusiveLabel}`);
      button.innerHTML = `
        <span class="character-choice-avatar"><img src="${getCharacterImageSrc(character)}" alt="${character.name}" draggable="false"></span>
        <span class="character-choice-name">${character.name}</span>
        <span class="character-choice-tag${character.badge === '初代' ? ' is-original' : ''}">${character.badge}</span>`;
      button.addEventListener('click', () => selectCharacter(index, true));
      characterButtons.push(button);
      characterChoices.appendChild(button);
    });
    selectCharacter(0, false);
  }  // ---------- Game mode selection ----------
  function isEndlessMode() {
    return state.mode === 'endless';
  }

  function getEndlessBest() {
    try {
      const value = Number(window.localStorage.getItem('bfsu_endless_best') || 0);
      return Number.isFinite(value) && value > 0 ? value : 0;
    } catch (error) {
      return 0;
    }
  }

  function saveEndlessBest(seconds) {
    try {
      const best = Math.max(getEndlessBest(), Math.floor(seconds));
      window.localStorage.setItem('bfsu_endless_best', String(best));
      return best;
    } catch (error) {
      return Math.floor(seconds);
    }
  }

  function refreshEndlessBestLabel() {
    const best = getEndlessBest();
    endlessBestLabel.textContent = best > 0 ? `最佳 ${formatElapsed(best)} · 难度递增` : '难度递增 · 生存到倒下';
  }

  function selectGameMode(mode, playSound = true) {
    const endless = mode === 'endless';
    state.mode = endless ? 'endless' : 'normal';
    modeNormal.classList.toggle('is-selected', !endless);
    modeEndless.classList.toggle('is-selected', endless);
    modeNormal.setAttribute('aria-checked', endless ? 'false' : 'true');
    modeEndless.setAttribute('aria-checked', endless ? 'true' : 'false');
    startHint.textContent = endless ? '无尽模式 · 没有终点' : '限时生存 · 坚持 03:00';
    refreshEndlessBestLabel();
    updateHUD(true);
    if (playSound) audioClick();
  }
  // ---------- Active skill: 颗秒 (auto-attack execution for 5 seconds, Boss excluded) ----------
  function playSkillActivate() {
    tone(392, .22, 'triangle', .028, 0, 523.25);
    tone(659.25, .26, 'sine', .03, .07, 783.99);
    tone(1046.5, .42, 'sine', .034, .15, 1318.5);
    tone(1318.5, .46, 'triangle', .022, .23, 1568);
  }
  function playSkillEnd() {
    tone(523.25, .18, 'sine', .02, 0, 392);
    tone(392, .24, 'sine', .018, .08, 293.66);
  }
  function playSkillReady() {
    tone(659.25, .14, 'sine', .022, 0, 880);
    tone(880, .22, 'sine', .024, .09, 1174.66);
  }
  function playCriticalHit() {
    if (state.time - state.lastCritSound < .065) return;
    state.lastCritSound = state.time;
    tone(1180, .045, 'triangle', .011, 0, 1560);
  }

  function rollCritical(forceCritical = false, bonusChance = 0) {
    return forceCritical || Math.random() < Math.min(1, stats.critChance + bonusChance);
  }

  function getExAttackSpeedBonus() {
    return exSkill.active ? exSkill.attackSpeedBonus : 0;
  }

  function getPlayerAttackInterval() {
    return stats.attackInterval / (1 + getExAttackSpeedBonus());
  }

  function getActiveCritBonus() {
    return exSkill.active ? exSkill.critBonus : 0;
  }

  function criticalDamage(base, isCritical) {
    return base * (isCritical ? stats.critMultiplier : 1);
  }

  function addFloater(x, y, amount, isCritical, textOverride = null) {
    if (floaters.length > 95) floaters.shift();
    floaters.push({
      x: x + (Math.random() - .5) * 18,
      y: y - Math.random() * 8,
      vx: (Math.random() - .5) * 28,
      vy: isCritical ? -58 : -40,
      life: isCritical ? .7 : .5,
      maxLife: isCritical ? .7 : .5,
      text: textOverride || ((isCritical ? '暴击 ' : '') + Math.max(1, Math.round(amount)) + (isCritical ? '!' : '')),
      crit: isCritical
    });
  }

  function executeEnemy(enemy) {
    if (!enemy.alive || enemy.isBoss) return false;
    spawnSparks(enemy.x, enemy.y - enemy.r * .5, '#ffe08a', 12, 55, 230, .56);
    addFloater(enemy.x, enemy.y - enemy.r * 1.15, enemy.hp, true, '即死!');
    playCriticalHit();
    killEnemy(enemy);
    return true;
  }
  const skillHudCache = { key: '', fill: -1 };

  function getCooldownDuration(baseCooldown) {
    return baseCooldown * stats.cooldownMultiplier;
  }

  function updateSkillHUD(force = false) {
    const canUse = characterCanUseSkill();
    const isExSkill = selectedCharacter.id === EX_SKILL_OWNER_ID;
    const isEarthSkill = selectedCharacter.id === EARTH_SKILL_OWNER_ID;
    const isVoidSkill = selectedCharacter.id === VOID_SKILL_OWNER_ID;
    let key;
    let label;
    let sub;
    let btnText;
    let pct;

    if (!canUse) {
      key = 'locked';
      label = '暂无';
      sub = '本角色暂无专属技能';
      btnText = '专属';
      pct = 0;
    } else if (isExSkill) {
      if (exSkill.active) {
        key = 'ex-active';
        label = 'ACTIVE ' + Math.max(0, exSkill.activeRemaining).toFixed(1) + 's';
        sub = '双人强化';
        btnText = Math.max(0, exSkill.activeRemaining).toFixed(1) + 's';
        pct = clamp(exSkill.activeRemaining / exSkill.duration, 0, 1);
      } else if (exSkill.cooldownRemaining > 0) {
        key = 'ex-cooldown';
        label = 'CD ' + Math.max(0, exSkill.cooldownRemaining).toFixed(1) + 's';
        sub = '冷却中';
        btnText = Math.ceil(exSkill.cooldownRemaining) + 's';
        pct = 1 - clamp(exSkill.cooldownRemaining / getCooldownDuration(exSkill.cooldown), 0, 1);
      } else {
        key = 'ex-ready';
        label = 'READY';
        sub = '点击或按空格';
        btnText = '前女友';
        pct = 1;
      }
    } else if (isEarthSkill) {
      if (earthSkill.cooldownRemaining > 0) {
        key = 'earth-cooldown';
        label = 'CD ' + Math.max(0, earthSkill.cooldownRemaining).toFixed(1) + 's';
        sub = '冷却中';
        btnText = Math.ceil(earthSkill.cooldownRemaining) + 's';
        pct = 1 - clamp(earthSkill.cooldownRemaining / getCooldownDuration(earthSkill.cooldown), 0, 1);
      } else {
        key = 'earth-ready';
        label = 'READY';
        sub = '点击或按空格';
        btnText = '撼地掌';
        pct = 1;
      }
    } else if (isVoidSkill) {
      if (voidSkill.cooldownRemaining > 0) {
        key = 'void-cooldown';
        label = 'CD ' + Math.max(0, voidSkill.cooldownRemaining).toFixed(1) + 's';
        sub = '冷却中';
        btnText = Math.ceil(voidSkill.cooldownRemaining) + 's';
        pct = 1 - clamp(voidSkill.cooldownRemaining / getCooldownDuration(voidSkill.cooldown), 0, 1);
      } else {
        key = 'void-ready';
        label = 'READY';
        sub = '点击或按空格';
        btnText = '虚式呲';
        pct = 1;
      }
    } else if (skill.active) {
      key = 'active';
      label = 'ACTIVE ' + Math.max(0, skill.activeRemaining).toFixed(1) + 's';
      sub = '即死 · Boss必暴';
      btnText = Math.max(0, skill.activeRemaining).toFixed(1) + 's';
      pct = clamp(skill.activeRemaining / skill.duration, 0, 1);
    } else if (skill.cooldownRemaining > 0) {
      key = 'cooldown';
      label = 'CD ' + Math.max(0, skill.cooldownRemaining).toFixed(1) + 's';
      sub = '冷却中';
      btnText = Math.ceil(skill.cooldownRemaining) + 's';
      pct = 1 - clamp(skill.cooldownRemaining / getCooldownDuration(skill.cooldown), 0, 1);
    } else {
      key = 'ready';
      label = 'READY';
      sub = '点击或按空格';
      btnText = '颗秒';
      pct = 1;
    }

    if (force || key !== skillHudCache.key) {
      skillHudCache.key = key;
      const locked = key === 'locked';
      const active = key === 'active' || key === 'ex-active';
      const cooldown = key === 'cooldown' || key === 'ex-cooldown' || key === 'earth-cooldown' || key === 'void-cooldown';
      const ready = key === 'ready' || key === 'ex-ready' || key === 'earth-ready' || key === 'void-ready';

      skillCard.disabled = locked;
      skillCard.classList.toggle('is-exclusive-locked', locked);
      skillCard.classList.toggle('is-active', active);
      skillCard.classList.toggle('is-cooldown', cooldown);
      skillCard.classList.toggle('is-ready', ready);
      skillBtn.disabled = locked;
      skillBtn.classList.toggle('is-character-locked', locked);
      skillBtn.classList.toggle('is-active', active);
      skillBtn.classList.toggle('is-cooldown', cooldown);
      skillBtn.classList.toggle('is-ready', ready);

      if (locked) {
        skillCard.setAttribute('aria-label', '当前主角暂无专属技能');
        skillName.textContent = '暂无专属';
        skillIcon.textContent = '锁';
        skillBtnIcon.textContent = '锁';
        skillKicker.textContent = '专属技能 · 未解锁';
        skillDesc.textContent = '该主角暂无专属技能';
        pauseSkillControl.hidden = true;
        pauseSkillText.textContent = '当前主角暂无专属技能';
      } else if (isExSkill) {
        skillCard.setAttribute('aria-label', '召唤前女友，快捷键空格');
        skillName.textContent = '前女友';
        skillIcon.textContent = '前';
        skillBtnIcon.textContent = '前';
        skillKicker.textContent = '主动技能 · SPACE';
        skillDesc.textContent = '5秒 · 攻速+20% · 暴击+10% · 回血5/秒';
        pauseSkillControl.hidden = false;
        pauseSkillText.textContent = '眼镜学长专属：「前女友」召唤5秒 · 双人攻速+20% · 暴击+10% · 每秒回血5';
      } else if (isEarthSkill) {
        skillCard.setAttribute('aria-label', '释放老吴撼地掌，快捷键空格');
        skillName.textContent = '老吴撼地掌';
        skillIcon.textContent = '掌';
        skillBtnIcon.textContent = '掌';
        skillKicker.textContent = '主动技能 · SPACE';
        skillDesc.textContent = `圆形范围 · ${getEarthSkillDamage()} 伤害`;
        pauseSkillControl.hidden = false;
        pauseSkillText.textContent = `红白学弟专属：「老吴撼地掌」圆形范围 ${getEarthSkillDamage()} 伤害`;
      } else if (isVoidSkill) {
        skillCard.setAttribute('aria-label', '释放虚式：呲，快捷键空格');
        skillName.textContent = '虚式：呲';
        skillIcon.textContent = '呲';
        skillBtnIcon.textContent = '呲';
        skillKicker.textContent = '主动技能 · SPACE';
        skillDesc.textContent = '随机召唤 · 10/45/45%';
        pauseSkillControl.hidden = false;
        pauseSkillText.textContent = '刘海同学专属：「虚式：呲」随机召唤 3 种道具效果';
      } else {
        skillCard.setAttribute('aria-label', '开启主动技能颗秒，快捷键空格');
        skillName.textContent = '颗秒';
        skillIcon.textContent = '秒';
        skillBtnIcon.textContent = '秒';
        skillKicker.textContent = '主动技能 · SPACE';
        skillDesc.textContent = '5 秒内小怪即死 · BOSS必暴';
        pauseSkillControl.hidden = false;
        pauseSkillText.textContent = '猫耳主角专属：「颗秒」5 秒处决 · BOSS必暴';
      }
    }

    if (force || label !== skillStateLabel.textContent) {
      skillStateLabel.textContent = label;
      skillSubLabel.textContent = sub;
      skillBtnText.textContent = btnText;
    }
    const fill = Math.round(pct * 1000) / 10;
    if (force || fill !== skillHudCache.fill) {
      skillHudCache.fill = fill;
      const width = fill.toFixed(1) + '%';
      skillFill.style.width = width;
      skillBtnFill.style.width = width;
    }
  }
  function playEarthshaker() {
    tone(92, .42, 'sine', .065, 0, 38);
    tone(148, .3, 'triangle', .042, .02, 66);
    tone(420, .12, 'square', .017, .04, 130);
    tone(760, .2, 'sine', .014, .09, 1180);
  }

  function triggerSkillFlash(title = '颗秒', text = '自动攻击处决小怪 · Boss 必暴') {
    if (skillFlashTimer) clearTimeout(skillFlashTimer);
    skillFlashTitle.textContent = title;
    skillFlashText.textContent = text;
    skillFlash.classList.remove('is-visible');
    void skillFlash.offsetWidth;
    skillFlash.classList.add('is-visible');
    skillFlashTimer = setTimeout(() => {
      skillFlash.classList.remove('is-visible');
      skillFlashTimer = 0;
    }, 1350);
  }

  function getSelectedSkillHint() {
    if (selectedCharacter.id === EX_SKILL_OWNER_ID) return 'Space 召唤「前女友」5 秒，双人攻速 +20%、暴击率 +10%、每秒回血 5！';
    if (selectedCharacter.id === SKILL_OWNER_ID) return 'Space 开启「颗秒」5 秒处决小怪，Boss 必暴！';
    if (selectedCharacter.id === EARTH_SKILL_OWNER_ID) return 'Space 释放「老吴撼地掌」震击周围敌人！';
    if (selectedCharacter.id === VOID_SKILL_OWNER_ID) return 'Space 释放「虚式：呲」，随机召唤 3 种道具效果！';
    return '当前主角暂无专属技能；';
  }

  function activateEarthshaker() {
    if (earthSkill.cooldownRemaining > 0) {
      showToast(`老吴撼地掌还在冷却，再等 ${earthSkill.cooldownRemaining.toFixed(1)} 秒。`, 1100, 'tip');
      return;
    }

    earthSkill.cooldownRemaining = getCooldownDuration(earthSkill.cooldown);
    const earthDamage = getEarthSkillDamage();
    camera.shake = Math.max(camera.shake, .86);
    const cx = player.x;
    const cy = player.y - 8;
    shockwaves.push({ x: cx, y: cy, life: .68, maxLife: .68, radius: earthSkill.radius });

    // Golden debris fills the circular impact area.
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * TAU;
      const dist = Math.sqrt(Math.random()) * earthSkill.radius * .84;
      sparks.push({
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        vx: Math.cos(angle) * (70 + Math.random() * 190),
        vy: Math.sin(angle) * (70 + Math.random() * 190) - 35,
        life: .42 + Math.random() * .3,
        maxLife: .72,
        size: 3 + Math.random() * 4.5,
        color: i % 3 === 0 ? '#fff0b0' : i % 3 === 1 ? '#ffc766' : '#d57c57'
      });
    }

    let hitCount = 0;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      const dx = wrapDelta(e.x - cx, WORLD.w);
      const dy = wrapDelta(e.y - cy, WORLD.h);
      const dist = Math.hypot(dx, dy);
      if (dist > earthSkill.radius + e.r) continue;
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      const isCritical = rollCritical();
      const damage = criticalDamage(earthDamage, isCritical);
      damageEnemy(e, damage, nx * 270, ny * 270, false, isCritical, true);
      hitCount += 1;
    }

    playEarthshaker();
    triggerSkillFlash('老吴撼地掌', `圆形范围 · ${earthDamage} 伤害`);
    showToast(
      hitCount > 0
        ? `老吴撼地掌！命中 ${hitCount} 个敌人，造成 ${earthDamage} 点范围伤害。`
        : '老吴撼地掌！圆形范围内暂时没有敌人。',
      hitCount > 0 ? 2200 : 1500,
      hitCount > 0 ? 'success' : 'tip'
    );
    updateSkillHUD(true);
  }

  function playVoidOutcome(outcome) {
    if (outcome === 'snap') {
      tone(1560, .04, 'square', .028, 0, 680);
      tone(72, .42, 'sine', .062, .035, 36);
      tone(880, .24, 'sine', .02, .08, 180);
    } else if (outcome === 'bolt') {
      tone(196, .24, 'sawtooth', .024, 0, 440);
      tone(392, .42, 'triangle', .026, .08, 940);
      tone(880, .3, 'sine', .018, .2, 1320);
    } else {
      [196, 246.94, 293.66, 392].forEach((note, i) => tone(note, .55, 'triangle', .025, i * .035));
      tone(98, .64, 'sine', .026, .03);
    }
  }

  function applyGuitarPulse() {
    voidSkill.guitarPulseTimer = voidSkill.pulseInterval;
    let pushed = 0;
    const cx = player.x;
    const cy = player.y - 8;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      const dx = wrapDelta(e.x - cx, WORLD.w);
      const dy = wrapDelta(e.y - cy, WORLD.h);
      const dist = Math.hypot(dx, dy);
      if (dist > voidSkill.radius + e.r) continue;
      const nx = dx / (dist || 1);
      const ny = dy / (dist || 1);
      const resist = e.isBoss ? .22 : 1;
      e.knockVx += nx * 620 * resist;
      e.knockVy += ny * 620 * resist;
      spawnSparks(e.x, e.y - e.r * .45, '#9be7d0', 3, 30, 110, .3);
      pushed += 1;
    }
    const missing = Math.max(0, stats.maxHp - player.hp);
    const healed = Math.min(voidSkill.healPerPulse * stats.healMultiplier, missing);
    if (healed > 0) {
      player.hp = Math.min(stats.maxHp, player.hp + healed);
      spawnSparks(player.x, player.y - 24, '#9be7d0', 6, 30, 100, .42);
    }
    voidEffects.push({
      type: 'guitarPulse',
      x: player.x,
      y: player.y - 8,
      age: 0,
      duration: .46,
      radius: voidSkill.radius
    });
    return { pushed, healed };
  }

  function activateVoidSkill() {
    if (voidSkill.cooldownRemaining > 0) {
      showToast(`虚式：呲还在冷却，再等 ${voidSkill.cooldownRemaining.toFixed(1)} 秒。`, 1100, 'tip');
      return;
    }

    voidSkill.cooldownRemaining = getCooldownDuration(voidSkill.cooldown);
    const roll = Math.random();
    let outcome = 'guitar';
    if (roll < .10) outcome = 'snap';
    else if (roll < .55) outcome = 'bolt';

    if (outcome === 'snap') {
      const alive = enemies.filter((e) => e.alive);
      const half = Math.ceil(alive.length * .5);
      for (let i = alive.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [alive[i], alive[j]] = [alive[j], alive[i]];
      }
      const targets = alive.slice(0, half);
      for (let i = 0; i < targets.length; i++) {
        const e = targets[i];
        spawnSparks(e.x, e.y - e.r * .45, '#b58cff', e.isBoss ? 24 : 9, 45, e.isBoss ? 280 : 170, .62);
        killEnemy(e);
      }
      voidEffects.push({ type: 'snap', x: player.x, y: player.y - 108, age: 0, duration: 1.25 });
      camera.shake = Math.max(camera.shake, .7);
      playVoidOutcome('snap');
      triggerSkillFlash('虚式：呲 · 打响指', half > 0 ? `随机消灭 ${half} 个敌人` : '场上没有敌人');
      showToast(
        half > 0 ? `啪！响指随机消灭了场上 ${half} 个敌人！` : '啪！可惜场上没有敌人可以消灭。',
        half > 0 ? 2600 : 1800,
        half > 0 ? 'success' : 'tip'
      );
    } else if (outcome === 'bolt') {
      // Lock onto the nearest live enemy at release time; fall back to facing if none exist.
      const target = findNearestEnemy(player.x, player.y - 18);
      let dirX = player.facing >= 0 ? 1 : -1;
      let dirY = 0;
      if (target) {
        const tdx = wrapDelta(target.x - player.x, WORLD.w);
        const tdy = wrapDelta((target.y - target.r * .35) - (player.y - 18), WORLD.h);
        const len = Math.hypot(tdx, tdy) || 1;
        dirX = tdx / len;
        dirY = tdy / len;
      }
      const angle = Math.atan2(dirY, dirX);
      voidEffects.push({
        type: 'bolt',
        x: wrap(player.x + dirX * 48, WORLD.w),
        y: wrap((player.y - 24) + dirY * 48, WORLD.h),
        dirX,
        dirY,
        angle,
        targetId: target ? target.id : null,
        age: 0,
        duration: 6,
        speed: 540,
        radius: 38,
        damage: getVoidBoltDamage(),
        hitHistory: new Map()
      });
      camera.shake = Math.max(camera.shake, .28);
      playVoidOutcome('bolt');
      triggerSkillFlash('虚式：呲 · 贯穿', `锁定最近敌人 · ${getVoidBoltDamage()} 伤害 · 持续 6 秒`);
      showToast(`虚式：呲！贯穿物已锁定最近的敌人并发射，单次造成 ${getVoidBoltDamage()} 点伤害。`, 2400, 'success');
    } else {
      voidSkill.guitarRemaining = 3;
      voidSkill.guitarPulseTimer = 0;
      applyGuitarPulse();
      camera.shake = Math.max(camera.shake, .35);
      playVoidOutcome('guitar');
      triggerSkillFlash('虚式：呲 · 吉他护体', '击退周围敌人并回血 · 持续 3 秒');
      showToast('虚式：呲！吉他护体展开，接下来 3 秒持续击退靠近的敌人并恢复生命。', 2500, 'success');
    }
    updateSkillHUD(true);
  }

  function updateVoidEffects(dt) {
    for (let i = voidEffects.length - 1; i >= 0; i--) {
      const fx = voidEffects[i];
      fx.age += dt;
      if (fx.type === 'bolt') {
        fx.x = wrap(fx.x + fx.dirX * fx.speed * dt, WORLD.w);
        fx.y = wrap(fx.y + fx.dirY * fx.speed * dt, WORLD.h);
        for (let j = 0; j < enemies.length; j++) {
          const e = enemies[j];
          if (!e.alive) continue;
          const dx = wrapDelta(e.x - fx.x, WORLD.w);
          const dy = wrapDelta((e.y - e.r * .25) - fx.y, WORLD.h);
          const hitDist = fx.radius + e.r;
          if (dx * dx + dy * dy > hitDist * hitDist) continue;
          const last = fx.hitHistory.get(e.id);
          if (last !== undefined && fx.age - last < 1.05) continue;
          fx.hitHistory.set(e.id, fx.age);
          const isCritical = rollCritical();
          damageEnemy(e, criticalDamage(fx.damage, isCritical), fx.dirX * 240, fx.dirY * 240, false, isCritical, true);
        }
      }
      if (fx.age >= fx.duration) voidEffects.splice(i, 1);
    }
  }
  function activateExGirlfriendSkill() {
    if (exSkill.active) return;
    if (exSkill.cooldownRemaining > 0) {
      showToast(`前女友还在冷却，再等 ${exSkill.cooldownRemaining.toFixed(1)} 秒。`, 1100, 'tip');
      return;
    }

    const girlfriend = exSkill.summon;
    girlfriend.x = wrap(player.x - player.facing * 66, WORLD.w);
    girlfriend.y = wrap(player.y + 8, WORLD.h);
    girlfriend.hp = stats.maxHp;
    girlfriend.maxHp = stats.maxHp;
    girlfriend.facing = player.facing;
    girlfriend.moving = false;
    girlfriend.walkPhase = 0;
    girlfriend.attackTimer = .12;
    girlfriend.orbitAngle = stats.orbitAngle;

    exSkill.active = true;
    exSkill.activeRemaining = exSkill.duration;
    exSkill.cooldownRemaining = 0;
    stats.attackTimer = Math.min(stats.attackTimer, getPlayerAttackInterval());

    camera.shake = Math.max(camera.shake, .22);
    spawnSparks(girlfriend.x, girlfriend.y - 38, '#ffd2df', 22, 45, 220, .62);
    spawnSparks(player.x, player.y - 38, '#b8f1dd', 14, 40, 185, .52);
    playSkillActivate();
    triggerSkillFlash('前女友', '5秒召唤 · 双人攻速+20% · 暴击+10% · 回血5/秒');
    showToast('前女友登场！接下来 5 秒，你们攻速 +20%、暴击率 +10%，并每秒回复 5 点生命！', 2600, 'success');
    updateSkillHUD(true);
  }

  function activateSkill() {
    if (!state.started || state.paused || state.levelUpOpen || state.resultOpen) return;
    if (!characterCanUseSkill()) {
      showToast('当前主角暂无专属技能，无法使用主动技能。', 1800, 'tip');
      return;
    }
    if (selectedCharacter.id === EX_SKILL_OWNER_ID) {
      activateExGirlfriendSkill();
      return;
    }
    if (selectedCharacter.id === EARTH_SKILL_OWNER_ID) {
      activateEarthshaker();
      return;
    }
    if (selectedCharacter.id === VOID_SKILL_OWNER_ID) {
      activateVoidSkill();
      return;
    }
    if (skill.active) return;
    if (skill.cooldownRemaining > 0) {
      showToast(`颗秒还在冷却，再等 ${skill.cooldownRemaining.toFixed(1)} 秒。`, 1100, 'tip');
      return;
    }
    skill.active = true;
    skill.activeRemaining = skill.duration;
    skill.cooldownRemaining = 0;
    camera.shake = Math.max(camera.shake, .25);
    spawnSparks(player.x, player.y - 30, '#ffe08a', 28, 55, 270, .68);
    playSkillActivate();
    triggerSkillFlash('颗秒', '自动攻击处决小怪 · Boss 必暴');
    showToast('颗秒开启！接下来 5 秒，论文飞弹和猫爪碰到普通敌人直接处决，Boss 则必定暴击！', 2500, 'success');
    updateSkillHUD(true);
  }

  function updateSkill(dt) {
    if (!characterCanUseSkill()) return;
    if (selectedCharacter.id === EX_SKILL_OWNER_ID) {
      if (exSkill.active) {
        exSkill.activeRemaining = Math.max(0, exSkill.activeRemaining - dt);
        if (exSkill.activeRemaining <= 0) {
          exSkill.activeRemaining = 0;
          exSkill.active = false;
          exSkill.cooldownRemaining = getCooldownDuration(exSkill.cooldown);
          playSkillEnd();
          showToast(`前女友离场，进入 ${Math.ceil(exSkill.cooldownRemaining)} 秒冷却。`, 1600, 'tip');
          updateSkillHUD(true);
        }
      } else if (exSkill.cooldownRemaining > 0) {
        exSkill.cooldownRemaining = Math.max(0, exSkill.cooldownRemaining - dt);
        if (exSkill.cooldownRemaining <= 0) {
          exSkill.cooldownRemaining = 0;
          playSkillReady();
          showToast('前女友已就绪！按 Space 再次召唤 5 秒。', 1900, 'success');
          updateSkillHUD(true);
        }
      }
      return;
    }
    if (selectedCharacter.id === EARTH_SKILL_OWNER_ID) {
      if (earthSkill.cooldownRemaining > 0) {
        earthSkill.cooldownRemaining = Math.max(0, earthSkill.cooldownRemaining - dt);
        if (earthSkill.cooldownRemaining <= 0) {
          earthSkill.cooldownRemaining = 0;
          playSkillReady();
          showToast('老吴撼地掌已就绪！按 Space 再次震击周围敌人。', 1900, 'success');
          updateSkillHUD(true);
        }
      }
      return;
    }
    if (selectedCharacter.id === VOID_SKILL_OWNER_ID) {
      if (voidSkill.cooldownRemaining > 0) {
        voidSkill.cooldownRemaining = Math.max(0, voidSkill.cooldownRemaining - dt);
        if (voidSkill.cooldownRemaining <= 0) {
          voidSkill.cooldownRemaining = 0;
          playSkillReady();
          showToast('虚式：呲已就绪！按 Space 再次随机召唤。', 1900, 'success');
          updateSkillHUD(true);
        }
      }
      if (voidSkill.guitarRemaining > 0) {
        voidSkill.guitarRemaining = Math.max(0, voidSkill.guitarRemaining - dt);
        voidSkill.guitarPulseTimer -= dt;
        while (voidSkill.guitarPulseTimer <= 0 && voidSkill.guitarRemaining > 0) {
          applyGuitarPulse();
        }
        if (voidSkill.guitarRemaining <= 0) {
          voidSkill.guitarRemaining = 0;
          voidSkill.guitarPulseTimer = 0;
        }
      }
      return;
    }
    if (skill.active) {
      skill.activeRemaining = Math.max(0, skill.activeRemaining - dt);
      if (skill.activeRemaining <= 0) {
        skill.active = false;
        skill.cooldownRemaining = getCooldownDuration(skill.cooldown);
        playSkillEnd();
        showToast(`颗秒结束，进入 ${Math.ceil(skill.cooldownRemaining)} 秒冷却。`, 1500, 'tip');
        updateSkillHUD(true);
      }
    } else if (skill.cooldownRemaining > 0) {
      skill.cooldownRemaining = Math.max(0, skill.cooldownRemaining - dt);
      if (skill.cooldownRemaining <= 0) {
        skill.cooldownRemaining = 0;
        playSkillReady();
        showToast('颗秒已就绪！按 Space 再次开启 5 秒处决小怪、Boss 必暴。', 1900, 'success');
        updateSkillHUD(true);
      }
    }
  }
  // ---------- Shared collision & movement helpers ----------
  function resolveCircleWorld(entity, bounce = true) {
    let collided = false;
    const radius = entity.r;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        let nx = 0;
        let ny = 0;
        let overlap = 0;
        if (c.type === 'rect') {
          const nearestX = clamp(entity.x, c.x, c.x + c.w);
          const nearestY = clamp(entity.y, c.y, c.y + c.h);
          const dx = entity.x - nearestX;
          const dy = entity.y - nearestY;
          const d2 = dx * dx + dy * dy;
          if (d2 >= radius * radius) continue;
          if (d2 > .0001) {
            const d = Math.sqrt(d2);
            nx = dx / d;
            ny = dy / d;
            overlap = radius - d;
          } else {
            const left = entity.x - c.x;
            const right = c.x + c.w - entity.x;
            const top = entity.y - c.y;
            const bottom = c.y + c.h - entity.y;
            const min = Math.min(left, right, top, bottom);
            if (min === left) { nx = -1; overlap = radius + left; }
            else if (min === right) { nx = 1; overlap = radius + right; }
            else if (min === top) { ny = -1; overlap = radius + top; }
            else { ny = 1; overlap = radius + bottom; }
          }
        } else {
          const dx = entity.x - c.x;
          const dy = entity.y - c.y;
          const minDist = radius + c.r;
          const d2 = dx * dx + dy * dy;
          if (d2 >= minDist * minDist) continue;
          const d = Math.sqrt(d2) || .001;
          nx = dx / d;
          ny = dy / d;
          overlap = minDist - d;
        }
        if (overlap > 0) {
          collided = true;
          entity.x += nx * (overlap + .05);
          entity.y += ny * (overlap + .05);
          if (bounce && entity.vx !== undefined) {
            const normalVelocity = entity.vx * nx + entity.vy * ny;
            if (normalVelocity < 0) {
              entity.vx -= normalVelocity * nx;
              entity.vy -= normalVelocity * ny;
            }
          }
        }
      }
    }
    // Toroidal world: crossing any edge wraps to the opposite edge with momentum intact.
    entity.x = wrap(entity.x, WORLD.w);
    entity.y = wrap(entity.y, WORLD.h);
    return collided;
  }

  function manualVector() {
    if (input.joy.active) {
      const mag = Math.hypot(input.joy.x, input.joy.y);
      if (mag > .12) return { x: input.joy.x, y: input.joy.y, mag: Math.min(1, mag), source: 'joy' };
    }
    let x = 0;
    let y = 0;
    if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) x -= 1;
    if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) x += 1;
    if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) y -= 1;
    if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) y += 1;
    const mag = Math.hypot(x, y);
    if (mag > 0) return { x: x / mag, y: y / mag, mag: 1, source: 'keyboard' };
    return { x: 0, y: 0, mag: 0, source: 'none' };
  }

  function formatTime(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function formatElapsed(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }

  function xpRequirement(level) {
    return Math.floor(12 + (level - 1) * 8.5 + Math.pow(level - 1, 1.35) * 2.2);
  }
  // ---------- Player movement (no legs: the photo sticker hovers) ----------
  function spawnHoverMote(count = 1, strong = false) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * TAU;
      dust.push({
        x: player.x + (Math.random() - .5) * 26,
        y: player.y + 18 + (Math.random() - .5) * 7,
        vx: -player.vx * .06 + Math.cos(angle) * (5 + Math.random() * 10),
        vy: -player.vy * .035 - 5 - Math.random() * 7,
        size: (strong ? 5.5 : 4) + Math.random() * 5,
        life: .42 + Math.random() * .22,
        maxLife: .64,
        color: strong ? '255, 214, 139' : '176, 232, 213'
      });
    }
  }

  function onFirstMove() {
    if (state.firstMoveShown) return;
    state.firstMoveShown = true;
    showToast('攻击会自动锁定最近的怪。别停下，先去捡经验升级！', 3600, 'tip');
  }

  function updatePlayer(dt) {
    player.invuln = Math.max(0, player.invuln - dt);
    player.hurtFlash = Math.max(0, player.hurtFlash - dt);
    if (player.collideCooldown > 0) player.collideCooldown -= dt;

    const manual = manualVector();
    const sprintHeld = input.keys.has('ShiftLeft') || input.keys.has('ShiftRight') || input.touchSprint;
    let desiredVx = 0;
    let desiredVy = 0;
    let status = 'idle';
    let wantsMove = false;
    const baseSpeed = stats.moveSpeed;
    const sprintSpeed = baseSpeed * 1.54;

    if (manual.mag > .06) {
      if (autoMove.active) cancelAutoMove();
      wantsMove = true;
      const sprinting = sprintHeld && manual.mag > .5;
      const maxSpeed = sprinting ? sprintSpeed : baseSpeed;
      desiredVx = manual.x * maxSpeed;
      desiredVy = manual.y * maxSpeed;
      status = sprinting ? 'sprint' : 'walk';
    } else if (autoMove.active && autoMove.index < autoMove.path.length) {
      wantsMove = true;
      let wp = autoMove.path[autoMove.index];
      let dx = wrapDelta(wp.x - player.x, WORLD.w);
      let dy = wrapDelta(wp.y - player.y, WORLD.h);
      let d = Math.hypot(dx, dy);
      while (d < 19 && autoMove.index < autoMove.path.length - 1) {
        autoMove.index++;
        wp = autoMove.path[autoMove.index];
        dx = wp.x - player.x;
        dy = wp.y - player.y;
        d = Math.hypot(dx, dy);
      }
      if (d < 12 && autoMove.index >= autoMove.path.length - 1) {
        autoMove.active = false;
        autoMove.target = null;
        autoMove.path = [];
        autoMove.index = 0;
        status = 'idle';
      } else if (d > .001) {
        const isLast = autoMove.index >= autoMove.path.length - 1;
        const arrival = isLast ? clamp(d / 100, .24, 1) : 1;
        const speed = baseSpeed * arrival;
        desiredVx = (dx / d) * speed;
        desiredVy = (dy / d) * speed;
        status = 'auto';
      }
    }

    if (wantsMove && status !== 'idle') {
      const accel = status === 'sprint' ? ACCELERATION * 1.15 : ACCELERATION;
      player.vx = approach(player.vx, desiredVx, accel * dt);
      player.vy = approach(player.vy, desiredVy, accel * dt);
    } else {
      player.vx = approach(player.vx, 0, FRICTION * dt);
      player.vy = approach(player.vy, 0, FRICTION * dt);
    }

    const prevX = player.x;
    const prevY = player.y;
    const subSteps = Math.max(1, Math.ceil((Math.hypot(player.vx, player.vy) * dt) / 12));
    for (let i = 0; i < subSteps; i++) {
      player.x += player.vx * dt / subSteps;
      player.y += player.vy * dt / subSteps;
      resolveCircleWorld(player, true);
    }

    const moved = Math.hypot(player.x - prevX, player.y - prevY);
    player.speed = Math.hypot(player.vx, player.vy);
    player.moving = moved > .18;
    player.sprinting = status === 'sprint' && player.speed > baseSpeed * 1.08;
    player.status = status;

    if (player.moving && player.collideCooldown <= 0 && player.speed > baseSpeed * .8) {
      // A gentle kick only when hitting a wall at speed; keeps wall-sliding smooth.
      const wallCheckX = prevX;
      const wallCheckY = prevY;
      const expected = Math.hypot(player.vx, player.vy) * dt;
      if (moved < expected * .45) {
        player.collideCooldown = .35;
        camera.shake = Math.max(camera.shake, .14);
      }
      void wallCheckX; void wallCheckY;
    }

    if (Math.abs(player.vx) > 16 && player.moving) {
      const targetFacing = player.vx < 0 ? -1 : 1;
      if (player.facing !== targetFacing) player.facing = targetFacing;
    }

    if (player.moving) {
      const speedRatio = clamp(player.speed / baseSpeed, .35, 1.55);
      const rate = player.sprinting ? 14.2 : 9.5;
      player.walkPhase += dt * rate * speedRatio;
      const newStepIndex = Math.floor(player.walkPhase / Math.PI);
      if (newStepIndex !== player.stepIndex) {
        player.stepIndex = newStepIndex;
        spawnHoverMote(player.sprinting ? 2 : 1, player.sprinting);
      }
      onFirstMove();
    } else {
      player.walkPhase += dt * 1.2;
    }

    if (autoMove.active) {
      if (moved < .18 && wantsMove) {
        autoMove.stuckTime += dt;
        if (autoMove.stuckTime > .42 && autoMove.target) {
          const target = { ...autoMove.target };
          autoMove.active = false;
          setAutoTarget(target.x, target.y, true);
        }
      } else {
        autoMove.stuckTime = Math.max(0, autoMove.stuckTime - dt * 2);
      }
    }
  }

  function damagePlayer(amount) {
    if (player.invuln > 0 || state.resultOpen || !state.started) return;
    const finalDamage = Math.max(1, amount * (1 - stats.damageReduction));
    player.hp = Math.max(0, player.hp - finalDamage);
    player.invuln = .48;
    player.hurtFlash = .34;
    state.damageFlash = 1;
    camera.shake = Math.max(camera.shake, .52);
    spawnSparks(player.x, player.y - 22, '#ff7d80', 9, 70, 190, .36);
    playHurt();
    if (player.hp <= 0) endRun(false);
  }

  function spawnSparks(x, y, color, count = 6, minSpeed = 50, maxSpeed = 170, life = .4) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * TAU;
      const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);
      sparks.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (Math.random() * 24),
        life: life * (.65 + Math.random() * .55),
        maxLife: life,
        size: 2.2 + Math.random() * 3.8,
        color
      });
    }
  }

  function updateParticles(dt) {
    for (let i = dust.length - 1; i >= 0; i--) {
      const p = dust[i];
      p.life -= dt;
      if (p.life <= 0) { dust.splice(i, 1); continue; }
      p.x = wrap(p.x + p.vx * dt, WORLD.w);
      p.y = wrap(p.y + p.vy * dt, WORLD.h);
      p.vx *= Math.exp(-3.2 * dt);
      p.vy *= Math.exp(-2.5 * dt);
      p.size += dt * 7;
    }

    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.life -= dt;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      p.x = wrap(p.x + p.vx * dt, WORLD.w);
      p.y = wrap(p.y + p.vy * dt, WORLD.h);
      p.vx *= Math.exp(-3.6 * dt);
      p.vy *= Math.exp(-3.1 * dt);
    }

    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.life -= dt;
      if (f.life <= 0) { floaters.splice(i, 1); continue; }
      f.x = wrap(f.x + f.vx * dt, WORLD.w);
      f.y = wrap(f.y + f.vy * dt, WORLD.h);
      f.vy *= Math.exp(-1.6 * dt);
    }

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const wave = shockwaves[i];
      wave.life -= dt;
      if (wave.life <= 0) shockwaves.splice(i, 1);
    }

    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.life -= dt;
      if (c.life <= 0) { confetti.splice(i, 1); continue; }
      c.vy += 660 * dt;
      c.vx *= Math.exp(-.45 * dt);
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.spin * dt;
    }

    for (let i = 0; i < leaves.length; i++) {
      const leaf = leaves[i];
      leaf.x += (leaf.vx + Math.sin(state.time * 1.25 + leaf.phase) * 10) * dt;
      leaf.y += leaf.vy * dt;
      leaf.rot += leaf.spin * dt;
      if (leaf.x > WORLD.w + 35) leaf.x = -35;
      if (leaf.x < -35) leaf.x = WORLD.w + 35;
      if (leaf.y > WORLD.h + 35) { leaf.y = -35; leaf.x = Math.random() * WORLD.w; }
    }

    camera.shake = Math.max(0, camera.shake - dt * 5.2);
    state.damageFlash = Math.max(0, state.damageFlash - dt * 2.8);
    const vignette = clamp(state.damageFlash * .95 + (player.hp <= stats.maxHp * .25 ? .12 + Math.sin(state.time * 5) * .04 : 0), 0, 1);
    damageVignette.style.opacity = vignette.toFixed(3);
  }

  function updateCamera(dt) {
    if (!state.started) {
      camera.x = wrap(START.x + Math.sin(state.time * .14) * 95, WORLD.w);
      camera.y = wrap(START.y + Math.cos(state.time * .11) * 42, WORLD.h);
      return;
    }
    const targetX = wrap(player.x + player.vx * .18, WORLD.w);
    const targetY = wrap(player.y + player.vy * .12 - 10, WORLD.h);
    const follow = 1 - Math.exp(-dt * 5.2);
    camera.x = wrap(camera.x + wrapDelta(targetX - camera.x, WORLD.w) * follow, WORLD.w);
    camera.y = wrap(camera.y + wrapDelta(targetY - camera.y, WORLD.h) * follow, WORLD.h);
  }

  // ---------- Enemies & automatic weapons ----------
  function spawnEnemy(type = 'ghost', forcedX = null, forcedY = null, isBoss = false) {
    const cfg = ENEMY_TYPES[type] || ENEMY_TYPES.ghost;
    const radius = cfg.radius;
    let x = forcedX;
    let y = forcedY;

    if (x === null || y === null) {
      const viewW = state.viewW / state.zoom;
      const viewH = state.viewH / state.zoom;
      const ring = isBoss ? Math.min(440, Math.max(330, Math.hypot(viewW, viewH) / 2 - 100)) : Math.max(450, Math.hypot(viewW, viewH) / 2 + 66);
      let found = false;
      const attempts = isBoss ? 36 : 14;
      for (let i = 0; i < attempts; i++) {
        const angle = Math.random() * TAU;
        const dist = ring + (isBoss ? 0 : (Math.random() - .5) * 90);
        const cx = wrap(player.x + Math.cos(angle) * dist, WORLD.w);
        const cy = wrap(player.y + Math.sin(angle) * dist, WORLD.h);
        if (Math.hypot(wrapDelta(cx - player.x, WORLD.w), wrapDelta(cy - player.y, WORLD.h)) < 270) continue;
        if (sceneCollidesAt(cx, cy, radius + 8)) continue;
        x = cx;
        y = cy;
        found = true;
        break;
      }
      if (!found) {
        if (isBoss) {
          for (let i = 0; i < 16; i++) {
            const a = i * TAU / 16;
            const cx = wrap(player.x + Math.cos(a) * 430, WORLD.w);
            const cy = wrap(player.y + Math.sin(a) * 430, WORLD.h);
            if (!sceneCollidesAt(cx, cy, radius + 6)) { x = cx; y = cy; found = true; break; }
          }
        }
        if (!found) return null;
      }
    }

    x = wrap(x, WORLD.w);
    y = wrap(y, WORLD.h);
    const progress = clamp(state.runTime / RUN_DURATION, 0, 1);
    let maxHp;
    let speed;
    let damage;
    let xp;
    if (isBoss) {
      const endlessTier = isEndlessMode() ? Math.max(0, Math.floor((state.runTime - BOSS_SPAWN_TIME) / 90)) : 0;
      maxHp = 980 + stats.maxHp * 5 + stats.level * 58 + endlessTier * 720;
      speed = 53 + Math.min(14, stats.level * .8) + Math.min(18, endlessTier * 2.2);
      damage = 22 + Math.floor(stats.level * .7) + endlessTier * 5;
      xp = 150 + endlessTier * 60;
    } else {
      maxHp = Math.round(cfg.hp + state.runTime * cfg.hpScale);
      speed = cfg.speed + state.runTime * cfg.speedScale + progress * 10;
      damage = cfg.damage + Math.floor(state.runTime / 45) * 2;
      xp = cfg.xp + Math.floor(state.runTime / 55);
    }

    const enemy = {
      id: nextEnemyId++,
      type, isBoss,
      x, y, r: radius,
      hp: maxHp, maxHp,
      speed, damage, xp,
      alive: true,
      age: 0,
      flash: 0,
      attackCooldown: Math.random() * .45,
      orbitCooldown: 0,
      exOrbitCooldown: 0,
      vx: 0, vy: 0,
      knockVx: 0, knockVy: 0,
      wobbleSeed: Math.random() * TAU,
      stuckTime: 0,
      _px: x, _py: y,
      enraged: false
    };
    enemies.push(enemy);
    if (isBoss) {
      activeBoss = enemy;
      bossBar.hidden = false;
    }
    return enemy;
  }

  function findNearestEnemy(x, y, maxRange = Infinity) {
    let best = null;
    let bestDist = maxRange * maxRange;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      const dx = wrapDelta(e.x - x, WORLD.w);
      const dy = wrapDelta(e.y - y, WORLD.h);
      const d2 = dx * dx + dy * dy;
      if (d2 < bestDist) {
        bestDist = d2;
        best = e;
      }
    }
    return best;
  }

  function fireVolley(target, source = player, owner = 'player') {
    const originX = source.x;
    const originY = source.y - 18;
    const baseAngle = Math.atan2(wrapDelta(target.y - originY, WORLD.h), wrapDelta(target.x - originX, WORLD.w));
    const count = stats.projectiles;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * .13;
      const angle = baseAngle + spread;
      const isCritical = rollCritical(false, getActiveCritBonus());
      const projectileDamage = criticalDamage(stats.damage, isCritical);
      projectiles.push({
        x: originX + Math.cos(angle) * 30,
        y: originY + Math.sin(angle) * 30,
        vx: Math.cos(angle) * 570,
        vy: Math.sin(angle) * 570,
        speed: 570,
        angle,
        radius: 7.5 * stats.projSize,
        damage: projectileDamage,
        crit: isCritical,
        pierce: stats.pierce,
        life: 1.05,
        homing: .3,
        target,
        hitSet: new Set(),
        dead: false,
        owner
      });
    }
    spawnSparks(originX + Math.cos(baseAngle) * 28, originY + Math.sin(baseAngle) * 28, owner === 'ex-girlfriend' ? '#ffd2df' : '#ffd98c', 2, 20, 60, .22);
    playShoot();
  }

  function getOrbitPositions(centerX = player.x, centerY = player.y - 8, angle = stats.orbitAngle) {
    if (stats.orbitCount <= 0) return [];
    const result = [];
    const radius = ORBIT_RADIUS;
    for (let i = 0; i < stats.orbitCount; i++) {
      const a = angle + i * TAU / stats.orbitCount;
      result.push({ x: centerX + Math.cos(a) * radius, y: centerY + Math.sin(a) * radius, angle: a });
    }
    return result;
  }

  function updateExGirlfriend(dt) {
    if (!exSkill.active) return;
    const girlfriend = exSkill.summon;

    const prevX = girlfriend.x;
    const prevY = girlfriend.y;
    const targetX = wrap(player.x - player.facing * 66, WORLD.w);
    const targetY = wrap(player.y + 8, WORLD.h);
    const dx = wrapDelta(targetX - girlfriend.x, WORLD.w);
    const dy = wrapDelta(targetY - girlfriend.y, WORLD.h);
    const follow = 1 - Math.exp(-dt * 8.2);
    girlfriend.x = wrap(girlfriend.x + dx * follow, WORLD.w);
    girlfriend.y = wrap(girlfriend.y + dy * follow, WORLD.h);
    const moved = Math.hypot(wrapDelta(girlfriend.x - prevX, WORLD.w), wrapDelta(girlfriend.y - prevY, WORLD.h));
    girlfriend.moving = moved > .18;
    girlfriend.walkPhase += dt * (girlfriend.moving ? 10.5 : 1.2);
    if (Math.abs(dx) > 8) girlfriend.facing = dx < 0 ? -1 : 1;
    else girlfriend.facing = player.facing;

    // The summoned ally mirrors the glasses senior's stats and also receives the shared regen buff.
    const sharedRegen = exSkill.regenPerSecond * stats.healMultiplier;
    girlfriend.maxHp = stats.maxHp;
    girlfriend.hp = Math.min(girlfriend.maxHp, girlfriend.hp + sharedRegen * dt);
    if (player.hp > 0 && player.hp < stats.maxHp) {
      player.hp = Math.min(stats.maxHp, player.hp + sharedRegen * dt);
    }

    // Independent automatic volley using the same projectile stats as the glasses senior.
    girlfriend.attackTimer -= dt;
    if (girlfriend.attackTimer <= 0) {
      const target = findNearestEnemy(girlfriend.x, girlfriend.y - 18);
      if (target) {
        fireVolley(target, girlfriend, 'ex-girlfriend');
        girlfriend.attackTimer = getPlayerAttackInterval();
      } else {
        girlfriend.attackTimer = .06;
      }
    }

    // Independent 猫猫护体 orbit using the same level, count and damage as the player.
    girlfriend.orbitAngle -= dt * 2.45;
    if (stats.orbitLevel > 0) {
      const orbs = getOrbitPositions(girlfriend.x, girlfriend.y - 8, girlfriend.orbitAngle);
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (!e.alive || e.exOrbitCooldown > 0) continue;
        for (let j = 0; j < orbs.length; j++) {
          const orb = orbs[j];
          const orbDx = wrapDelta(e.x - orb.x, WORLD.w);
          const orbDy = wrapDelta(e.y - orb.y, WORLD.h);
          const hitDist = e.r + ORBIT_HIT_RADIUS;
          if (orbDx * orbDx + orbDy * orbDy < hitDist * hitDist) {
            const d = Math.hypot(orbDx, orbDy) || 1;
            const isCritical = rollCritical(false, getActiveCritBonus());
            damageEnemy(e, criticalDamage(stats.orbitDamage, isCritical), orbDx / d * 100, orbDy / d * 100, true, isCritical);
            e.exOrbitCooldown = .31;
            break;
          }
        }
      }
    }
  }

  function updateWeapons(dt) {
    const attackInterval = getPlayerAttackInterval();
    stats.attackTimer -= dt;
    if (stats.attackTimer <= 0) {
      const target = findNearestEnemy(player.x, player.y - 18);
      if (target) {
        fireVolley(target);
        stats.attackTimer = attackInterval;
      } else {
        stats.attackTimer = .06;
      }
    }

    stats.orbitAngle -= dt * 2.45;
    if (stats.orbitLevel > 0) {
      const orbs = getOrbitPositions();
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (!e.alive || e.orbitCooldown > 0) continue;
        for (let j = 0; j < orbs.length; j++) {
          const orb = orbs[j];
          const dx = wrapDelta(e.x - orb.x, WORLD.w);
          const dy = wrapDelta(e.y - orb.y, WORLD.h);
          const hitDist = e.r + ORBIT_HIT_RADIUS;
          if (dx * dx + dy * dy < hitDist * hitDist) {
            const catExecution = skill.active && selectedCharacter.id === SKILL_OWNER_ID;
            if (catExecution && !e.isBoss) {
              executeEnemy(e);
            } else {
              const d = Math.hypot(dx, dy) || 1;
              const isCritical = rollCritical(catExecution && e.isBoss, getActiveCritBonus());
              damageEnemy(e, criticalDamage(stats.orbitDamage, isCritical), dx / d * 100, dy / d * 100, true, isCritical);
            }
            e.orbitCooldown = .31;
            break;
          }
        }
      }
    }

    updateExGirlfriend(dt);
  }

  function damageEnemy(enemy, amount, knockX = 0, knockY = 0, light = false, critical = false, forceNumber = false) {
    if (!enemy.alive) return;
    enemy.hp -= amount;
    enemy.flash = .13;
    const resist = enemy.isBoss ? .16 : enemy.type === 'brute' ? .55 : 1;
    enemy.knockVx += knockX * resist;
    enemy.knockVy += knockY * resist;
    const cfg = ENEMY_TYPES[enemy.type];
    spawnSparks(
      enemy.x,
      enemy.y - enemy.r * .55,
      critical ? '#ffe08a' : cfg.accent,
      critical ? 6 : light ? 1 : 3,
      critical ? 55 : 30,
      critical ? 185 : light ? 80 : 130,
      critical ? .34 : .24
    );
    if (critical || forceNumber || enemy.isBoss || enemy.type === 'brute') addFloater(enemy.x, enemy.y - enemy.r * 1.15, amount, critical);
    if (critical) playCriticalHit();
    playHit();
    if (enemy.isBoss) updateBossBar();
    if (enemy.hp <= 0) killEnemy(enemy);
  }

  function dropXp(x, y, totalValue, count) {
    const per = Math.max(1, Math.ceil(totalValue / count));
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * TAU;
      const speed = 22 + Math.random() * 72;
      xpGems.push({
        x: wrap(x + (Math.random() - .5) * 12, WORLD.w),
        y: wrap(y + (Math.random() - .5) * 12, WORLD.h),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        value: per,
        age: 0,
        pulled: false,
        seed: Math.random() * TAU,
        dead: false
      });
    }
  }

  function dropPickup(x, y, amount = 20, type = 'coffee') {
    const angle = Math.random() * TAU;
    pickups.push({
      x: wrap(x, WORLD.w),
      y: wrap(y, WORLD.h),
      vx: Math.cos(angle) * 55,
      vy: Math.sin(angle) * 55,
      amount,
      type,
      age: 0,
      pulled: false,
      dead: false
    });
  }

  function dropGuaranteedMagnet() {
    const angle = Math.random() * TAU;
    const dist = 125 + Math.random() * 35;
    pickups.push({
      x: wrap(player.x + Math.cos(angle) * dist, WORLD.w),
      y: wrap(player.y + Math.sin(angle) * dist, WORLD.h),
      vx: 0,
      vy: 0,
      amount: 0,
      type: 'magnet',
      age: 0,
      pulled: false,
      dead: false
    });
    showToast('磁铁道具出现了！捡起后会立刻吸引场上所有经验结晶。', 3200, 'tip');
  }

  function killEnemy(enemy) {
    if (!enemy.alive) return;
    enemy.alive = false;
    stats.kills += 1;
    const cfg = ENEMY_TYPES[enemy.type];
    const strong = enemy.isBoss || enemy.type === 'brute';
    spawnSparks(enemy.x, enemy.y - enemy.r * .5, cfg.accent, enemy.isBoss ? 34 : strong ? 14 : 7, 50, enemy.isBoss ? 330 : 190, enemy.isBoss ? .8 : .45);
    playKill(strong);

    if (enemy.isBoss) {
      activeBoss = null;
      bossBar.hidden = true;
      camera.shake = Math.max(camera.shake, .85);
      dropXp(enemy.x, enemy.y, enemy.xp, 18);
      dropPickup(enemy.x - 26, enemy.y + 16, 28);
      dropPickup(enemy.x + 26, enemy.y + 16, 28);
      dropPickup(enemy.x, enemy.y + 40, 0, 'magnet');
      showToast('期末大魔王被击败！满地经验，快去捡起来升级。', 4200, 'success');
    } else {
      const totalXp = enemy.xp + Math.floor(state.runTime / 60);
      dropXp(enemy.x, enemy.y, totalXp, enemy.type === 'brute' ? 3 : 1);
      const luckMultiplier = 1 + stats.luck;
      const coffeeChance = Math.min(.85, (enemy.type === 'brute' ? .13 : .022) * luckMultiplier);
      if (Math.random() < coffeeChance) dropPickup(enemy.x, enemy.y, 18);
      const magnetChance = Math.min(.85, (enemy.type === 'brute' ? .07 : .008) * luckMultiplier);
      if (Math.random() < magnetChance) dropPickup(enemy.x, enemy.y, 0, 'magnet');
    }
  }

  function updateProjectiles(dt) {
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      if (p.dead) continue;
      p.life -= dt;
      if (p.life <= 0) { p.dead = true; continue; }

      if (p.homing > 0 && p.target && p.target.alive) {
        p.homing -= dt;
        const desired = Math.atan2(wrapDelta(p.target.y - p.target.r * .4 - p.y, WORLD.h), wrapDelta(p.target.x - p.x, WORLD.w));
        let diff = desired - p.angle;
        while (diff > Math.PI) diff -= TAU;
        while (diff < -Math.PI) diff += TAU;
        const turn = clamp(diff, -8.6 * dt, 8.6 * dt);
        p.angle += turn;
        p.vx = Math.cos(p.angle) * p.speed;
        p.vy = Math.sin(p.angle) * p.speed;
      }

      p.x = wrap(p.x + p.vx * dt, WORLD.w);
      p.y = wrap(p.y + p.vy * dt, WORLD.h);
      if (sceneCollidesAt(p.x, p.y, 3)) {
        p.dead = true;
        spawnSparks(p.x, p.y, '#ffe4a6', 2, 15, 55, .2);
        continue;
      }

      for (let j = 0; j < enemies.length; j++) {
        const e = enemies[j];
        if (!e.alive || p.hitSet.has(e.id)) continue;
        const dx = wrapDelta(e.x - p.x, WORLD.w);
        const dy = wrapDelta((e.y - e.r * .45) - p.y, WORLD.h);
        const hitDist = e.r + p.radius;
        if (dx * dx + dy * dy > hitDist * hitDist) continue;
        p.hitSet.add(e.id);
        const catExecution = skill.active && selectedCharacter.id === SKILL_OWNER_ID;
        if (catExecution && !e.isBoss) {
          executeEnemy(e);
        } else if (catExecution && e.isBoss) {
          // Boss exception: cannot be executed by 颗秒, but every automatic hit is a forced critical.
          damageEnemy(e, criticalDamage(p.damage, true), p.vx * .085, p.vy * .085, false, true);
        } else {
          damageEnemy(e, p.damage, p.vx * .085, p.vy * .085, false, !!p.crit);
        }
        if (p.pierce > 0) {
          p.pierce -= 1;
          p.homing = 0;
        } else {
          p.dead = true;
          break;
        }
      }
    }
    if (projectiles.some((p) => p.dead)) projectiles = projectiles.filter((p) => !p.dead);
  }

  function separateEnemies() {
    const cellSize = 72;
    const grid = new Map();
    const alive = enemies.filter((e) => e.alive);
    for (let i = 0; i < alive.length; i++) {
      const e = alive[i];
      const cx = Math.floor(e.x / cellSize);
      const cy = Math.floor(e.y / cellSize);
      const key = cx + ',' + cy;
      let bucket = grid.get(key);
      if (!bucket) { bucket = []; grid.set(key, bucket); }
      bucket.push(e);
    }

    for (let i = 0; i < alive.length; i++) {
      const e = alive[i];
      const cx = Math.floor(e.x / cellSize);
      const cy = Math.floor(e.y / cellSize);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const bucket = grid.get((cx + ox) + ',' + (cy + oy));
          if (!bucket) continue;
          for (let j = 0; j < bucket.length; j++) {
            const other = bucket[j];
            if (other.id <= e.id) continue;
            let dx = e.x - other.x;
            let dy = e.y - other.y;
            let d2 = dx * dx + dy * dy;
            const minDist = (e.r + other.r) * .83;
            if (d2 >= minDist * minDist) continue;
            if (d2 < .001) { dx = (e.id - other.id) || 1; dy = 1; d2 = dx * dx + dy * dy; }
            const d = Math.sqrt(d2);
            const overlap = (minDist - d) * .36;
            const nx = dx / d;
            const ny = dy / d;
            const eWeight = e.isBoss ? 0 : other.isBoss ? 1 : .5;
            const oWeight = other.isBoss ? 0 : e.isBoss ? 1 : .5;
            e.x += nx * overlap * eWeight;
            e.y += ny * overlap * eWeight;
            other.x -= nx * overlap * oWeight;
            other.y -= ny * overlap * oWeight;
          }
        }
      }
    }
  }

  function updateEnemies(dt) {
    let relocated = 0;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      e.age += dt;
      e.flash = Math.max(0, e.flash - dt);
      e.attackCooldown = Math.max(0, e.attackCooldown - dt);
      e.orbitCooldown = Math.max(0, e.orbitCooldown - dt);
      e.exOrbitCooldown = Math.max(0, (e.exOrbitCooldown || 0) - dt);
      e._px = e.x;
      e._py = e.y;

      const dx = wrapDelta(player.x - e.x, WORLD.w);
      const dy = wrapDelta((player.y - 8) - (e.y - e.r * .2), WORLD.h);
      const dist = Math.hypot(dx, dy) || 1;
      let speed = e.speed;
      if (e.isBoss) {
        e.enraged = e.hp < e.maxHp * .42;
        if (e.enraged) speed *= 1.34;
      }
      const desiredVx = dx / dist * speed;
      const desiredVy = dy / dist * speed;
      const steering = 1 - Math.exp(-dt * 5.8);
      e.vx = lerp(e.vx, desiredVx, steering);
      e.vy = lerp(e.vy, desiredVy, steering);
      e.x += (e.vx + e.knockVx) * dt;
      e.y += (e.vy + e.knockVy) * dt;
      e.knockVx *= Math.exp(-6.8 * dt);
      e.knockVy *= Math.exp(-6.8 * dt);
    }

    separateEnemies();

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      resolveCircleWorld(e, false);
      const moved = Math.hypot(e.x - e._px, e.y - e._py);
      if (moved < .35) e.stuckTime += dt;
      else e.stuckTime = Math.max(0, e.stuckTime - dt * 2.5);

      const dx = wrapDelta(player.x - e.x, WORLD.w);
      const dy = wrapDelta(player.y - e.y, WORLD.h);
      const pd = Math.hypot(dx, dy) || 1;
      const playerSpriteRect = getPlayerSpriteBounds();
      const enemyRelX = wrapDelta(e.x - player.x, WORLD.w);
      const enemyRelY = wrapDelta(e.y - player.y, WORLD.h);
      const contact = getCircleRectCollision(enemyRelX, enemyRelY, e.r, playerSpriteRect);
      if (contact) {
        if (e.attackCooldown <= 0 && player.invuln <= 0) {
          damagePlayer(e.damage);
          e.attackCooldown = e.isBoss ? 1.15 : 1.05;
          if (state.resultOpen) break;
        }
        if (!e.isBoss) {
          const push = contact.overlap * .14;
          e.x += contact.nx * push;
          e.y += contact.ny * push;
        }
      }

      if (e.stuckTime > 3.8 && pd > 470 && !e.isBoss) {
        e.alive = false;
        relocated += 1;
      }
    }

    const before = enemies.length;
    enemies = enemies.filter((e) => e.alive);
    for (let i = 0; i < relocated; i++) {
      if (enemies.length < MAX_ENEMIES) spawnEnemy(i % 3 === 0 ? 'runner' : 'ghost');
    }
    void before;
  }

  // ---------- Experience, pickups & wave director ----------
  function collectXp(value) {
    stats.xp += value * stats.xpGain;
    let gainedLevels = 0;
    while (stats.xp >= stats.xpNext) {
      stats.xp -= stats.xpNext;
      stats.level += 1;
      stats.xpNext = xpRequirement(stats.level);
      gainedLevels += 1;
    }
    if (gainedLevels > 0) {
      state.pendingLevelUps += gainedLevels;
      playLevelUp();
      triggerLevelUpFlash();
      openUpgradeSelection();
    }
  }

  function playMagnetSound() {
    tone(523.25, .22, 'sine', .032, 0, 1174.66);
    tone(783.99, .28, 'triangle', .026, .07, 1568);
    tone(1046.5, .38, 'sine', .022, .15, 2093);
    tone(1318.5, .42, 'sine', .018, .22, 2637);
  }

  function activateMagnetEffect() {
    const gems = xpGems.filter((g) => !g.dead);
    gems.forEach((g) => {
      g.pulled = true;
      g.forcedPull = true;
    });
    state.magnetTime = Math.max(state.magnetTime, 3.2);
    camera.shake = Math.max(camera.shake, .22);
    spawnSparks(player.x, player.y - 28, '#86e8f2', 28, 55, 270, .68);
    playMagnetSound();
    showToast(
      gems.length > 0
        ? `磁铁发动！正在吸引全场 ${gems.length} 颗经验结晶。`
        : '磁铁发动！接下来 3.2 秒内，新掉落的经验都会自动飞来。',
      2300,
      'success'
    );
  }
  function updateCollectibles(dt) {
    if (state.magnetTime > 0) state.magnetTime = Math.max(0, state.magnetTime - dt);
    for (let i = 0; i < xpGems.length; i++) {
      const g = xpGems[i];
      if (g.dead) continue;
      g.age += dt;
      g.x = wrap(g.x + g.vx * dt, WORLD.w);
      g.y = wrap(g.y + g.vy * dt, WORLD.h);
      g.vx *= Math.exp(-5 * dt);
      g.vy *= Math.exp(-5 * dt);
      const targetX = player.x;
      const targetY = player.y - 8;
      const dx = wrapDelta(targetX - g.x, WORLD.w);
      const dy = wrapDelta(targetY - g.y, WORLD.h);
      const d = Math.hypot(dx, dy) || 1;
      const magnet = stats.pickupRadius + (g.age > 9 ? 210 : 0) + Math.min(70, g.age * 5);
      if (state.magnetTime > 0) {
        g.pulled = true;
        g.forcedPull = true;
      }
      if (d < magnet) g.pulled = true;
      if (g.pulled) {
        const speed = g.forcedPull
          ? Math.min(2250, 1100 + d * 1.35)
          : Math.min(760, 330 + g.age * 26 + (magnet - d) * 3.4);
        g.x = wrap(g.x + dx / d * speed * dt, WORLD.w);
        g.y = wrap(g.y + dy / d * speed * dt, WORLD.h);
      }
      if (d < 27) {
        g.dead = true;
        collectXp(g.value);
        playPickup();
        spawnSparks(g.x, g.y, '#8fe2cf', 2, 18, 60, .2);
      }
    }
    if (xpGems.some((g) => g.dead)) xpGems = xpGems.filter((g) => !g.dead);

    for (let i = 0; i < pickups.length; i++) {
      const p = pickups[i];
      if (p.dead) continue;
      p.age += dt;
      if (p.age > 16 && p.type !== 'magnet') { p.dead = true; continue; }
      p.x = wrap(p.x + p.vx * dt, WORLD.w);
      p.y = wrap(p.y + p.vy * dt, WORLD.h);
      p.vx *= Math.exp(-4.8 * dt);
      p.vy *= Math.exp(-4.8 * dt);
      const dx = wrapDelta(player.x - p.x, WORLD.w);
      const dy = wrapDelta((player.y - 8) - p.y, WORLD.h);
      const d = Math.hypot(dx, dy) || 1;
      const magnet = stats.pickupRadius * (p.type === 'magnet' ? 1.08 : .82);
      if (d < magnet) p.pulled = true;
      if (p.pulled) {
        const speed = Math.min(680, 280 + p.age * 24);
        p.x = wrap(p.x + dx / d * speed * dt, WORLD.w);
        p.y = wrap(p.y + dy / d * speed * dt, WORLD.h);
      }
      if (d < 33) {
        p.dead = true;
        if (p.type === 'magnet') {
          activateMagnetEffect();
        } else {
          const before = player.hp;
          player.hp = Math.min(stats.maxHp, player.hp + p.amount * stats.healMultiplier);
          const healed = Math.round(player.hp - before);
          spawnSparks(player.x, player.y - 28, '#9ad8bf', 8, 35, 110, .45);
          playPickup();
          showToast(healed > 0 ? `喝到热咖啡，恢复 ${healed} 点生命。` : '热咖啡先揣着，生命已经满了。', 1800, 'success');
        }
      }
    }
    if (pickups.some((p) => p.dead)) pickups = pickups.filter((p) => !p.dead);
  }

  function seedInitialEnemies() {
    for (let i = 0; i < 8; i++) {
      const angle = i / 8 * TAU + Math.random() * .35;
      const dist = 430 + Math.random() * 90;
      let x = wrap(player.x + Math.cos(angle) * dist, WORLD.w);
      let y = wrap(player.y + Math.sin(angle) * dist, WORLD.h);
      if (sceneCollidesAt(x, y, 34)) continue;
      spawnEnemy(i % 3 === 1 ? 'runner' : 'ghost', x, y);
    }
  }

  function updateSpawning(dt) {
    const endless = isEndlessMode();
    if (state.resultOpen) return;
    if (!endless && state.runTime >= RUN_DURATION - 2) return;

    if (!state.guaranteedMagnetDropped && state.runTime >= 20) {
      state.guaranteedMagnetDropped = true;
      dropGuaranteedMagnet();
    }

    const baseProgress = clamp(state.runTime / RUN_DURATION, 0, 1);
    const extraTime = endless ? Math.max(0, state.runTime - RUN_DURATION) : 0;
    let interval = lerp(.92, .32, baseProgress);
    let batch = 1 + Math.floor(state.runTime / 34);
    if (endless) {
      // Endless keeps accelerating after the three-minute mark, down to a 0.13s cadence.
      interval = Math.max(.13, .32 - extraTime * .00042);
      batch = Math.min(11, batch);
    } else {
      batch = Math.min(8, batch);
    }

    state.spawnAccumulator += dt;
    let safety = 0;
    while (state.spawnAccumulator >= interval && enemies.length < MAX_ENEMIES && safety++ < 10) {
      state.spawnAccumulator -= interval;
      for (let i = 0; i < batch && enemies.length < MAX_ENEMIES; i++) {
        const r = Math.random();
        let type = 'ghost';
        if (state.runTime > 76 && r < .12) type = 'brute';
        else if (state.runTime > 18 && r < .43) type = 'runner';
        if (endless && extraTime > 0 && r > .86) type = 'brute';
        spawnEnemy(type);
      }
    }
    if (enemies.length >= MAX_ENEMIES) state.spawnAccumulator = Math.min(state.spawnAccumulator, interval);

    // Waves continue forever in endless mode; normal mode stops before the final countdown.
    if (state.runTime >= state.nextWaveAt && (endless || state.nextWaveAt < RUN_DURATION - 10)) {
      const wave = state.waveIndex + 1;
      state.waveIndex = wave;
      state.nextWaveAt += WAVE_INTERVAL;
      const endlessBonus = endless ? Math.min(14, Math.floor(extraTime / 60) * 2) : 0;
      const count = Math.min(48, 4 + wave * 2 + endlessBonus);
      for (let i = 0; i < count && enemies.length < MAX_ENEMIES; i++) {
        let type = wave % 2 === 0 ? 'runner' : 'ghost';
        const eliteGap = endless ? 4 : 5;
        if (wave >= 4 && i % eliteGap === 0) type = 'brute';
        spawnEnemy(type);
      }
      const normalTitles = ['怪潮来袭', '幽灵包围', 'DDL 加速', '紫皮书群', '夜色沸腾', '最后围城'];
      const endlessTitles = ['怪潮来袭', '幽灵包围', 'DDL 加速', '紫皮书群', '夜色沸腾', '无尽围城'];
      const title = endless
        ? endlessTitles[(wave - 2) % endlessTitles.length]
        : normalTitles[Math.min(normalTitles.length - 1, wave - 2)];
      showWaveBanner(
        'WAVE ' + String(wave).padStart(2, '0'),
        title,
        endless ? `无尽第 ${wave} 波 · 难度持续提升！` : '别被怪群围住，边跑边捡经验！',
        2700
      );
    }

    // Normal mode has one boss at 2:00. Endless mode keeps spawning stronger bosses.
    const shouldSpawnBoss = endless
      ? (!activeBoss && state.runTime >= state.nextBossAt)
      : (!state.bossSpawned && state.runTime >= BOSS_SPAWN_TIME);
    if (shouldSpawnBoss) {
      const boss = spawnEnemy('boss', null, null, true);
      if (boss) {
        state.bossSpawned = true;
        activeBoss = boss;
        camera.shake = Math.max(camera.shake, .72);
        playBossRoar();
        if (endless) {
          state.bossCount += 1;
          state.nextBossAt = state.runTime + 90;
          showWaveBanner('ENDLESS BOSS', `第 ${state.bossCount} 次 · 期末大魔王`, 'Boss 会持续变强，尽量拉开距离！', 3500);
        } else {
          state.bossCount = 1;
          showWaveBanner('FINAL BOSS', '期末大魔王降临', '尽量拉开距离，别被它贴脸！', 3500);
        }
      }
    }
  }
  function updateSurvival(dt) {
    state.runTime += dt;
    updateSkill(dt);
    updateVoidEffects(dt);
    updateSpawning(dt);
    updatePlayer(dt);
    updateWeapons(dt);
    updateProjectiles(dt);
    if (!state.resultOpen) updateEnemies(dt);
    if (!state.resultOpen) updateCollectibles(dt);
    if (!state.resultOpen && stats.regen > 0 && player.hp > 0 && player.hp < stats.maxHp) {
      player.hp = Math.min(stats.maxHp, player.hp + stats.regen * stats.healMultiplier * dt);
    }
    updateCamera(dt);
    if (!isEndlessMode() && !state.resultOpen && state.runTime >= RUN_DURATION) endRun(true);
  }

  // ---------- Wave / level-up / result overlays ----------
  function showWaveBanner(kicker, title, text, duration = 2600) {
    if (waveTimer) clearTimeout(waveTimer);
    waveBannerKicker.textContent = kicker;
    waveBannerTitle.textContent = title;
    waveBannerText.textContent = text;
    waveBanner.classList.remove('is-visible');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => waveBanner.classList.add('is-visible'));
    });
    waveTimer = setTimeout(() => {
      waveBanner.classList.remove('is-visible');
      waveTimer = 0;
    }, duration);
  }

  function triggerLevelUpFlash() {
    if (levelFlashTimer) clearTimeout(levelFlashTimer);
    levelUpFlash.classList.remove('is-visible');
    skillFlash.classList.remove('is-visible');
    xpBar.classList.remove('is-levelup');
    void levelUpFlash.offsetWidth;
    levelUpFlash.classList.add('is-visible');
    xpBar.classList.add('is-levelup');
    levelFlashTimer = setTimeout(() => {
      levelUpFlash.classList.remove('is-visible');
      xpBar.classList.remove('is-levelup');
      levelFlashTimer = 0;
    }, 1400);
  }

  function openUpgradeSelection() {
    if (state.levelUpOpen || state.resultOpen || state.pendingLevelUps <= 0) return;
    state.levelUpOpen = true;
    cancelAutoMove();
    clearInputs();
    state.pendingLevelUps = Math.max(1, state.pendingLevelUps);

    const pool = getAvailableUpgrades();
    const synthesisPool = getAvailableSynthesisUpgrades();
    // Maxed generic upgrades are removed from the pool, so they can never be offered again.
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const guaranteedSynthesis = synthesisPool.slice(0, 2);
    currentUpgradeChoices = [...guaranteedSynthesis, ...pool.slice(0, 3 - guaranteedSynthesis.length)];
    if (currentUpgradeChoices.length < 3) {
      currentUpgradeChoices.push(...synthesisPool.slice(guaranteedSynthesis.length, 3 - pool.slice(0, 3 - guaranteedSynthesis.length).length));
    }
    if (!currentUpgradeChoices.length) {
      // Every generic upgrade is at max level: grant no stats and show no further choices.
      state.levelUpOpen = false;
      currentUpgradeChoices = [];
      state.pendingLevelUps = 0;
      upgradeOverlay.hidden = true;
      state.lastFrame = performance.now();
      showToast('所有通用技能都已满级，不会继续升级，也不会再获得额外强化。', 2600, 'success');
      updateHUD(true);
      return;
    }

    upgradeCards.innerHTML = '';
    currentUpgradeChoices.forEach((upgrade, index) => {
      const current = upgradeLevel(upgrade.id);
      const next = current + 1;
      const synthesis = !!upgrade.synthesis;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'upgrade-card' + (current === 0 ? ' is-new' : '') + (synthesis ? ` is-synthesis tier-${upgrade.tier}` : '');
      card.dataset.upgradeIndex = String(index);
      card.setAttribute('aria-label', `${upgrade.name}：${upgrade.description(next)}`);
      const pipCount = synthesis ? (upgrade.components?.length || 1) : upgrade.max;
      const pips = Array.from({ length: pipCount }, (_, i) => `<i class="${synthesis || i < next ? 'is-on' : ''}"></i>`).join('');
      const levelLabel = synthesis ? `${upgrade.tierLabel}合成` : (current === 0 ? '新技能' : `Lv.${next} / ${upgrade.max}`);
      const recipe = synthesis ? `<span class="upgrade-recipe">配方：${upgrade.recipeLabel}</span>` : '';
      card.innerHTML = `
        <span class="upgrade-card-top">
          <span class="upgrade-card-icon">${upgrade.icon}</span>
          <span class="upgrade-card-level">${levelLabel}</span>
        </span>
        <h3>${upgrade.name}</h3>
        ${recipe}
        <p>${upgrade.description(next)}</p>
        <span class="upgrade-card-foot">
          <span class="upgrade-pips">${pips}</span>
          <span class="upgrade-card-key">${index + 1}</span>
        </span>`;
      card.addEventListener('click', () => chooseUpgrade(index));
      upgradeCards.appendChild(card);
    });

    upgradeLevelNote.textContent = `LEVEL ${stats.level} · 还有 ${state.pendingLevelUps} 次选择`;
    upgradeOverlay.hidden = false;
    state.lastFrame = performance.now();
  }

  function chooseUpgrade(index) {
    if (!state.levelUpOpen) return;
    const upgrade = currentUpgradeChoices[index];
    if (!upgrade) return;

    const currentLevel = upgradeLevel(upgrade.id);
    if (currentLevel >= upgrade.max || (upgrade.synthesis && !canSynthesize(upgrade))) {
      // Stale/maxed choice safety: never allow a generic skill to exceed its max level.
      upgradeOverlay.hidden = true;
      state.levelUpOpen = false;
      currentUpgradeChoices = [];
      state.lastFrame = performance.now();
      if (state.pendingLevelUps > 0) {
        if (upgradeReturnTimer) clearTimeout(upgradeReturnTimer);
        upgradeReturnTimer = setTimeout(() => {
          upgradeReturnTimer = 0;
          openUpgradeSelection();
        }, 190);
      } else {
        updateHUD(true);
      }
      return;
    }

    const nextLevel = Math.min(upgrade.max, currentLevel + 1);
    stats.upgradeCounts[upgrade.id] = nextLevel;
    upgrade.apply();
    state.pendingLevelUps = Math.max(0, state.pendingLevelUps - 1);
    playUpgradePick();
    upgradeOverlay.hidden = true;
    state.levelUpOpen = false;
    currentUpgradeChoices = [];
    updateWeaponRack();
    updateHUD(true);
    state.lastFrame = performance.now();

    if (upgrade.synthesis) {
      playSkillReady();
      showToast(`合成成功！获得${upgrade.tierLabel}通用技能「${upgrade.name}」。`, 2400, 'success');
    } else if (nextLevel >= upgrade.max) {
      showToast(`「${upgrade.name}」已满级，之后不会再出现在升级选择中。`, 1900, 'success');
    }

    if (state.pendingLevelUps > 0) {
      if (upgradeReturnTimer) clearTimeout(upgradeReturnTimer);
      upgradeReturnTimer = setTimeout(() => {
        upgradeReturnTimer = 0;
        openUpgradeSelection();
      }, 190);
    }
  }

  function endRun(victory) {
    if (state.resultOpen) return;
    const endless = isEndlessMode();
    const effectiveVictory = victory && !endless;
    state.resultOpen = true;
    state.victory = effectiveVictory;
    state.levelUpOpen = false;
    upgradeOverlay.hidden = true;
    bossBar.hidden = true;
    waveBanner.classList.remove('is-visible');
    clearInputs();
    cancelAutoMove();
    state.lastFrame = performance.now();

    resultOverlay.classList.toggle('is-victory', effectiveVictory);
    resultOverlay.classList.toggle('is-defeat', !effectiveVictory);
    resultOverlay.classList.toggle('is-endless', endless);

    if (endless) {
      const best = saveEndlessBest(state.runTime);
      resultEmblem.textContent = '∞';
      resultKicker.textContent = 'ENDLESS RUN COMPLETE';
      resultTitle.textContent = '无尽挑战结束';
      resultSubtitle.textContent = `你坚持了 ${formatElapsed(state.runTime)}，击败了 ${stats.kills} 个敌人。最佳纪录：${formatElapsed(best)}。下次试试活得更久。`;
      resultTime.textContent = formatElapsed(state.runTime);
    } else {
      const remaining = Math.max(0, RUN_DURATION - state.runTime);
      resultEmblem.textContent = effectiveVictory ? '☀' : '☾';
      resultKicker.textContent = effectiveVictory ? 'SURVIVED THE NIGHT' : 'THE NIGHT TOOK YOU';
      resultTitle.textContent = effectiveVictory ? '成功逃离！' : '倒在了天亮前';
      resultSubtitle.textContent = effectiveVictory
        ? '天亮了，怪群在晨光里退散。你撑过了整个夜晚。'
        : `再坚持 ${formatTime(remaining)} 就到天亮了。下次先保命，再升级。`;
      resultTime.textContent = formatTime(effectiveVictory ? RUN_DURATION : state.runTime);
    }
    resultKills.textContent = String(stats.kills);
    resultLevel.textContent = 'LV.' + stats.level;
    resultOverlay.hidden = false;

    const reportedRunTime = effectiveVictory ? RUN_DURATION : state.runTime;
    window.dispatchEvent(new CustomEvent('bfsu:run-ended', {
      detail: {
        runId: 'run-' + Date.now() + '-' + Math.floor(Math.random() * 1000000),
        mode: endless ? 'endless' : 'normal',
        runTime: Number(Math.max(0, reportedRunTime).toFixed(2)),
        kills: stats.kills,
        level: stats.level,
        victory: effectiveVictory
      }
    }));

    if (effectiveVictory) {
      spawnConfetti(140);
      playVictory();
    } else {
      camera.shake = Math.max(camera.shake, .7);
      playDefeat();
    }
    updateHUD(true);
    refreshEndlessBestLabel();
    drawMiniMap();
  }



  // ---------- Survivors rendering ----------
  function isVisible(x, y, pad = 80) {
    const halfW = state.viewW / (2 * state.zoom) + pad;
    const halfH = state.viewH / (2 * state.zoom) + pad;
    return Math.abs(wrapDelta(x - camera.x, WORLD.w)) < halfW && Math.abs(wrapDelta(y - camera.y, WORLD.h)) < halfH;
  }

  function forEachWrappedNear(x, y, pad, callback) {
    const halfW = state.viewW / (2 * state.zoom) + pad;
    const halfH = state.viewH / (2 * state.zoom) + pad;
    const px = wrapNear(x, camera.x, WORLD.w);
    const py = wrapNear(y, camera.y, WORLD.h);
    if (Math.abs(px - camera.x) <= halfW && Math.abs(py - camera.y) <= halfH) callback(px, py);
  }
  function drawDustLayer(c) {
    for (let i = 0; i < dust.length; i++) {
      const p = dust[i];
      const a = clamp(p.life / p.maxLife, 0, 1);
      const x = wrapNear(p.x, camera.x, WORLD.w);
      const y = wrapNear(p.y, camera.y, WORLD.h);
      c.fillStyle = `rgba(${p.color || '246, 232, 200'}, ${a * .38})`;
      c.beginPath();
      c.ellipse(x, y, p.size, p.size * .55, 0, 0, TAU);
      c.fill();
    }
  }

  function drawMagnetLinks(c) {
    if (!xpGems.length) return;
    const baseAlpha = state.magnetTime > 0 ? .28 + Math.sin(state.time * 8) * .08 : .2;
    const px = wrapNear(player.x, camera.x, WORLD.w);
    const py = wrapNear(player.y, camera.y, WORLD.h);
    c.save();
    c.lineWidth = 2;
    for (let i = 0; i < xpGems.length; i++) {
      const g = xpGems[i];
      if (g.dead || !g.forcedPull) continue;
      const gx = wrapNear(g.x, camera.x, WORLD.w);
      const gy = wrapNear(g.y, camera.y, WORLD.h);
      const grad = c.createLinearGradient(gx, gy, px, py - 10);
      grad.addColorStop(0, `rgba(135, 234, 247, ${baseAlpha * .4})`);
      grad.addColorStop(.55, `rgba(135, 234, 247, ${baseAlpha})`);
      grad.addColorStop(1, `rgba(255, 229, 153, ${baseAlpha * .75})`);
      c.strokeStyle = grad;
      c.setLineDash([6, 9]);
      c.lineDashOffset = -state.time * 48;
      c.beginPath();
      c.moveTo(gx, gy - 8);
      c.quadraticCurveTo((gx + px) / 2 + Math.sin(state.time * 3 + i) * 16, (gy + py) / 2 - 20, px, py - 10);
      c.stroke();
    }
    c.setLineDash([]);
    c.restore();
  }

  function drawMagnetAura(c) {
    if (state.magnetTime <= 0) return;
    const alpha = clamp(state.magnetTime / .8, 0, 1);
    const pulse = (Math.sin(state.time * 8) + 1) / 2;
    c.save();
    c.translate(wrapNear(player.x, camera.x, WORLD.w), wrapNear(player.y, camera.y, WORLD.h) - 22);
    c.globalCompositeOperation = 'lighter';
    const glow = c.createRadialGradient(0, 0, 16, 0, 0, 128 + pulse * 8);
    glow.addColorStop(0, `rgba(124, 232, 246, ${alpha * .14})`);
    glow.addColorStop(.55, `rgba(91, 199, 222, ${alpha * .07})`);
    glow.addColorStop(1, 'rgba(91, 199, 222, 0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(0, 0, 136, 0, TAU);
    c.fill();
    c.strokeStyle = `rgba(139, 235, 248, ${alpha * (.48 + pulse * .2)})`;
    c.lineWidth = 3;
    c.setLineDash([10, 12]);
    c.lineDashOffset = state.time * 42;
    c.beginPath();
    c.arc(0, 0, 90 + pulse * 8, 0, TAU);
    c.stroke();
    c.strokeStyle = `rgba(255, 226, 151, ${alpha * .38})`;
    c.lineWidth = 2;
    c.setLineDash([4, 14]);
    c.lineDashOffset = -state.time * 36;
    c.beginPath();
    c.arc(0, 0, 112 + pulse * 4, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    c.restore();
  }
  function drawRoute(c) {
    if (!autoMove.active || !autoMove.target) return;
    const points = [{ x: player.x, y: player.y + 14 }, ...autoMove.path.slice(autoMove.index)].map((point) => ({
      x: wrapNear(point.x, camera.x, WORLD.w),
      y: wrapNear(point.y, camera.y, WORLD.h)
    }));
    if (!points.length) return;
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(points[0].x, points[0].y + 11);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i].x, points[i].y + 11);
    c.strokeStyle = 'rgba(44, 37, 25, .2)';
    c.lineWidth = 6;
    c.setLineDash([9, 13]);
    c.lineDashOffset = -state.time * 30;
    c.stroke();
    c.strokeStyle = 'rgba(154, 216, 191, .9)';
    c.lineWidth = 3;
    c.setLineDash([9, 13]);
    c.lineDashOffset = -state.time * 30;
    c.stroke();
    c.setLineDash([]);

    const target = {
      x: wrapNear(autoMove.target.x, camera.x, WORLD.w),
      y: wrapNear(autoMove.target.y, camera.y, WORLD.h)
    };
    const pulse = (Math.sin(state.time * 5) + 1) / 2;
    c.translate(target.x, target.y + 10);
    c.scale(1, .55);
    c.strokeStyle = `rgba(154, 216, 191, ${.5 + pulse * .3})`;
    c.lineWidth = 4;
    c.beginPath();
    c.arc(0, 0, 17 + pulse * 8, 0, TAU);
    c.stroke();
    c.restore();
    c.save();
    c.translate(target.x, target.y - 2 - Math.sin(state.time * 4.6) * 4);
    c.rotate(Math.PI / 4);
    c.fillStyle = '#a7e3ce';
    c.strokeStyle = '#19423d';
    c.lineWidth = 3;
    rr(c, -7, -7, 14, 14, 3);
    c.fill();
    c.stroke();
    c.restore();
  }

  function drawXpGem(c, gem) {
    if (!isVisible(gem.x, gem.y, 35)) return;
    const bob = Math.sin(state.time * 4.6 + gem.seed) * 3;
    const pulse = .75 + Math.sin(state.time * 6 + gem.seed) * .18;
    c.save();
    c.translate(wrapNear(gem.x, camera.x, WORLD.w), wrapNear(gem.y, camera.y, WORLD.h) - 8 + bob);
    c.fillStyle = `rgba(119, 222, 207, ${.13 * pulse})`;
    c.beginPath();
    c.arc(0, 0, 22, 0, TAU);
    c.fill();
    c.rotate(Math.PI / 4 + Math.sin(state.time * 2 + gem.seed) * .12);
    c.fillStyle = gem.value >= 20 ? '#ffe08f' : '#8fe5d1';
    c.strokeStyle = gem.value >= 20 ? '#7b4a25' : '#19534e';
    c.lineWidth = 2.6;
    const s = gem.value >= 20 ? 8.5 : 6.5;
    rr(c, -s, -s, s * 2, s * 2, 2.5);
    c.fill();
    c.stroke();
    c.fillStyle = 'rgba(255, 255, 255, .68)';
    rr(c, -s * .5, -s * .5, s * .7, s * .7, 1.2);
    c.fill();
    c.restore();
  }

  function drawPickup(c, pickup) {
    if (!isVisible(pickup.x, pickup.y, 55)) return;
    const isMagnet = pickup.type === 'magnet';
    const bob = Math.sin(state.time * 4.2 + pickup.age * 2) * 3;
    const blink = isMagnet ? 1 : pickup.age > 12 ? .48 + Math.sin(state.time * 12) * .35 : 1;
    c.save();
    c.globalAlpha = blink;
    c.translate(wrapNear(pickup.x, camera.x, WORLD.w), wrapNear(pickup.y, camera.y, WORLD.h) - 7 + bob);

    if (isMagnet) {
      const pulse = 1 + Math.sin(state.time * 5.4 + pickup.age) * .08;
      c.fillStyle = 'rgba(111, 224, 242, .17)';
      c.beginPath();
      c.arc(0, 0, 34 * pulse, 0, TAU);
      c.fill();
      c.strokeStyle = `rgba(142, 233, 247, ${.45 + Math.sin(state.time * 4.5) * .18})`;
      c.lineWidth = 2.5;
      c.setLineDash([7, 7]);
      c.lineDashOffset = -state.time * 26;
      c.beginPath();
      c.arc(0, 0, 29 * pulse, 0, TAU);
      c.stroke();
      c.setLineDash([]);

      c.save();
      c.rotate(-.28 + Math.sin(state.time * 2.6 + pickup.age) * .12);
      c.shadowColor = '#7fe6f2';
      c.shadowBlur = 18;
      c.lineCap = 'butt';
      c.lineWidth = 10;
      c.strokeStyle = '#65c5d6';
      c.beginPath();
      c.arc(0, 3, 15, 0, Math.PI);
      c.stroke();
      c.strokeStyle = '#dc5866';
      c.beginPath();
      c.arc(0, 3, 15, Math.PI * .5, Math.PI);
      c.stroke();
      c.strokeStyle = '#fff2d2';
      c.lineCap = 'round';
      c.lineWidth = 10;
      c.beginPath();
      c.moveTo(-15, 3);
      c.lineTo(-15, -7);
      c.moveTo(15, 3);
      c.lineTo(15, -7);
      c.stroke();
      c.strokeStyle = 'rgba(255, 255, 255, .42)';
      c.lineWidth = 2.5;
      c.beginPath();
      c.arc(0, 3, 15, Math.PI * 1.05, Math.PI * 1.48);
      c.stroke();
      c.restore();

      // Two tiny magnetic sparks orbiting the item.
      for (let k = 0; k < 2; k++) {
        const a = state.time * 3.4 + k * Math.PI + pickup.age;
        c.fillStyle = k === 0 ? '#9aedf6' : '#ffd485';
        c.beginPath();
        c.arc(Math.cos(a) * 26, Math.sin(a) * 16 - 3, 2.4, 0, TAU);
        c.fill();
      }

      c.fillStyle = 'rgba(14, 45, 48, .88)';
      rr(c, -23, 24, 46, 17, 8);
      c.fill();
      c.strokeStyle = 'rgba(142, 233, 247, .48)';
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = '#b5f3f8';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = '800 9px "Microsoft YaHei", sans-serif';
      c.fillText('磁铁', 0, 33);
      c.restore();
      return;
    }

    c.fillStyle = 'rgba(154, 216, 191, .18)';
    c.beginPath();
    c.arc(0, 0, 27, 0, TAU);
    c.fill();
    // Saucer and cup.
    c.fillStyle = 'rgba(20, 48, 42, .25)';
    c.beginPath();
    c.ellipse(2, 13, 18, 6, 0, 0, TAU);
    c.fill();
    rr(c, -10, -7, 20, 20, 6);
    c.fillStyle = '#fff1d5';
    c.fill();
    c.strokeStyle = '#703044';
    c.lineWidth = 2.5;
    c.stroke();
    c.strokeStyle = '#703044';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(11, 2, 6, -Math.PI * .5, Math.PI * .5);
    c.stroke();
    c.fillStyle = '#70402f';
    c.beginPath();
    c.ellipse(0, -6, 9.5, 4.3, 0, 0, TAU);
    c.fill();
    c.strokeStyle = 'rgba(255, 246, 227, .58)';
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-4, -12);
    c.quadraticCurveTo(-8, -17, -4, -21);
    c.moveTo(3, -12);
    c.quadraticCurveTo(0, -17, 3, -21);
    c.stroke();
    c.restore();
  }

  function drawProjectile(c, p) {
    if (!isVisible(p.x, p.y, 45)) return;
    const px = wrapNear(p.x, camera.x, WORLD.w);
    const py = wrapNear(p.y, camera.y, WORLD.h);
    const tailX = px - p.vx * .038;
    const tailY = py - p.vy * .038;
    c.save();
    const critical = !!p.crit;
    const grad = c.createLinearGradient(tailX, tailY, px, py);
    grad.addColorStop(0, critical ? 'rgba(255, 196, 80, 0)' : 'rgba(255, 210, 126, 0)');
    grad.addColorStop(.7, critical ? 'rgba(255, 211, 112, .62)' : 'rgba(255, 210, 126, .46)');
    grad.addColorStop(1, critical ? 'rgba(255, 249, 202, 1)' : 'rgba(255, 239, 202, .9)');
    c.strokeStyle = grad;
    c.lineWidth = Math.max(4, p.radius * .85) * (critical ? 1.28 : 1);
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(tailX, tailY);
    c.lineTo(px, py);
    c.stroke();

    c.translate(px, py);
    c.rotate(p.angle);
    c.shadowColor = critical ? '#ffca55' : '#ffd98c';
    c.shadowBlur = critical ? 24 : 14;
    const s = p.radius / 7.5 * (critical ? 1.12 : 1);
    c.fillStyle = critical ? '#fff3b0' : '#ffe5a6';
    c.strokeStyle = '#6c2d3a';
    c.lineWidth = 2.8;
    c.beginPath();
    c.moveTo(13 * s, 0);
    c.lineTo(-8 * s, -6.5 * s);
    c.lineTo(-3.2 * s, 0);
    c.lineTo(-8 * s, 6.5 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.shadowBlur = 0;
    c.strokeStyle = 'rgba(108, 45, 58, .45)';
    c.lineWidth = 1.7;
    c.beginPath();
    c.moveTo(-3.2 * s, 0);
    c.lineTo(10 * s, 0);
    c.stroke();
    c.restore();
  }

  function drawOrbitSet(c, centerX, centerY, angle, empowered, summonTint = false) {
    const dx = wrapNear(centerX, camera.x, WORLD.w) - centerX;
    const dy = wrapNear(centerY, camera.y, WORLD.h) - centerY;
    c.save();
    c.translate(dx, dy);
    const orbs = getOrbitPositions(centerX, centerY, angle);
    for (let i = 0; i < orbs.length; i++) {
      const orb = orbs[i];
      const pulse = 1 + Math.sin(state.time * 6 + i) * .06;
      c.save();
      c.translate(orb.x, orb.y);
      c.fillStyle = empowered
        ? 'rgba(255, 214, 116, .22)'
        : summonTint
          ? 'rgba(249, 163, 194, .19)'
          : 'rgba(154, 216, 191, .15)';
      c.beginPath();
      c.arc(0, 0, (empowered ? 32 : 29) * pulse, 0, TAU);
      c.fill();
      c.shadowColor = empowered ? '#ffd15c' : summonTint ? '#f49abb' : '#9ad8bf';
      c.shadowBlur = empowered ? 24 : 16;
      c.fillStyle = empowered
        ? (i % 2 ? '#fff0b4' : '#ffd86f')
        : summonTint
          ? (i % 2 ? '#ffe0ea' : '#f5a6c0')
          : (i % 2 ? '#ffe09a' : '#a8ead0');
      c.strokeStyle = '#173f3b';
      c.lineWidth = 3.5;
      c.beginPath();
      c.arc(0, 0, ORBIT_HIT_RADIUS * pulse, 0, TAU);
      c.fill();
      c.stroke();
      c.shadowBlur = 0;
      // Paw pad + toes.
      c.fillStyle = summonTint ? '#783248' : '#6a2d3c';
      c.beginPath();
      c.ellipse(0, 3.4, 5.1, 4.2, 0, 0, TAU);
      c.fill();
      for (let k = -1; k <= 1; k++) {
        c.beginPath();
        c.ellipse(k * 4.5, -3.8 - Math.abs(k) * .8, 2.2, 2.8, k * .25, 0, TAU);
        c.fill();
      }
      c.restore();
    }
    c.restore();
  }

  function drawOrbitOrbs(c) {
    if (stats.orbitLevel <= 0) return;
    drawOrbitSet(c, player.x, player.y - 8, stats.orbitAngle, skill.active, false);
    if (exSkill.active) drawOrbitSet(c, exSkill.summon.x, exSkill.summon.y - 8, exSkill.summon.orbitAngle, false, true);
  }

  function drawSparks(c) {
    for (let i = 0; i < sparks.length; i++) {
      const p = sparks[i];
      if (!isVisible(p.x, p.y, 30)) continue;
      const a = clamp(p.life / p.maxLife, 0, 1);
      const sx = wrapNear(p.x, camera.x, WORLD.w);
      const sy = wrapNear(p.y, camera.y, WORLD.h);
      c.save();
      c.globalAlpha = a;
      c.strokeStyle = p.color;
      c.fillStyle = p.color;
      c.lineWidth = Math.max(1.5, p.size * .55);
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(sx, sy);
      c.lineTo(sx - p.vx * .035, sy - p.vy * .035);
      c.stroke();
      c.beginPath();
      c.arc(sx, sy, p.size * .55, 0, TAU);
      c.fill();
      c.restore();
    }
  }

  function drawVoidEffects(c) {
    // Persistent 3-second guitar guard: rotating item, musical notes, and knockback aura.
    if (voidSkill.guitarRemaining > 0) {
      const alpha = clamp(voidSkill.guitarRemaining / .45, 0, 1);
      const pulse = (Math.sin(state.time * 7) + 1) / 2;
      c.save();
      c.translate(wrapNear(player.x, camera.x, WORLD.w) - player.x, wrapNear(player.y, camera.y, WORLD.h) - player.y);
      c.save();
      c.translate(player.x, player.y - 12);
      c.globalCompositeOperation = 'lighter';
      const guardGlow = c.createRadialGradient(0, 0, 28, 0, 0, voidSkill.radius + 18);
      guardGlow.addColorStop(0, `rgba(146, 238, 205, ${alpha * .16})`);
      guardGlow.addColorStop(.62, `rgba(92, 204, 186, ${alpha * .08})`);
      guardGlow.addColorStop(1, 'rgba(92, 204, 186, 0)');
      c.fillStyle = guardGlow;
      c.beginPath();
      c.arc(0, 0, voidSkill.radius + 18, 0, TAU);
      c.fill();
      c.strokeStyle = `rgba(160, 244, 216, ${alpha * (.55 + pulse * .22)})`;
      c.lineWidth = 3.5;
      c.setLineDash([13, 11]);
      c.lineDashOffset = state.time * 48;
      c.beginPath();
      c.arc(0, 0, voidSkill.radius - pulse * 5, 0, TAU);
      c.stroke();
      c.strokeStyle = `rgba(255, 219, 132, ${alpha * .46})`;
      c.lineWidth = 3;
      c.setLineDash([6, 15]);
      c.lineDashOffset = -state.time * 38;
      c.beginPath();
      c.arc(0, 0, 132 + pulse * 6, 0, TAU);
      c.stroke();
      c.setLineDash([]);
      c.restore();

      // Musical notes floating around the guard.
      c.save();
      for (let i = 0; i < 6; i++) {
        const a = state.time * 1.45 + i * TAU / 6;
        const radius = 118 + Math.sin(state.time * 3 + i) * 9;
        c.globalAlpha = alpha * (.65 + Math.sin(state.time * 4 + i) * .2);
        c.fillStyle = i % 2 ? '#fff0b1' : '#9debd4';
        c.font = '900 20px Georgia, serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(i % 2 ? '♪' : '♫', player.x + Math.cos(a) * radius, player.y - 30 + Math.sin(a) * radius * .72);
      }
      c.restore();

      const orbitAngle = state.time * 2.05;
      const gx = player.x + Math.cos(orbitAngle) * 108;
      const gy = player.y - 60 + Math.sin(orbitAngle) * 52;
      const guitarImg = VOID_IMAGES.guitar;
      if (guitarImg.naturalWidth > 0) {
        c.save();
        c.translate(gx, gy);
        c.rotate(Math.sin(orbitAngle) * .22 + .18);
        c.globalAlpha = alpha;
        c.shadowColor = '#9debd4';
        c.shadowBlur = 18;
        c.drawImage(guitarImg, -34, -47, 68, 94);
        c.restore();
      }
      c.restore();
    }

    for (let i = 0; i < voidEffects.length; i++) {
      const fx = voidEffects[i];
      const t = clamp(fx.age / fx.duration, 0, 1);
      if (fx.type === 'guitarPulse') {
        const radius = 52 + (fx.radius - 52) * easeOutCubic(t);
        c.save();
        c.translate(wrapNear(fx.x, camera.x, WORLD.w), wrapNear(fx.y, camera.y, WORLD.h));
        c.strokeStyle = `rgba(151, 239, 210, ${(1 - t) * .78})`;
        c.lineWidth = 7 - t * 4;
        c.beginPath();
        c.arc(0, 0, radius, 0, TAU);
        c.stroke();
        c.strokeStyle = `rgba(255, 223, 145, ${(1 - t) * .38})`;
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(0, 0, Math.max(12, radius * .82), 0, TAU);
        c.stroke();
        c.restore();
        continue;
      }

      if (fx.type === 'snap') {
        const pop = t < .18 ? easeOutCubic(t / .18) : 1;
        const alpha = clamp((1 - t) / .28, 0, 1);
        const ringRadius = 48 + 330 * easeOutCubic(t);
        c.save();
        c.translate(wrapNear(fx.x, camera.x, WORLD.w), wrapNear(fx.y, camera.y, WORLD.h));
        c.strokeStyle = `rgba(186, 137, 255, ${(1 - t) * .86})`;
        c.lineWidth = 14 * (1 - t) + 3;
        c.shadowColor = '#b286ff';
        c.shadowBlur = 22;
        c.beginPath();
        c.arc(0, 0, ringRadius, 0, TAU);
        c.stroke();
        c.shadowBlur = 0;
        c.strokeStyle = `rgba(255, 236, 179, ${(1 - t) * .55})`;
        c.lineWidth = 3;
        c.setLineDash([10, 12]);
        c.lineDashOffset = -state.time * 52;
        c.beginPath();
        c.arc(0, 0, ringRadius * .76, 0, TAU);
        c.stroke();
        c.setLineDash([]);

        const snapImg = VOID_IMAGES.snap;
        const bob = Math.sin(state.time * 8) * 5;
        c.globalAlpha = alpha;
        c.fillStyle = `rgba(162, 114, 238, ${alpha * .18})`;
        c.beginPath();
        c.arc(0, -8 + bob, 118 * pop, 0, TAU);
        c.fill();
        if (snapImg.naturalWidth > 0) {
          c.save();
          c.translate(0, -8 + bob);
          c.scale(pop, pop);
          c.rotate(-.06 + Math.sin(state.time * 5) * .04);
          c.shadowColor = '#a770ef';
          c.shadowBlur = 28;
          c.imageSmoothingEnabled = realModeEnabled;
          c.drawImage(snapImg, -57, -103, 114, 206);
          c.restore();
        }
        c.globalAlpha = alpha;
        c.fillStyle = '#fff1c2';
        c.strokeStyle = '#5c2e65';
        c.lineWidth = 7;
        c.lineJoin = 'round';
        c.font = '900 36px "STKaiti", "KaiTi", "Microsoft YaHei", sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const snapText = t < .55 ? '啪！' : '半数消失';
        c.strokeText(snapText, 118, -58);
        c.fillText(snapText, 118, -58);
        c.restore();
        continue;
      }

      if (fx.type === 'bolt') {
        const fade = clamp((fx.duration - fx.age) / .45, 0, 1) * clamp(fx.age / .08, 0, 1);
        c.save();
        c.translate(wrapNear(fx.x, camera.x, WORLD.w), wrapNear(fx.y, camera.y, WORLD.h));

        // Bright slipstream behind the target-locked item.
        const tailX = -fx.dirX * 190;
        const tailY = -fx.dirY * 190;
        const trail = c.createLinearGradient(tailX, tailY, 0, 0);
        trail.addColorStop(0, 'rgba(119, 225, 246, 0)');
        trail.addColorStop(.55, `rgba(119, 225, 246, ${fade * .34})`);
        trail.addColorStop(1, `rgba(255, 231, 158, ${fade * .86})`);
        c.strokeStyle = trail;
        c.lineWidth = 30;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(tailX, tailY);
        c.lineTo(-fx.dirX * 18, -fx.dirY * 18);
        c.stroke();
        c.strokeStyle = `rgba(255, 247, 215, ${fade * .8})`;
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(tailX * .7, tailY * .7);
        c.lineTo(0, 0);
        c.stroke();

        c.strokeStyle = `rgba(131, 231, 247, ${fade * .52})`;
        c.lineWidth = 3;
        c.setLineDash([9, 9]);
        c.lineDashOffset = -state.time * 70;
        c.beginPath();
        c.arc(0, 0, 38 + Math.sin(state.time * 12) * 4, 0, TAU);
        c.stroke();
        c.setLineDash([]);

        const boltImg = VOID_IMAGES.bolt;
        if (boltImg.naturalWidth > 0) {
          c.save();
          c.rotate(fx.angle + Math.PI / 2);
          c.shadowColor = '#ffd98c';
          c.shadowBlur = 24;
          c.drawImage(boltImg, -18, -105, 36, 210);
          c.restore();
        }
        c.restore();
      }
    }
  }
  function drawFloaters(c) {
    for (let i = 0; i < floaters.length; i++) {
      const f = floaters[i];
      if (!isVisible(f.x, f.y, 50)) continue;
      const progress = 1 - f.life / f.maxLife;
      const alpha = f.life < .16 ? clamp(f.life / .16, 0, 1) : 1;
      const pop = f.crit ? 1 + Math.max(0, .34 - progress * 1.1) : 1;
      c.save();
      c.translate(wrapNear(f.x, camera.x, WORLD.w), wrapNear(f.y, camera.y, WORLD.h));
      c.scale(pop, pop);
      c.globalAlpha = alpha;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = f.crit ? '900 19px "Microsoft YaHei", sans-serif' : '800 13px "Microsoft YaHei", sans-serif';
      c.lineJoin = 'round';
      c.lineWidth = f.crit ? 5 : 3.5;
      c.strokeStyle = 'rgba(45, 22, 18, .9)';
      c.strokeText(f.text, 0, 0);
      c.fillStyle = f.crit ? '#ffe17f' : '#fff6e3';
      c.fillText(f.text, 0, 0);
      c.restore();
    }
  }

  function drawShockwaves(c) {
    for (let i = 0; i < shockwaves.length; i++) {
      const wave = shockwaves[i];
      if (!isVisible(wave.x, wave.y, wave.radius + 40)) continue;
      const t = clamp(1 - wave.life / wave.maxLife, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const radius = 46 + (wave.radius - 46) * eased;
      const alpha = Math.max(0, 1 - t * .96);
      c.save();
      c.translate(wrapNear(wave.x, camera.x, WORLD.w), wrapNear(wave.y, camera.y, WORLD.h));

      // Warm flash filling the circular impact area.
      const glow = c.createRadialGradient(0, 0, radius * .08, 0, 0, radius);
      glow.addColorStop(0, `rgba(255, 247, 205, ${alpha * .18})`);
      glow.addColorStop(.52, `rgba(255, 209, 112, ${alpha * .09})`);
      glow.addColorStop(1, `rgba(255, 194, 82, 0)`);
      c.fillStyle = glow;
      c.beginPath();
      c.arc(0, 0, radius, 0, TAU);
      c.fill();

      // Main expanding shock ring.
      c.strokeStyle = `rgba(255, 225, 148, ${alpha * .95})`;
      c.lineWidth = 3 + 15 * (1 - t);
      c.shadowColor = '#ffc65c';
      c.shadowBlur = 18 * alpha;
      c.beginPath();
      c.arc(0, 0, radius, 0, TAU);
      c.stroke();
      c.shadowBlur = 0;

      // Inner dashed pressure ring.
      c.strokeStyle = `rgba(126, 45, 61, ${alpha * .62})`;
      c.lineWidth = 5;
      c.setLineDash([18, 13]);
      c.lineDashOffset = -state.time * 42;
      c.beginPath();
      c.arc(0, 0, Math.max(12, radius * .79), 0, TAU);
      c.stroke();
      c.setLineDash([]);

      // Radial cracks / palm impact streaks.
      for (let k = 0; k < 14; k++) {
        const angle = k * TAU / 14 + (wave.x * .013) % 1;
        const inner = Math.max(10, radius * (.32 + (k % 3) * .04));
        const outer = radius * (.72 + (k % 2) * .12);
        c.strokeStyle = `rgba(255, 239, 187, ${alpha * .45})`;
        c.lineWidth = 2.4;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
        c.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
        c.stroke();
      }
      c.restore();
    }
  }
  function traceGhostBody(c, r, bob) {
    const cy = -r * .18 + bob;
    c.beginPath();
    c.moveTo(-r, cy);
    c.arc(0, cy, r, Math.PI, 0);
    c.lineTo(r, r * .48 + bob);
    c.quadraticCurveTo(r * .8, r * .84 + bob, r * .48, r * .48 + bob);
    c.quadraticCurveTo(r * .24, r * .84 + bob, 0, r * .48 + bob);
    c.quadraticCurveTo(-r * .24, r * .84 + bob, -r * .48, r * .48 + bob);
    c.quadraticCurveTo(-r * .8, r * .84 + bob, -r, r * .48 + bob);
    c.closePath();
  }

  function drawEnemy(c, enemy) {
    if (!enemy.alive || !isVisible(enemy.x, enemy.y, enemy.r * 2 + 40)) return;
    const ex = wrapNear(enemy.x, camera.x, WORLD.w);
    const ey = wrapNear(enemy.y, camera.y, WORLD.h);
    c.save();
    c.translate(ex - enemy.x, ey - enemy.y);
    const cfg = ENEMY_TYPES[enemy.type];
    const r = enemy.r;
    const bob = Math.sin(state.time * 3.6 + enemy.wobbleSeed) * (r * .09 + 1.4);
    const lookX = (player.x - enemy.x) / (Math.hypot(player.x - enemy.x, player.y - enemy.y) || 1);
    const lookY = (player.y - enemy.y) / (Math.hypot(player.x - enemy.x, player.y - enemy.y) || 1);

    c.save();
    // Ground shadow.
    c.fillStyle = 'rgba(12, 34, 29, .24)';
    c.beginPath();
    c.ellipse(enemy.x + r * .18, enemy.y + r * .34, r * .96, r * .35, 0, 0, TAU);
    c.fill();

    // Boss aura becomes red and faster when enraged.
    if (enemy.isBoss) {
      const pulse = (Math.sin(state.time * 4.2) + 1) / 2;
      const auraColor = enemy.enraged ? '244, 87, 111' : '158, 116, 217';
      const g = c.createRadialGradient(enemy.x, enemy.y - r * .35, r * .25, enemy.x, enemy.y - r * .35, r * 1.7);
      g.addColorStop(0, `rgba(${auraColor}, ${.14 + pulse * .08})`);
      g.addColorStop(.55, `rgba(${auraColor}, ${.07 + pulse * .04})`);
      g.addColorStop(1, `rgba(${auraColor}, 0)`);
      c.fillStyle = g;
      c.beginPath();
      c.arc(enemy.x, enemy.y - r * .35, r * 1.7, 0, TAU);
      c.fill();
    }

    c.translate(enemy.x, enemy.y);
    let bodyFill = cfg.body[0];
    if (enemy.isBoss || enemy.type === 'brute') {
      const bodyGradient = c.createLinearGradient(0, -r * 1.3, 0, r * .7);
      bodyGradient.addColorStop(0, cfg.body[0]);
      bodyGradient.addColorStop(1, cfg.body[1]);
      bodyFill = bodyGradient;
    }
    traceGhostBody(c, r, bob);
    c.fillStyle = bodyFill;
    c.fill();
    c.strokeStyle = 'rgba(17, 38, 38, .48)';
    c.lineWidth = Math.max(2.2, r * .105);
    c.stroke();

    // Moonlit top highlight.
    c.fillStyle = 'rgba(255, 255, 255, .17)';
    c.beginPath();
    c.ellipse(-r * .33, -r * .68 + bob, r * .37, r * .2, -.45, 0, TAU);
    c.fill();

    // Little arms.
    c.fillStyle = cfg.body[1];
    c.beginPath();
    c.ellipse(-r * .98, -r * .05 + bob, r * .25, r * .4, -.45, 0, TAU);
    c.fill();
    c.beginPath();
    c.ellipse(r * .98, -r * .05 + bob, r * .25, r * .4, .45, 0, TAU);
    c.fill();

    const cy = -r * .18 + bob;
    // Runner horns.
    if (enemy.type === 'runner') {
      c.fillStyle = cfg.accent;
      c.strokeStyle = 'rgba(77, 31, 49, .65)';
      c.lineWidth = 2;
      [-1, 1].forEach((side) => {
        c.beginPath();
        c.moveTo(side * r * .44, cy - r * .82);
        c.lineTo(side * r * .72, cy - r * 1.42);
        c.lineTo(side * r * .84, cy - r * .68);
        c.closePath();
        c.fill();
        c.stroke();
      });
    }

    // Boss crown.
    if (enemy.isBoss) {
      c.fillStyle = enemy.enraged ? '#ff7f8c' : '#ffd98c';
      c.strokeStyle = '#3b2549';
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(-r * .62, cy - r * .86);
      c.lineTo(-r * .7, cy - r * 1.42);
      c.lineTo(-r * .32, cy - r * 1.15);
      c.lineTo(0, cy - r * 1.62);
      c.lineTo(r * .32, cy - r * 1.15);
      c.lineTo(r * .7, cy - r * 1.42);
      c.lineTo(r * .62, cy - r * .86);
      c.closePath();
      c.fill();
      c.stroke();
    }

    // Eyes and expression.
    const eyeY = cy - r * .07;
    const eyeGap = enemy.isBoss ? .36 : enemy.type === 'brute' ? .33 : .32;
    const eyeRX = enemy.isBoss ? r * .18 : r * .15;
    const eyeRY = enemy.isBoss ? r * .24 : r * .2;
    const eyeShiftX = lookX * r * .055;
    const eyeShiftY = lookY * r * .035;
    for (let side = -1; side <= 1; side += 2) {
      const ex = side * r * eyeGap + eyeShiftX;
      const ey = eyeY + eyeShiftY;
      c.fillStyle = enemy.isBoss ? '#ffe1dc' : '#fff7e7';
      c.strokeStyle = 'rgba(23, 43, 43, .45)';
      c.lineWidth = enemy.type === 'brute' ? r * .08 : 1.8;
      c.beginPath();
      c.ellipse(ex, ey, eyeRX, eyeRY, 0, 0, TAU);
      c.fill();
      if (enemy.type === 'brute') c.stroke();
      c.fillStyle = enemy.isBoss ? (enemy.enraged ? '#ff3f58' : '#b3566e') : cfg.face;
      c.beginPath();
      c.arc(ex + lookX * r * .075, ey + lookY * r * .055, enemy.isBoss ? r * .085 : r * .07, 0, TAU);
      c.fill();
      c.fillStyle = 'rgba(255, 255, 255, .8)';
      c.beginPath();
      c.arc(ex + lookX * r * .075 - r * .025, ey + lookY * r * .055 - r * .03, Math.max(1.2, r * .025), 0, TAU);
      c.fill();
      if (enemy.type === 'brute') {
        c.strokeStyle = '#2d254d';
        c.lineWidth = r * .085;
        c.beginPath();
        c.moveTo(ex - eyeRX * 1.2, ey);
        c.lineTo(ex + eyeRX * 1.2, ey);
        c.stroke();
      }
      if (enemy.type === 'runner' || enemy.isBoss) {
        c.strokeStyle = cfg.face;
        c.lineWidth = Math.max(2.4, r * .07);
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(ex - side * eyeRX * .9, ey - eyeRY * 1.15);
        c.lineTo(ex + side * eyeRX * .85, ey - eyeRY * 1.52);
        c.stroke();
      }
    }

    // Mouth.
    const mouthY = cy + r * .36;
    if (enemy.isBoss || enemy.enraged) {
      c.fillStyle = '#56243d';
      c.beginPath();
      c.ellipse(0, mouthY, r * .24, r * .14, 0, 0, TAU);
      c.fill();
      c.fillStyle = '#fff4df';
      c.beginPath();
      c.moveTo(-r * .14, mouthY - r * .06);
      c.lineTo(-r * .06, mouthY + r * .09);
      c.lineTo(0, mouthY - r * .04);
      c.lineTo(r * .06, mouthY + r * .09);
      c.lineTo(r * .14, mouthY - r * .06);
      c.closePath();
      c.fill();
    } else if (enemy.type === 'brute') {
      c.strokeStyle = cfg.face;
      c.lineWidth = Math.max(2.2, r * .07);
      c.lineCap = 'round';
      c.beginPath();
      c.arc(0, mouthY - r * .06, r * .16, .15, Math.PI - .15);
      c.stroke();
    } else {
      c.fillStyle = cfg.face;
      c.beginPath();
      c.ellipse(0, mouthY, r * .11, r * .09, 0, 0, TAU);
      c.fill();
    }

    // White hit flash overlay.
    if (enemy.flash > 0) {
      c.globalAlpha = clamp(enemy.flash / .13, 0, 1) * .78;
      traceGhostBody(c, r, bob);
      c.fillStyle = '#fff9e9';
      c.fill();
      c.globalAlpha = 1;
    }

    // Local health bar for damaged non-boss enemies; boss uses the top HUD bar.
    if (!enemy.isBoss && (enemy.hp < enemy.maxHp || enemy.type === 'brute')) {
      const bw = r * 1.9;
      const bx = -bw / 2;
      const by = -r * 1.46 + bob;
      rr(c, bx, by, bw, 6.5, 3.2);
      c.fillStyle = 'rgba(12, 31, 29, .72)';
      c.fill();
      const pct = clamp(enemy.hp / enemy.maxHp, 0, 1);
      rr(c, bx + 1, by + 1, Math.max(1, (bw - 2) * pct), 4.5, 2.2);
      c.fillStyle = enemy.type === 'brute' ? '#e2bdff' : '#ff9f8f';
      c.fill();
    }
    c.restore();
    c.restore();
  }

  function drawExGirlfriend(c) {
    if (!exSkill.active) return;
    const girlfriend = exSkill.summon;
    const age = exSkill.duration - exSkill.activeRemaining;
    const fade = Math.max(.05, Math.min(1, age / .18, exSkill.activeRemaining / .22));
    const bob = 4 + Math.sin(state.time * 2.15 + 1.1) * 2.2 + (girlfriend.moving ? Math.abs(Math.sin(girlfriend.walkPhase)) * 4.2 : 0);
    const dx = wrapNear(girlfriend.x, camera.x, WORLD.w) - girlfriend.x;
    const dy = wrapNear(girlfriend.y, camera.y, WORLD.h) - girlfriend.y;
    const imageLoaded = exGirlfriendImg.naturalWidth > 0 && exGirlfriendImg.naturalHeight > 0;
    const aspect = imageLoaded ? exGirlfriendImg.naturalWidth / exGirlfriendImg.naturalHeight : .5;
    const drawH = 142;
    const drawW = drawH * aspect;

    c.save();
    c.translate(dx, dy);
    c.globalAlpha = fade;

    // Ground shadow and a rose-mint summon aura keep the ally readable in a crowd.
    c.fillStyle = `rgba(24, 37, 39, ${.2 * fade})`;
    c.beginPath();
    c.ellipse(girlfriend.x + girlfriend.facing * 3, girlfriend.y + 18, 29, 10, 0, 0, TAU);
    c.fill();

    const pulse = (Math.sin(state.time * 6.4) + 1) / 2;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const aura = c.createRadialGradient(girlfriend.x, girlfriend.y - 42, 8, girlfriend.x, girlfriend.y - 42, 72 + pulse * 8);
    aura.addColorStop(0, 'rgba(255, 192, 216, .24)');
    aura.addColorStop(.52, 'rgba(133, 232, 208, .11)');
    aura.addColorStop(1, 'rgba(133, 232, 208, 0)');
    c.fillStyle = aura;
    c.beginPath();
    c.arc(girlfriend.x, girlfriend.y - 42, 80, 0, TAU);
    c.fill();
    c.strokeStyle = `rgba(255, 207, 225, ${.38 + pulse * .25})`;
    c.lineWidth = 2.5;
    c.setLineDash([9, 8]);
    c.lineDashOffset = -state.time * 36;
    c.beginPath();
    c.ellipse(girlfriend.x, girlfriend.y + 8, 47 + pulse * 4, 31 + pulse * 3, 0, 0, TAU);
    c.stroke();
    c.setLineDash([]);
    c.restore();

    if (imageLoaded) {
      c.save();
      c.translate(girlfriend.x, girlfriend.y - 14 - bob);
      const tilt = girlfriend.moving
        ? Math.sin(girlfriend.walkPhase) * .045 + clamp((girlfriend.x - player.x), -40, 40) * .0004
        : Math.sin(state.time * 1.7 + .8) * .012;
      c.rotate(tilt);
      c.scale(girlfriend.facing, 1);
      c.shadowColor = 'rgba(250, 151, 188, .72)';
      c.shadowBlur = 22;
      c.shadowOffsetX = 0;
      c.shadowOffsetY = 5;
      c.imageSmoothingEnabled = realModeEnabled;
      c.drawImage(exGirlfriendImg, -drawW / 2, -drawH + 3, drawW, drawH);
      c.restore();
    } else {
      c.fillStyle = '#ffe1ea';
      c.strokeStyle = '#9b4561';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(girlfriend.x, girlfriend.y - 52, 32, 0, TAU);
      c.fill();
      c.stroke();
      c.fillStyle = '#8d3854';
      c.font = '900 24px "Microsoft YaHei", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('前', girlfriend.x, girlfriend.y - 51);
    }

    // Nameplate above the summoned photo sticker.
    const labelY = girlfriend.y - 14 - bob - drawH - 11;
    c.save();
    c.shadowColor = 'rgba(10, 28, 30, .42)';
    c.shadowBlur = 12;
    c.shadowOffsetY = 4;
    rr(c, girlfriend.x - 32, labelY - 11, 64, 22, 11);
    c.fillStyle = 'rgba(21, 50, 53, .9)';
    c.fill();
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255, 191, 216, .82)';
    c.lineWidth = 1.6;
    c.stroke();
    c.fillStyle = '#fff1f6';
    c.font = '800 12px "Microsoft YaHei", "PingFang SC", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('前女友', girlfriend.x, labelY + .5);
    c.restore();

    c.restore();
  }

  function getPlayerAnimationState() {
    const moving = player.moving;
    const s = player.sprinting ? 1.22 : 1;
    const stepWave = moving ? Math.sin(player.walkPhase) : 0;
    const stepLift = moving ? Math.abs(Math.sin(player.walkPhase)) : 0;
    const drawW = 118 * s;
    const drawH = 118 * s;
    const bounds = heroImg.alphaBounds || DEFAULT_SPRITE_BOUNDS;
    const idleBreath = moving ? 1 : 1 + Math.sin(state.time * 2.15) * .012;
    const scaleY = moving ? 1 + stepLift * .045 : idleBreath;
    const swing = moving ? 1 - stepLift * .028 : 1;
    const contentBottom = -drawH + 3 + bounds.y1 * drawH;
    const groundY = player.y + 14;
    const anchorX = player.x + stepWave * player.facing * 2.4;
    const anchorY = groundY - contentBottom * scaleY;
    const tilt = moving
      ? Math.sin(player.walkPhase) * (player.sprinting ? .09 : .065) + clamp(player.vx / BASE_SPEED, -1, 1) * .026
      : Math.sin(state.time * 1.7) * .012;
    return {
      moving, s, stepWave, stepLift, anchorX, anchorY, tilt,
      scaleX: player.facing * swing, scaleY, drawW, drawH, groundY
    };
  }

  function getPlayerSpriteBounds() {
    const anim = getPlayerAnimationState();
    const b = heroImg.alphaBounds || DEFAULT_SPRITE_BOUNDS;
    const localLeft = -anim.drawW / 2 + b.x0 * anim.drawW;
    const localRight = -anim.drawW / 2 + b.x1 * anim.drawW;
    const localTop = -anim.drawH + 3 + b.y0 * anim.drawH;
    const localBottom = -anim.drawH + 3 + b.y1 * anim.drawH;
    const cos = Math.cos(anim.tilt);
    const sin = Math.sin(anim.tilt);
    const originX = anim.anchorX - player.x;
    const originY = anim.anchorY - player.y;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const corners = [[localLeft, localTop], [localRight, localTop], [localRight, localBottom], [localLeft, localBottom]];
    for (let i = 0; i < corners.length; i++) {
      const sx = corners[i][0] * anim.scaleX;
      const sy = corners[i][1] * anim.scaleY;
      const worldX = originX + sx * cos - sy * sin;
      const worldY = originY + sx * sin + sy * cos;
      if (worldX < minX) minX = worldX;
      if (worldX > maxX) maxX = worldX;
      if (worldY < minY) minY = worldY;
      if (worldY > maxY) maxY = worldY;
    }
    return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  }

  function getCircleRectCollision(cx, cy, radius, rect) {
    const nearestX = clamp(cx, rect.x, rect.x + rect.w);
    const nearestY = clamp(cy, rect.y, rect.y + rect.h);
    let dx = cx - nearestX;
    let dy = cy - nearestY;
    const d2 = dx * dx + dy * dy;
    if (d2 >= radius * radius) return null;
    if (d2 > 1e-6) {
      const d = Math.sqrt(d2);
      return { nx: dx / d, ny: dy / d, overlap: radius - d };
    }
    const left = cx - rect.x, right = rect.x + rect.w - cx;
    const top = cy - rect.y, bottom = rect.y + rect.h - cy;
    const min = Math.min(left, right, top, bottom);
    if (min === left) return { nx: -1, ny: 0, overlap: radius + left };
    if (min === right) return { nx: 1, ny: 0, overlap: radius + right };
    if (min === top) return { nx: 0, ny: -1, overlap: radius + top };
    return { nx: 0, ny: 1, overlap: radius + bottom };
  }

  function drawPlayer(c) {
    const anim = getPlayerAnimationState();
    const { moving, s, stepWave, stepLift } = anim;
    const pdx = wrapNear(player.x, camera.x, WORLD.w) - player.x;
    const pdy = wrapNear(player.y, camera.y, WORLD.h) - player.y;
    c.save();
    c.translate(pdx, pdy);
    c.save();
    // Feet stay planted on the ground shadow; movement uses squash, stretch and tilt rather than floating up.
    const shadowSquash = moving ? 1 - stepLift * .10 : 1;
    c.fillStyle = `rgba(15, 36, 29, ${(player.sprinting ? .27 : .23) * (moving ? .9 + stepLift * .1 : 1)})`;
    c.beginPath();
    c.ellipse(player.x + player.facing * 3 + stepWave * 1.2, anim.groundY + 1, (player.sprinting ? 40 : 35) * shadowSquash, 8.5 * (.94 + stepLift * .06), 0, 0, TAU);
    c.fill();

    if (skill.active) {
      const pulse = (Math.sin(state.time * 7.5) + 1) / 2;
      c.save();
      c.translate(player.x, player.y - 38);
      c.globalCompositeOperation = 'lighter';
      const aura = c.createRadialGradient(0, 0, 12, 0, 0, 96 + pulse * 8);
      aura.addColorStop(0, 'rgba(255, 224, 139, .26)');
      aura.addColorStop(.44, 'rgba(255, 194, 86, .13)');
      aura.addColorStop(1, 'rgba(255, 179, 68, 0)');
      c.fillStyle = aura;
      c.beginPath();
      c.arc(0, 0, 108, 0, TAU);
      c.fill();
      c.strokeStyle = `rgba(255, 224, 146, ${.45 + pulse * .25})`;
      c.lineWidth = 3;
      c.setLineDash([12, 10]);
      c.lineDashOffset = -state.time * 46;
      c.beginPath();
      c.ellipse(0, 6, 76 + pulse * 5, 58 + pulse * 4, 0, 0, TAU);
      c.stroke();
      c.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        const a = state.time * 1.9 + i * TAU / 6;
        const sx = Math.cos(a) * (68 + pulse * 5);
        const sy = Math.sin(a) * (50 + pulse * 4) - 4;
        c.save();
        c.translate(sx, sy);
        c.rotate(a + Math.PI / 4);
        c.fillStyle = 'rgba(255, 236, 174, .88)';
        c.shadowColor = '#ffd15c';
        c.shadowBlur = 12;
        rr(c, -3.5, -3.5, 7, 7, 1.5);
        c.fill();
        c.restore();
      }
      c.restore();
    }

    if (player.sprinting && moving) {
      c.save();
      c.strokeStyle = 'rgba(255, 237, 196, .48)';
      c.lineWidth = 3;
      c.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const dir = -player.facing;
        const sx = player.x + dir * (50 + i * 7);
        const sy = player.y - 30 - i * 21 + Math.sin(state.time * 17 + i) * 3;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx + dir * (22 + i * 3), sy);
        c.stroke();
      }
      c.restore();
    }

    if (heroImg.naturalWidth > 0) {
      c.save();
      c.translate(anim.anchorX, anim.anchorY);
      c.rotate(anim.tilt);
      c.scale(anim.scaleX, anim.scaleY);
      if (player.invuln > 0) c.globalAlpha = .62 + Math.abs(Math.sin(state.time * 38)) * .3;
      const drawW = anim.drawW;
      const drawH = anim.drawH;
      c.shadowColor = skill.active ? 'rgba(255, 197, 88, .88)' : 'rgba(14, 33, 27, .34)';
      c.shadowBlur = skill.active ? 28 : 13;
      c.shadowOffsetX = skill.active ? 0 : 4;
      c.shadowOffsetY = skill.active ? 0 : 8;
      c.imageSmoothingEnabled = realModeEnabled;
      c.drawImage(heroImg, -drawW / 2, -drawH + 3, drawW, drawH);
      c.restore();
    } else {
      c.fillStyle = '#fff6e3';
      c.strokeStyle = '#862f43';
      c.lineWidth = 3;
      c.beginPath();
      c.arc(player.x, player.y - 38, 30, 0, TAU);
      c.fill();
      c.stroke();
      c.fillStyle = '#862f43';
      c.font = '900 26px "Microsoft YaHei", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('逃', player.x, player.y - 37);
    }

    // Overhead diamond follows the actual top of the current sprite.
    const spriteBounds = getPlayerSpriteBounds();
    c.save();
    c.translate(player.x, player.y + spriteBounds.y - 20 + Math.sin(state.time * 3.2) * 2.5);
    c.rotate(Math.PI / 4);
    c.fillStyle = '#ffe19b';
    c.strokeStyle = '#193b37';
    c.lineWidth = 3;
    rr(c, -6.5, -6.5, 13, 13, 2.5);
    c.fill();
    c.stroke();
    c.restore();
    c.restore();
    c.restore();
  }

  function drawWaterRipples(c) {
    const centerCol = Math.floor(camera.x / TILE.w);
    const centerRow = Math.floor(camera.y / TILE.h);
    const visibleTiles = [];
    for (let row = centerRow - 1; row <= centerRow + 1; row++) {
      for (let col = centerCol - 1; col <= centerCol + 1; col++) {
        visibleTiles.push({
          x: col * TILE.w,
          y: row * TILE.h,
          index: wrap(row, TILE.rows) * TILE.cols + wrap(col, TILE.cols)
        });
      }
    }
    visibleTiles.forEach((tile) => {
      const pondCenterX = tile.x + pond.x + pond.w / 2;
      const pondCenterY = tile.y + pond.y + pond.h / 2;
      if (!isVisible(pondCenterX, pondCenterY, 600)) return;
      c.save();
      c.translate(tile.x, tile.y);
      rr(c, pond.x + 8, pond.y + 8, pond.w - 16, pond.h - 16, pond.r - 8);
      c.clip();
      const ripples = [
        [1955, 1335, 80, 22], [2185, 1485, 110, 25], [2290, 1360, 64, 17],
        [2020, 1480, 52, 15], [2365, 1505, 55, 15], [2075, 1300, 40, 12]
      ];
      ripples.forEach(([x, y, rx, ry], i) => {
        const p = fract(state.time * .17 + i * .21 + tile.index * .07);
        c.strokeStyle = `rgba(232, 250, 240, ${(1 - p) * .3})`;
        c.lineWidth = 2;
        c.beginPath();
        c.ellipse(x, y, rx * (.6 + p * .55), ry * (.6 + p * .55), -.08, 0, TAU);
        c.stroke();
      });
      const shimmer = fract(state.time * .09 + tile.index * .11);
      c.strokeStyle = 'rgba(255, 251, 224, .24)';
      c.lineWidth = 3;
      c.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const x = pond.x + 110 + fract(shimmer + k * .27) * 290;
        const y = pond.y + 85 + k * 43 + Math.sin(state.time + k + tile.index) * 5;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + 18, y - 5, x + 38, y);
        c.stroke();
      }
      c.restore();
    });
  }
  function drawTree(c, tree) {
    const { x, y, scale: s, variant, id } = tree;
    const sway = Math.sin(state.time * .72 + id * .8) * 2.2 * s;
    c.save();
    // Ground shadow.
    c.fillStyle = 'rgba(20, 49, 37, .22)';
    c.beginPath();
    c.ellipse(x + 15 * s, y + 8 * s, 45 * s, 19 * s, -.18, 0, TAU);
    c.fill();

    // Trunk.
    c.fillStyle = '#604331';
    rr(c, x - 8 * s, y - 56 * s, 16 * s, 61 * s, 6 * s);
    c.fill();
    c.fillStyle = 'rgba(255, 220, 168, .18)';
    rr(c, x - 5 * s, y - 52 * s, 5 * s, 50 * s, 3 * s);
    c.fill();

    // Layered canopy.
    const palettes = variant === 0
      ? ['#2e5948', '#3c6d52', '#58875e', '#79a36c', '#a7c67d']
      : ['#5e4d35', '#795d37', '#9d743e', '#c38a46', '#e6b95f'];
    const blobs = [
      [-25, -68, 34], [25, -72, 36], [0, -98, 38], [-3, -62, 39], [-31, -91, 27], [30, -103, 28]
    ];
    blobs.forEach(([ox, oy, r], i) => {
      const gx = x + (ox + (i % 2 ? sway : -sway * .5)) * s;
      const gy = y + oy * s;
      const radius = r * s;
      const grad = c.createRadialGradient(gx - radius * .34, gy - radius * .42, radius * .08, gx, gy, radius);
      grad.addColorStop(0, palettes[Math.min(4, 2 + (i % 2))]);
      grad.addColorStop(.48, palettes[Math.min(3, 1 + (i % 3))]);
      grad.addColorStop(1, palettes[0]);
      c.fillStyle = grad;
      c.beginPath();
      c.arc(gx, gy, radius, 0, TAU);
      c.fill();
    });

    // Leaf flecks.
    const seed = mulberry32(id * 97 + 13);
    for (let k = 0; k < 10; k++) {
      const a = seed() * TAU;
      const rad = (15 + seed() * 37) * s;
      const fx = x + Math.cos(a) * rad + sway * .4;
      const fy = y - 81 * s + Math.sin(a) * rad * .72;
      c.fillStyle = seed() > .55 ? 'rgba(229, 229, 154, .42)' : 'rgba(26, 71, 50, .3)';
      c.beginPath();
      c.ellipse(fx, fy, 3.2 * s, 1.7 * s, a + .8, 0, TAU);
      c.fill();
    }
    c.restore();
  }

  function drawBench(c, bench) {
    const { x, y, w, h } = bench;
    c.save();
    c.fillStyle = 'rgba(27, 41, 31, .22)';
    c.beginPath();
    c.ellipse(x + w / 2 + 8, y + h + 8, w * .58, 15, 0, 0, TAU);
    c.fill();

    // Metal legs.
    c.fillStyle = '#3d4947';
    rr(c, x + 10, y - 3, 8, h + 10, 3);
    c.fill();
    rr(c, x + w - 18, y - 3, 8, h + 10, 3);
    c.fill();

    // Wooden slats.
    for (let i = 0; i < 4; i++) {
      const sy = y + i * (h / 4);
      rr(c, x, sy, w, h / 4 - 2, 5);
      c.fillStyle = i % 2 ? '#b4784d' : '#a36743';
      c.fill();
      c.strokeStyle = 'rgba(66, 36, 24, .35)';
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = 'rgba(255, 219, 163, .16)';
      c.fillRect(x + 5, sy + 2, w - 10, 2);
    }
    c.restore();
  }

  function drawLamp(c, lamp) {
    const { x, y, id } = lamp;
    const flicker = .88 + Math.sin(state.time * 3.6 + id * 1.9) * .05;
    c.save();
    c.fillStyle = 'rgba(23, 42, 34, .24)';
    c.beginPath();
    c.ellipse(x + 12, y + 7, 22, 9, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#334440';
    c.beginPath();
    c.arc(x, y, 10, 0, TAU);
    c.fill();
    c.fillStyle = '#6b786c';
    c.beginPath();
    c.arc(x - 2, y - 2, 6, 0, TAU);
    c.fill();
    c.strokeStyle = '#243431';
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y - 3);
    c.lineTo(x, y - 65);
    c.stroke();
    c.strokeStyle = 'rgba(255, 239, 190, .35)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(x - 1, y - 8);
    c.lineTo(x - 1, y - 61);
    c.stroke();
    rr(c, x - 12, y - 81, 24, 27, 8);
    c.fillStyle = '#f9d47e';
    c.fill();
    c.strokeStyle = '#3b4a44';
    c.lineWidth = 4;
    c.stroke();
    c.fillStyle = `rgba(255, 230, 147, ${flicker})`;
    c.beginPath();
    c.arc(x, y - 67, 11, 0, TAU);
    c.fill();
    c.fillStyle = '#2d3d39';
    c.beginPath();
    c.moveTo(x - 15, y - 78);
    c.lineTo(x, y - 92);
    c.lineTo(x + 15, y - 78);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawLampGlow(c, lamp) {
    const flicker = .88 + Math.sin(state.time * 3.6 + lamp.id * 1.9) * .06;
    const gx = lamp.x;
    const gy = lamp.y - 68;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(gx, gy, 2, gx, gy, 112);
    g.addColorStop(0, `rgba(255, 221, 134, ${.28 * flicker})`);
    g.addColorStop(.28, `rgba(255, 198, 95, ${.13 * flicker})`);
    g.addColorStop(.66, `rgba(255, 184, 76, ${.045 * flicker})`);
    g.addColorStop(1, 'rgba(255, 184, 76, 0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(gx, gy, 112, 0, TAU);
    c.fill();
    c.restore();
  }

  function drawGate(c, gate) {
    const ox = gate ? gate.x : 0;
    const oy = gate ? gate.y : 0;
    const pillars = baseGatePillars.map((g) => ({ ...g, x: g.x + ox, y: g.y + oy }));
    c.save();
    // Pillar shadows.
    pillars.forEach((g) => {
      c.fillStyle = 'rgba(20, 35, 29, .24)';
      rr(c, g.x + 20, g.y + 18, g.w, g.h, 14);
      c.fill();
    });

    pillars.forEach((g) => {
      const grad = c.createLinearGradient(g.x, g.y, g.x + g.w, g.y + g.h);
      grad.addColorStop(0, '#f0e3c6');
      grad.addColorStop(.55, '#d8c7a7');
      grad.addColorStop(1, '#bda887');
      rr(c, g.x, g.y + 20, g.w, g.h - 20, 11);
      c.fillStyle = grad;
      c.fill();
      c.strokeStyle = 'rgba(76, 58, 42, .48)';
      c.lineWidth = 4;
      c.stroke();
      c.strokeStyle = 'rgba(108, 83, 57, .22)';
      c.lineWidth = 2;
      for (let yy = g.y + 56; yy < g.y + g.h; yy += 28) {
        c.beginPath();
        c.moveTo(g.x + 4, yy);
        c.lineTo(g.x + g.w - 4, yy);
        c.stroke();
      }
      rr(c, g.x - 7, g.y, g.w + 14, 32, 9);
      c.fillStyle = '#7e2e42';
      c.fill();
      c.strokeStyle = '#4e2331';
      c.lineWidth = 3;
      c.stroke();
      rr(c, g.x - 2, g.y + 6, g.w + 4, 6, 3);
      c.fillStyle = 'rgba(255, 223, 166, .28)';
      c.fill();
      c.fillStyle = '#ffdc8a';
      c.shadowColor = '#ffcf75';
      c.shadowBlur = 16;
      c.beginPath();
      c.arc(g.x + g.w / 2, g.y + 60, 9, 0, TAU);
      c.fill();
      c.shadowBlur = 0;
    });

    // Name board belongs to this tile's gate.
    rr(c, 1292 + ox, 1818 + oy, 276, 60, 14);
    c.fillStyle = 'rgba(69, 30, 39, .94)';
    c.fill();
    c.strokeStyle = 'rgba(255, 214, 142, .6)';
    c.lineWidth = 3;
    c.stroke();
    rr(c, 1299 + ox, 1825 + oy, 262, 46, 10);
    c.strokeStyle = 'rgba(255, 225, 171, .22)';
    c.lineWidth = 1.5;
    c.stroke();
    c.fillStyle = '#ffe2a5';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '700 27px "STKaiti", "KaiTi", "Microsoft YaHei", sans-serif';
    c.fillText('南  门', 1430 + ox, 1846 + oy);
    c.font = '800 7px "Segoe UI", sans-serif';
    c.letterSpacing = '3px';
    c.fillStyle = 'rgba(255, 226, 165, .62)';
    c.fillText('SOUTH GATE', 1430 + ox, 1865 + oy);
    c.letterSpacing = '0px';
    c.restore();
  }
  function drawLeaves(c) {
    for (let i = 0; i < leaves.length; i++) {
      const leaf = leaves[i];
      c.save();
      c.translate(wrapNear(leaf.x, camera.x, WORLD.w), wrapNear(leaf.y, camera.y, WORLD.h));
      c.rotate(leaf.rot);
      c.globalAlpha = leaf.alpha * (.72 + Math.sin(state.time * 1.4 + leaf.phase) * .2);
      c.fillStyle = leaf.color;
      c.beginPath();
      c.ellipse(0, 0, leaf.size, leaf.size * .43, 0, 0, TAU);
      c.fill();
      c.strokeStyle = 'rgba(255, 240, 190, .25)';
      c.lineWidth = .8;
      c.beginPath();
      c.moveTo(-leaf.size * .7, 0);
      c.lineTo(leaf.size * .7, 0);
      c.stroke();
      c.restore();
    }
  }

  function drawConfetti(c) {
    if (!confetti.length) return;
    c.save();
    c.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    for (let i = 0; i < confetti.length; i++) {
      const p = confetti[i];
      c.save();
      c.translate(p.x, p.y);
      c.rotate(p.rot);
      c.globalAlpha = clamp(p.life / .45, 0, 1);
      c.fillStyle = p.color;
      c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      c.restore();
    }
    c.restore();
  }


  function render() {
    const w = state.viewW;
    const h = state.viewH;
    const zoom = state.zoom;
    const c = ctx;
    c.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#123633';
    c.fillRect(0, 0, w, h);
    c.imageSmoothingEnabled = true;
    c.imageSmoothingQuality = 'high';

    const shakeAmount = camera.shake;
    const shakeX = shakeAmount ? (Math.random() - .5) * shakeAmount * 13 : 0;
    const shakeY = shakeAmount ? (Math.random() - .5) * shakeAmount * 9 : 0;

    c.save();
    c.translate(w / 2 + shakeX, h / 2 + shakeY);
    c.scale(zoom, zoom);
    c.translate(-camera.x, -camera.y);

    if (baseMap) {
      // Repeat the cached campus tile infinitely so wrapped edges stay visually seamless.
      const halfW = state.viewW / (2 * state.zoom);
      const halfH = state.viewH / (2 * state.zoom);
      const minCol = Math.floor((camera.x - halfW) / TILE.w) - 1;
      const maxCol = Math.floor((camera.x + halfW) / TILE.w) + 1;
      const minRow = Math.floor((camera.y - halfH) / TILE.h) - 1;
      const maxRow = Math.floor((camera.y + halfH) / TILE.h) + 1;
      for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
          c.drawImage(baseMap, col * TILE.w, row * TILE.h);
        }
      }
    }
    drawWaterRipples(c);
    drawDustLayer(c);
    drawRoute(c);
    drawMagnetLinks(c);
    drawMagnetAura(c);

    // Loot lives on the ground layer so it is never hidden by tall scenery.
    for (let i = 0; i < xpGems.length; i++) drawXpGem(c, xpGems[i]);
    for (let i = 0; i < pickups.length; i++) drawPickup(c, pickups[i]);
    drawShockwaves(c);

    const renderables = [];
    trees.forEach((tree) => {
      forEachWrappedNear(tree.x, tree.y, 190, (x, y) => {
        renderables.push({ sortY: y + 4, type: 'tree', data: { ...tree, x, y } });
      });
    });
    benches.forEach((bench) => {
      forEachWrappedNear(bench.x + bench.w / 2, bench.y + bench.h / 2, 100, (x, y) => {
        const wx = x - bench.w / 2;
        const wy = y - bench.h / 2;
        renderables.push({ sortY: wy + bench.h, type: 'bench', data: { ...bench, x: wx, y: wy } });
      });
    });
    lamps.forEach((lamp) => {
      forEachWrappedNear(lamp.x, lamp.y, 120, (x, y) => {
        renderables.push({ sortY: y, type: 'lamp', data: { ...lamp, x, y } });
      });
    });
    gates.forEach((gate) => {
      forEachWrappedNear(gate.x + 1430, gate.y + 1810, 280, (x, y) => {
        renderables.push({ sortY: y + 74, type: 'gate', data: { ...gate, x: x - 1430, y: y - 1810 } });
      });
    });
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (enemy.alive && isVisible(enemy.x, enemy.y, enemy.r * 2 + 50)) {
        renderables.push({ sortY: enemy.y + enemy.r * .25, type: 'enemy', data: enemy });
      }
    }
    if (exSkill.active) {
      renderables.push({ sortY: exSkill.summon.y + 18, type: 'exGirlfriend', data: null });
    }
    renderables.push({ sortY: player.y + 18, type: 'player', data: null });
    renderables.sort((a, b) => a.sortY - b.sortY);

    for (let i = 0; i < renderables.length; i++) {
      const item = renderables[i];
      if (item.type === 'tree') drawTree(c, item.data);
      else if (item.type === 'bench') drawBench(c, item.data);
      else if (item.type === 'lamp') drawLamp(c, item.data);
      else if (item.type === 'gate') drawGate(c, item.data);
      else if (item.type === 'enemy') drawEnemy(c, item.data);
      else if (item.type === 'exGirlfriend') drawExGirlfriend(c);
      else if (item.type === 'player') drawPlayer(c);
    }

    drawOrbitOrbs(c);
    for (let i = 0; i < projectiles.length; i++) drawProjectile(c, projectiles[i]);
    drawSparks(c);
    drawVoidEffects(c);
    drawFloaters(c);
    drawLeaves(c);

    for (let i = 0; i < lamps.length; i++) {
      const lamp = lamps[i];
      forEachWrappedNear(lamp.x, lamp.y, 150, (x, y) => drawLampGlow(c, { ...lamp, x, y }));
    }
    c.restore();

    drawConfetti(c);

    c.save();
    c.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    const dusk = c.createLinearGradient(0, 0, 0, h);
    dusk.addColorStop(0, 'rgba(255, 183, 105, .06)');
    dusk.addColorStop(.48, 'rgba(13, 48, 45, 0)');
    dusk.addColorStop(1, 'rgba(5, 31, 35, .19)');
    c.fillStyle = dusk;
    c.fillRect(0, 0, w, h);
    c.restore();
  }

  // ---------- HUD, minimap & run lifecycle ----------
  const hudCache = {
    timer: '', wave: '', kills: -1, level: -1, hpPct: -1, hpText: '', speed: '', xpPct: -1, xpText: '', bossPct: -1, bossVisible: null, danger: null, bossMode: null, endless: null
  };

  function showToast(message, duration = 3200, type = 'tip') {
    if (toastTimer) clearTimeout(toastTimer);
    toastText.textContent = message;
    toastIcon.textContent = type === 'success' ? '✓' : type === 'warn' ? '!' : '✦';
    toast.classList.toggle('is-success', type === 'success');
    const bossOnScreen = !!(activeBoss && activeBoss.alive && !state.resultOpen);
    toast.style.top = bossOnScreen ? (state.viewW <= 760 ? 'max(188px, calc(env(safe-area-inset-top) + 174px))' : '148px') : '';
    toast.classList.remove('is-visible');
    requestAnimationFrame(() => {
      requestAnimationFrame(() => toast.classList.add('is-visible'));
    });
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
      toastTimer = 0;
    }, duration);
  }

  function updateBossBar() {
    if (!activeBoss || !activeBoss.alive || state.resultOpen) {
      bossBar.hidden = true;
      hudCache.bossVisible = false;
      hudCache.bossPct = -1;
      return;
    }
    const pct = clamp(activeBoss.hp / activeBoss.maxHp, 0, 1) * 100;
    if (hudCache.bossVisible !== true) {
      bossBar.hidden = false;
      hudCache.bossVisible = true;
    }
    if (Math.abs(pct - hudCache.bossPct) > .25) {
      bossFill.style.width = pct.toFixed(1) + '%';
      hudCache.bossPct = pct;
    }
  }

  function updateWeaponRack() {
    const volleyLv = 1 + upgradeLevel('volley') + upgradeLevel('damage') + upgradeLevel('haste') + upgradeLevel('pierce');
    volleyLevel.textContent = 'Lv.' + volleyLv;
    if (stats.orbitLevel > 0) {
      orbitPill.classList.remove('is-locked');
      orbitLevelText.textContent = 'Lv.' + stats.orbitLevel;
    } else {
      orbitPill.classList.add('is-locked');
      orbitLevelText.textContent = '未解锁';
    }
  }

  function updateHUD(force = false) {
    const endless = isEndlessMode();
    const remaining = Math.max(0, RUN_DURATION - state.runTime);
    const timeText = endless ? formatElapsed(state.runTime) : formatTime(state.resultOpen ? (state.victory ? RUN_DURATION : state.runTime) : remaining);
    const bossAlive = !!(activeBoss && activeBoss.alive && !state.resultOpen);
    let waveText;
    if (bossAlive) waveText = endless ? '击败期末大魔王！' : '击败期末大魔王！';
    else if (endless) waveText = state.started ? `无尽模式 · 第 ${state.waveIndex} 波` : '无尽模式 · 难度持续提升';
    else if (state.started && remaining <= 30) waveText = '最后冲刺 · 坚持住';
    else if (state.started) waveText = `撑到天亮 · 第 ${state.waveIndex} 波`;
    else waveText = '撑到天亮 · 第 1 波';

    if (force || timeText !== hudCache.timer) { runTimer.textContent = timeText; hudCache.timer = timeText; }
    if (force || waveText !== hudCache.wave) { waveLabel.textContent = waveText; hudCache.wave = waveText; }
    if (force || stats.kills !== hudCache.kills) { killCount.textContent = String(stats.kills); hudCache.kills = stats.kills; }
    if (force || stats.level !== hudCache.level) {
      xpLevel.textContent = String(stats.level);
      playerLevelBadge.textContent = 'LV. ' + stats.level;
      hudCache.level = stats.level;
    }

    const hpPct = clamp(player.hp / stats.maxHp, 0, 1) * 100;
    const hpRounded = Math.round(hpPct);
    if (force || hpRounded !== hudCache.hpPct) {
      const hpWidth = hpPct.toFixed(1) + '%';
      hpFill.style.width = hpWidth;
      mobileHpFill.style.width = hpWidth;
      hpTrack.classList.toggle('is-mid', hpPct > 25 && hpPct <= 55);
      hpTrack.classList.toggle('is-low', hpPct <= 25);
      mobileHpFill.style.background = hpPct <= 25
        ? 'linear-gradient(90deg, #a52e43, #f16b67)'
        : hpPct <= 55
          ? 'linear-gradient(90deg, #d89c40, #ffd98c)'
          : 'linear-gradient(90deg, #55b98e, #9ad8bf)';
      hudCache.hpPct = hpRounded;
    }
    const hpLabel = `HP ${Math.ceil(player.hp)} / ${Math.round(stats.maxHp)}`;
    if (force || hpLabel !== hudCache.hpText) {
      hpText.textContent = hpLabel;
      mobileHpText.textContent = String(Math.ceil(player.hp));
      hudCache.hpText = hpLabel;
    }

    const speedText = (player.speed / BASE_SPEED * 6.5).toFixed(1) + ' m/s';
    if (force || speedText !== hudCache.speed) { speedReadout.textContent = speedText; hudCache.speed = speedText; }

    const xpPct = clamp(stats.xp / stats.xpNext, 0, 1) * 100;
    const xpPctRounded = Math.round(xpPct);
    if (force || xpPctRounded !== hudCache.xpPct) {
      xpFill.style.width = xpPct.toFixed(1) + '%';
      hudCache.xpPct = xpPctRounded;
    }
    const xpLabel = `${Math.floor(stats.xp)} / ${stats.xpNext} XP`;
    if (force || xpLabel !== hudCache.xpText) { xpText.textContent = xpLabel; hudCache.xpText = xpLabel; }

    if (force || endless !== hudCache.endless) {
      runHud.classList.toggle('is-endless', endless);
      hudCache.endless = endless;
    }
    const danger = !endless && state.started && remaining <= 30 && !bossAlive && !state.resultOpen;
    if (force || danger !== hudCache.danger) {
      runHud.classList.toggle('is-danger', danger);
      hudCache.danger = danger;
    }
    if (force || bossAlive !== hudCache.bossMode) {
      runHud.classList.toggle('is-boss', bossAlive);
      hudCache.bossMode = bossAlive;
    }
    updateBossBar();
    updateSkillHUD(force);
  }

  function drawMiniMap() {
    const m = miniCtx;
    const W = miniCanvas.width;
    const H = miniCanvas.height;
    const sx = W / WORLD.w;
    const sy = H / WORLD.h;
    m.setTransform(1, 0, 0, 1, 0, 0);
    m.clearRect(0, 0, W, H);
    m.fillStyle = '#cfc4a7';
    m.fillRect(0, 0, W, H);

    // Draw the cached campus tile nine times so the minimap reflects the 3 × 3 world.
    if (baseMap) {
      for (let i = 0; i < tileOffsets.length; i++) {
        const tile = tileOffsets[i];
        m.drawImage(baseMap, tile.x * sx, tile.y * sy, TILE.w * sx, TILE.h * sy);
      }
    } else {
      m.fillStyle = '#7fa374';
      tileOffsets.forEach((tile) => m.fillRect(tile.x * sx, tile.y * sy, TILE.w * sx, TILE.h * sy));
    }

    // Soften the thumbnail slightly so enemy and player markers read clearly.
    m.fillStyle = 'rgba(15, 46, 42, .08)';
    m.fillRect(0, 0, W, H);

    // Tree silhouettes.
    m.fillStyle = 'rgba(38, 80, 55, .3)';
    trees.forEach((tree) => {
      m.beginPath();
      m.arc(tree.x * sx, tree.y * sy, 1.4 * tree.scale, 0, TAU);
      m.fill();
    });

    // Viewport indicator.
    const viewW = state.viewW / state.zoom;
    const viewH = state.viewH / state.zoom;
    m.strokeStyle = 'rgba(255, 248, 228, .64)';
    m.lineWidth = 1.4;
    for (const ox of [-WORLD.w, 0, WORLD.w]) {
      for (const oy of [-WORLD.h, 0, WORLD.h]) {
        const vx = (camera.x + ox - viewW / 2) * sx;
        const vy = (camera.y + oy - viewH / 2) * sy;
        m.strokeRect(vx, vy, viewW * sx, viewH * sy);
      }
    }

    // XP gems.
    m.fillStyle = 'rgba(120, 224, 207, .92)';
    for (let i = 0; i < xpGems.length; i += 2) {
      const g = xpGems[i];
      m.beginPath();
      m.arc(g.x * sx, g.y * sy, 1.8, 0, TAU);
      m.fill();
    }
    // Pickups: cyan magnets and mint coffee cups.
    pickups.forEach((p) => {
      m.fillStyle = p.type === 'magnet' ? '#7fe6f2' : '#c8f4d9';
      m.beginPath();
      m.arc(p.x * sx, p.y * sy, p.type === 'magnet' ? 3.5 : 2.7, 0, TAU);
      m.fill();
    });
    // Enemies.
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e.alive) continue;
      m.fillStyle = e.isBoss ? '#d6a0ff' : e.type === 'brute' ? '#c59adf' : '#d95a63';
      m.beginPath();
      m.arc(e.x * sx, e.y * sy, e.isBoss ? 4.6 : 2.3, 0, TAU);
      m.fill();
    }

    // Player and summoned ally markers.
    const pulse = (Math.sin(state.time * 4.5) + 1) / 2;
    if (exSkill.active) {
      const gx = exSkill.summon.x * sx;
      const gy = exSkill.summon.y * sy;
      m.fillStyle = 'rgba(255, 178, 210, .3)';
      m.beginPath();
      m.arc(gx, gy, 7.2 + pulse * 2.4, 0, TAU);
      m.fill();
      m.fillStyle = '#ffd4e4';
      m.strokeStyle = '#8f3f61';
      m.lineWidth = 2;
      m.beginPath();
      m.arc(gx, gy, 3.8, 0, TAU);
      m.fill();
      m.stroke();
    }
    const px = player.x * sx;
    const py = player.y * sy;
    m.fillStyle = 'rgba(134, 47, 67, .26)';
    m.beginPath();
    m.arc(px, py, 9 + pulse * 4, 0, TAU);
    m.fill();
    m.fillStyle = '#fff6e3';
    m.strokeStyle = '#7d2d40';
    m.lineWidth = 3;
    m.beginPath();
    m.arc(px, py, 6.2, 0, TAU);
    m.fill();
    m.stroke();
    m.fillStyle = '#ffd27a';
    m.beginPath();
    m.arc(px, py, 2.6, 0, TAU);
    m.fill();

    let stateLabel;
    if (activeBoss && activeBoss.alive) stateLabel = '决战大魔王';
    else if (state.started && enemies.length > 100) stateLabel = '怪群围城！';
    else if (state.started) stateLabel = enemies.length + ' 只追来';
    else stateLabel = '怪群逼近';
    if (miniMapState.textContent !== stateLabel) miniMapState.textContent = stateLabel;
  }
  function spawnConfetti(count = 110) {
    const colors = ['#ffd98c', '#f6b65a', '#9ad8bf', '#fff6e3', '#b33f50', '#7ec0c0', '#e98562'];
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      confetti.push({
        x: state.viewW * (fromLeft ? .22 : .78) + (Math.random() - .5) * 80,
        y: state.viewH * .64 + (Math.random() - .5) * 35,
        vx: (fromLeft ? 1 : -1) * (100 + Math.random() * 340),
        vy: -340 - Math.random() * 480,
        w: 5 + Math.random() * 7,
        h: 9 + Math.random() * 9,
        rot: Math.random() * TAU,
        spin: (Math.random() - .5) * 13,
        life: 2.8 + Math.random() * 1.4,
        maxLife: 4.2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function updateKeyCap(code, down) {
    keyCaps.forEach((cap) => {
      if (cap.dataset.key === code) cap.classList.toggle('is-down', down);
    });
  }

  function resetJoystick() {
    input.joy.active = false;
    input.joy.pointerId = null;
    input.joy.x = 0;
    input.joy.y = 0;
    if (joystickNub) joystickNub.style.transform = 'translate3d(0, 0, 0)';
  }

  function clearInputs() {
    input.keys.clear();
    resetJoystick();
    input.touchSprint = false;
    input.sprintBtnPointer = null;
    sprintBtn.classList.remove('is-down');
    keyCaps.forEach((cap) => cap.classList.remove('is-down'));
  }

  function setPaused(paused) {
    if (!state.started || state.resultOpen || state.levelUpOpen) return;
    if (state.paused === paused) return;
    state.paused = paused;
    pauseOverlay.hidden = !paused;
    camera.shake = 0;
    if (paused) clearInputs();
    else { state.lastFrame = performance.now(); updateHUD(true); }
  }

  function togglePause() {
    if (!state.started || state.resultOpen || state.levelUpOpen) return;
    setPaused(!state.paused);
  }

  function resetRun(showMessage = true) {
    if (waveTimer) { clearTimeout(waveTimer); waveTimer = 0; }
    if (introHideTimer) { clearTimeout(introHideTimer); introHideTimer = 0; }
    if (startBannerTimer) { clearTimeout(startBannerTimer); startBannerTimer = 0; }
    if (levelFlashTimer) { clearTimeout(levelFlashTimer); levelFlashTimer = 0; }
    if (skillFlashTimer) { clearTimeout(skillFlashTimer); skillFlashTimer = 0; }
    if (upgradeReturnTimer) { clearTimeout(upgradeReturnTimer); upgradeReturnTimer = 0; }

    cancelAutoMove();
    clearInputs();
    enemies = [];
    projectiles = [];
    xpGems = [];
    pickups = [];
    sparks = [];
    floaters = [];
    shockwaves = [];
    voidEffects = [];
    dust.length = 0;
    confetti.length = 0;
    activeBoss = null;
    nextEnemyId = 1;
    currentUpgradeChoices = [];

    player.x = START.x;
    player.y = START.y;
    player.vx = 0;
    player.vy = 0;
    player.speed = 0;
    player.facing = 1;
    player.walkPhase = 0;
    player.stepIndex = 0;
    player.moving = false;
    player.sprinting = false;
    player.status = 'idle';
    player.collideCooldown = 0;
    player.hp = BASE_MAX_HP;
    player.invuln = 0;
    player.hurtFlash = 0;

    stats.level = 1;
    stats.xp = 0;
    stats.xpNext = 12;
    stats.kills = 0;
    stats.projectiles = 1;
    stats.damage = 14;
    stats.attackInterval = .72;
    stats.attackTimer = .32;
    stats.pierce = 0;
    stats.projSize = 1;
    stats.orbitLevel = 0;
    stats.orbitCount = 0;
    stats.orbitDamage = 0;
    stats.orbitAngle = 0;
    stats.moveSpeed = BASE_SPEED;
    stats.pickupRadius = 108;
    stats.maxHp = BASE_MAX_HP;
    stats.critChance = BASE_CRIT_CHANCE;
    stats.critMultiplier = CRIT_MULTIPLIER;
    stats.cooldownMultiplier = 1;
    stats.xpGain = 1;
    stats.luck = 0;
    stats.regen = 0;
    stats.skillDamageBonus = 0;
    stats.damageReduction = 0;
    stats.healMultiplier = 1;
    stats.upgradeCounts = {};

    skill.active = false;
    skill.activeRemaining = 0;
    skill.cooldownRemaining = 0;
    exSkill.active = false;
    exSkill.activeRemaining = 0;
    exSkill.cooldownRemaining = 0;
    exSkill.summon.x = START.x;
    exSkill.summon.y = START.y;
    exSkill.summon.hp = stats.maxHp;
    exSkill.summon.maxHp = stats.maxHp;
    exSkill.summon.facing = 1;
    exSkill.summon.moving = false;
    exSkill.summon.walkPhase = 0;
    exSkill.summon.attackTimer = 0;
    exSkill.summon.orbitAngle = 0;
    earthSkill.cooldownRemaining = 0;
    earthSkill.radius = 300;
    voidSkill.cooldownRemaining = 0;
    voidSkill.radius = 180;
    voidSkill.guitarRemaining = 0;
    voidSkill.guitarPulseTimer = 0;

    state.paused = false;
    state.levelUpOpen = false;
    state.resultOpen = false;
    state.victory = false;
    state.runTime = 0;
    state.firstMoveShown = false;
    state.spawnAccumulator = 0;
    state.waveIndex = 1;
    state.nextWaveAt = WAVE_INTERVAL;
    state.bossSpawned = false;
    state.bossCount = 0;
    state.nextBossAt = BOSS_SPAWN_TIME;
    state.pendingLevelUps = 0;
    state.damageFlash = 0;
    state.lastPickupSound = 0;
    state.lastHitSound = 0;
    state.lastCritSound = 0;
    state.magnetTime = 0;
    state.guaranteedMagnetDropped = false;

    pauseOverlay.hidden = true;
    upgradeOverlay.hidden = true;
    resultOverlay.hidden = true;
    resultOverlay.classList.remove('is-endless', 'is-victory', 'is-defeat');
    bossBar.hidden = true;
    waveBanner.classList.remove('is-visible');
    levelUpFlash.classList.remove('is-visible');
    skillFlash.classList.remove('is-visible');
    xpBar.classList.remove('is-levelup');
    damageVignette.style.opacity = '0';

    camera.x = START.x;
    camera.y = START.y;
    camera.shake = 0;
    resizeCanvas();

    if (state.started) {
      seedInitialEnemies();
      showMessage && showToast((isEndlessMode() ? '无尽模式开启！没有终点，难度会持续提升。' : '怪群来了！') + getSelectedSkillHint() + '先去捡经验升级。', 4400, 'tip');
    }
    updateWeaponRack();
    updateHUD(true);
    drawMiniMap();
    state.lastFrame = performance.now();
    if (state.started) {
      window.dispatchEvent(new CustomEvent('bfsu:run-started', {
        detail: { mode: isEndlessMode() ? 'endless' : 'normal' }
      }));
    }
  }

  function startGame() {
    if (state.started) return;
    initAudio();
    state.started = true;
    state.paused = false;
    resizeCanvas();
    camera.x = player.x;
    camera.y = player.y;
    introOverlay.classList.add('is-leaving');
    playStartChime();
    resetRun(false);
    if (introHideTimer) clearTimeout(introHideTimer);
    introHideTimer = setTimeout(() => {
      introOverlay.hidden = true;
      introHideTimer = 0;
    }, 660);
    showToast('WASD 走位，Shift 冲刺。' + getSelectedSkillHint() + '论文飞弹会自动攻击。', 4800, 'tip');
    if (startBannerTimer) clearTimeout(startBannerTimer);
    startBannerTimer = setTimeout(() => {
      startBannerTimer = 0;
      if (state.started && !state.paused && !state.resultOpen && !state.levelUpOpen) {
        if (isEndlessMode()) {
          showWaveBanner('ENDLESS MODE', '无尽模式', '没有终点，怪潮 / Boss / 难度会持续变强，活下去刷新纪录！', 3800);
        } else {
          showWaveBanner('SURVIVE 03:00', '夜幕降临', '撑到天亮就算成功，别被怪群围住！', 3100);
        }
      }
    }, 760);
  }

  function exitToTitle() {
    if (!state.started && !introOverlay.hidden) return;
    state.started = false;
    state.paused = false;
    state.levelUpOpen = false;
    state.resultOpen = false;
    state.victory = false;
    resetRun(false);
    if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
    toast.classList.remove('is-visible');
    introOverlay.hidden = false;
    introOverlay.classList.remove('is-leaving');
    camera.x = START.x;
    camera.y = START.y;
    resizeCanvas();
    updateCamera(0);
    selectGameMode(state.mode, false);
    refreshEndlessBestLabel();
    updateHUD(true);
    drawMiniMap();
  }
  function toggleSound() {
    state.soundOn = !state.soundOn;
    soundOnIcon.hidden = !state.soundOn;
    soundOffIcon.hidden = state.soundOn;
    soundBtn.setAttribute('aria-label', state.soundOn ? '关闭声音' : '开启声音');
    if (state.soundOn) audioClick();
  }

  async function toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch (error) {
      showToast('当前浏览器不支持全屏，按 F11 也可以进入全屏', 2600, 'warn');
    }
  }

  // ---------- Input & lifecycle events ----------
  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: wrap(camera.x + (sx - rect.width / 2) / state.zoom, WORLD.w),
      y: wrap(camera.y + (sy - rect.height / 2) / state.zoom, WORLD.h)
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (!state.started || state.paused || state.levelUpOpen || state.resultOpen) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const point = screenToWorld(event.clientX, event.clientY);
    setAutoTarget(point.x, point.y);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  function updateJoystickFromEvent(event) {
    const rect = joystick.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * .31;
    let dx = event.clientX - cx;
    let dy = event.clientY - cy;
    const len = Math.hypot(dx, dy);
    if (len > maxRadius) { dx = dx / len * maxRadius; dy = dy / len * maxRadius; }
    input.joy.x = dx / maxRadius;
    input.joy.y = dy / maxRadius;
    input.joy.active = true;
    joystickNub.style.transform = `translate3d(${dx * .78}px, ${dy * .78}px, 0)`;
  }

  joystick.addEventListener('pointerdown', (event) => {
    if (!state.started || state.paused || state.levelUpOpen || state.resultOpen) return;
    event.preventDefault();
    event.stopPropagation();
    input.joy.pointerId = event.pointerId;
    input.joy.active = true;
    try { joystick.setPointerCapture(event.pointerId); } catch (error) { /* noop */ }
    updateJoystickFromEvent(event);
    cancelAutoMove();
  });
  joystick.addEventListener('pointermove', (event) => {
    if (input.joy.pointerId !== event.pointerId) return;
    event.preventDefault();
    updateJoystickFromEvent(event);
  });
  const endJoystick = (event) => {
    if (input.joy.pointerId !== null && event.pointerId !== input.joy.pointerId) return;
    resetJoystick();
  };
  joystick.addEventListener('pointerup', endJoystick);
  joystick.addEventListener('pointercancel', endJoystick);
  joystick.addEventListener('lostpointercapture', endJoystick);

  const endSprint = (event) => {
    if (input.sprintBtnPointer !== null && event.pointerId !== input.sprintBtnPointer) return;
    input.touchSprint = false;
    input.sprintBtnPointer = null;
    sprintBtn.classList.remove('is-down');
  };
  sprintBtn.addEventListener('pointerdown', (event) => {
    if (!state.started || state.paused || state.levelUpOpen || state.resultOpen) return;
    event.preventDefault();
    event.stopPropagation();
    input.touchSprint = true;
    input.sprintBtnPointer = event.pointerId;
    sprintBtn.classList.add('is-down');
    try { sprintBtn.setPointerCapture(event.pointerId); } catch (error) { /* noop */ }
    cancelAutoMove();
  });
  sprintBtn.addEventListener('pointerup', endSprint);
  sprintBtn.addEventListener('pointercancel', endSprint);
  sprintBtn.addEventListener('lostpointercapture', endSprint);

  const moveCodes = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

  window.addEventListener('keydown', (event) => {
    if (document.body.classList.contains('social-modal-open')) return;
    if (!state.started) {
      if (event.code === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        startGame();
      }
      return;
    }

    if (state.levelUpOpen) {
      if (event.repeat) return;
      if (event.code === 'Digit1' || event.code === 'Numpad1') { event.preventDefault(); chooseUpgrade(0); }
      else if (event.code === 'Digit2' || event.code === 'Numpad2') { event.preventDefault(); chooseUpgrade(1); }
      else if (event.code === 'Digit3' || event.code === 'Numpad3') { event.preventDefault(); chooseUpgrade(2); }
      return;
    }

    if (state.resultOpen) {
      if ((event.code === 'Enter' || event.code === 'Space') && !event.repeat) {
        event.preventDefault();
        resetRun(true);
      }
      return;
    }

    if (event.repeat && (event.code === 'Escape' || event.code === 'KeyP' || event.code === 'KeyM')) return;

    if (event.code === 'Escape' || event.code === 'KeyP') {
      event.preventDefault();
      togglePause();
      return;
    }

    if (state.paused) {
      if (event.code === 'Enter' || event.code === 'Space') {
        event.preventDefault();
        setPaused(false);
      } else if (event.code === 'KeyR') {
        resetRun(true);
      }
      return;
    }

    if (event.code === 'KeyM') { toggleSound(); return; }

    if (event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) activateSkill();
      return;
    }

    if (moveCodes.has(event.code)) {
      event.preventDefault();
      input.keys.add(event.code);
      cancelAutoMove();
      updateKeyCap(event.code, true);
    } else if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      input.keys.add(event.code);
      updateKeyCap('ShiftLeft', true);
    }
  });

  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.code);
    updateKeyCap(event.code, false);
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight') {
      if (!input.keys.has('ShiftLeft') && !input.keys.has('ShiftRight')) updateKeyCap('ShiftLeft', false);
    }
  });

  window.addEventListener('blur', () => { clearInputs(); });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.started && !state.paused && !state.levelUpOpen && !state.resultOpen) setPaused(true);
  });

  startBtn.addEventListener('click', startGame);
  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', () => setPaused(false));
  closePauseBtn.addEventListener('click', () => setPaused(false));
  resetBtn.addEventListener('click', () => resetRun(true));
  restartBtn.addEventListener('click', () => resetRun(true));
  toTitleBtn.addEventListener('click', exitToTitle);
  exitBtn.addEventListener('click', exitToTitle);
  modeNormal.addEventListener('click', () => selectGameMode('normal', true));
  modeEndless.addEventListener('click', () => selectGameMode('endless', true));
  soundBtn.addEventListener('click', toggleSound);
  fullscreenBtn.addEventListener('click', toggleFullscreen);
  skillCard.addEventListener('click', activateSkill);
  skillBtn.addEventListener('click', activateSkill);
  pauseOverlay.addEventListener('pointerdown', (event) => {
    if (event.target === pauseOverlay) setPaused(false);
  });

  let resizeRaf = 0;
  function requestResize() {
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      resizeCanvas();
      if (!state.started) updateCamera(0);
    });
  }
  window.addEventListener('resize', requestResize);
  window.addEventListener('orientationchange', () => setTimeout(requestResize, 180));

  // ---------- Ambient leaves ----------
  function initLeaves() {
    const rand = mulberry32(8842);
    const colors = ['#d88d48', '#eab15c', '#b84e4c', '#e4c66e', '#a5583a', '#c67845'];
    for (let i = 0; i < 160; i++) {
      leaves.push({
        x: rand() * WORLD.w,
        y: rand() * WORLD.h,
        vx: 13 + rand() * 24,
        vy: 9 + rand() * 18,
        size: 3.2 + rand() * 4.2,
        phase: rand() * TAU,
        rot: rand() * TAU,
        spin: (rand() - .5) * 2.4,
        alpha: .42 + rand() * .45,
        color: colors[Math.floor(rand() * colors.length)]
      });
    }
  }

  // ---------- Main loop & boot ----------
  function frame(now) {
    const rawDt = (now - state.lastFrame) / 1000;
    state.lastFrame = now;
    const dt = clamp(Number.isFinite(rawDt) ? rawDt : 0, 0, .034);
    const frozen = state.started && (state.paused || state.levelUpOpen || state.resultOpen);

    if (!frozen) {
      state.time += dt;
      if (state.started) {
        updateSurvival(dt);
        state.hudAccumulator += dt;
        if (state.hudAccumulator > .05) {
          state.hudAccumulator = 0;
          updateHUD();
        }
      } else {
        updateCamera(dt);
      }
      updateParticles(dt);

      state.mapAccumulator += dt;
      if (state.mapAccumulator > .085) {
        state.mapAccumulator = 0;
        drawMiniMap();
      }
    } else if (state.resultOpen) {
      // Let victory confetti and camera shake settle while the battlefield stays frozen.
      updateParticles(dt);
    }

    render();
    requestAnimationFrame(frame);
  }

  function init() {
    initCharacterPicker();
    selectGameMode('normal', false);
    buildStaticMap();
    buildNavGrid();
    initLeaves();
    resizeCanvas();
    camera.x = START.x;
    camera.y = START.y;
    updateWeaponRack();
    updateHUD(true);
    drawMiniMap();
    state.lastFrame = performance.now();
    requestAnimationFrame(frame);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
















































































































































