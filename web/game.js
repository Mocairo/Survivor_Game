const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");
const statusText = document.querySelector("#status-text");

const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;
const GRID_SIZE = 48;
const SURVIVAL_GOAL_SECONDS = 300;
const MAX_SHOT_COUNT = 4;
const FIRE_INTERVAL = 0.35;
const BULLET_SPEED = 520;
const BULLET_RADIUS = 6;
const BULLET_LIFETIME = 1.4;
const ORBITAL_BLADE_HIT_COOLDOWN = 0.42;
const VOLLEY_SPREAD_STEP = 0.22;
const CHEST_PICKUP_PADDING = 10;
const EXP_GEM_RADIUS = 7;
const EXP_GEM_PICKUP_PADDING = 8;
const EXP_GEM_DRIFT_SPEED = 68;
const EXP_GEM_HOMING_BASE_SPEED = 180;
const SUPPLY_DROP_PICKUP_PADDING = 12;
const SUPPLY_DROP_MAX_COUNT = 5;
const SUPPLY_DROP_BASE_CHANCE = 0.075;
const EXP_BAR_FLASH_TIME = 0.18;
const PARTICLE_DRAG = 0.92;
const DAMAGE_FLASH_TIME = 0.16;
const UI_FLASH_TIME = 0.16;
const EVOLUTION_ALERT_TIME = 2.8;
const ELITE_DASH_PREPARE_TIME = 0.85;
const ELITE_DASH_PREPARE_TIME_ENRAGED = 0.58;
const ELITE_DASH_DURATION = 0.42;
const ELITE_DASH_SPEED_MULTIPLIER = 4.8;
const ELITE_DASH_SPEED_MULTIPLIER_ENRAGED = 6.1;
const ELITE_DASH_COOLDOWN = 5.6;
const ELITE_DASH_COOLDOWN_ENRAGED = 3.8;
const ELITE_DASH_MIN_TRIGGER_DISTANCE = 150;
const ELITE_DASH_TELEGRAPH_LENGTH = 176;
const ELITE_MARK_PREPARE_TIME = 1.05;
const ELITE_MARK_PREPARE_TIME_ENRAGED = 0.76;
const ELITE_MARK_COOLDOWN = 6.6;
const ELITE_MARK_COOLDOWN_ENRAGED = 4.4;
const ELITE_MARK_TRIGGER_DISTANCE = 124;
const ELITE_MARK_RADIUS = 58;
const ELITE_MARK_RADIUS_ENRAGED = 72;
const ELITE_MARK_BLAST_TIME = 0.2;
const MENU_REVEAL_TIME = 0.34;
const PAUSE_REVEAL_TIME = 0.26;
const RESULT_REVEAL_TIME = 0.34;
const RESULT_CARD_STAGGER = 0.06;
const UPGRADE_OVERLAY_REVEAL_TIME = 0.22;
const UPGRADE_CARD_REVEAL_TIME = 0.24;
const UPGRADE_CARD_STAGGER = 0.08;
const UPGRADE_CHOICE_COUNT = 3;
const WAVE_DURATION = 20;
const ENEMY_BASE_SPAWN_INTERVAL = 1.2;
const ENEMY_MIN_SPAWN_INTERVAL = 0.28;
const ENEMY_BASE_SPEED = 62;
const ENEMY_MAX_COUNT = 120;
const ENEMY_PROJECTILE_SPEED = 290;
const ENEMY_PROJECTILE_RADIUS = 7;
const ENEMY_PROJECTILE_LIFETIME = 2.8;
const SHOOTER_BASE_INTERVAL = 2.2;
const SHOOTER_MIN_RANGE = 184;
const SHOOTER_MAX_RANGE = 252;
const ELITE_SPAWN_INTERVAL = 48;
const BOSS_WAVE_TIMES = [90, 180, 270];
const BOSS_ALERT_TIME = 3.4;
const PLAYER_MAX_HP = 5;
const PLAYER_HURT_COOLDOWN = 0.7;
const PLAYER_HURT_FLASH_TIME = 0.18;
const CONTROL_CODES = new Set([
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
]);

const inputState = new Set();
const pointer = {
  x: GAME_WIDTH / 2 + 120,
  y: GAME_HEIGHT / 2,
  hasMoved: false,
};

const uiState = {
  hoveredId: null,
  pressedId: null,
  flashId: null,
  flashTime: 0,
};

const initialPlayerState = {
  x: GAME_WIDTH / 2,
  y: GAME_HEIGHT / 2,
  radius: 18,
  speed: 280,
  fireInterval: FIRE_INTERVAL,
  bulletSpeed: BULLET_SPEED,
  bulletRadius: BULLET_RADIUS,
  bulletLifetime: BULLET_LIFETIME,
  bulletPierce: 0,
  shotCount: 1,
  shotSpreadStep: VOLLEY_SPREAD_STEP,
  orbitalBladeCount: 0,
  orbitalBladeRadius: 14,
  orbitalBladeOrbitRadius: 62,
  orbitalBladeSpinSpeed: 2.8,
  orbitalBladeDamage: 1,
  orbitalBladeHitCooldown: ORBITAL_BLADE_HIT_COOLDOWN,
  pickupRange: 104,
  hurtCooldown: PLAYER_HURT_COOLDOWN,
  stormVolleyUnlocked: false,
  orbitalEvolutionUnlocked: false,
  color: "#f59e0b",
  aimX: 1,
  aimY: 0,
};

const player = {
  ...initialPlayerState,
};

const initialGameState = {
  elapsedTime: 0,
  lastFrameTime: 0,
  sessionState: "menu",
  fireCooldown: FIRE_INTERVAL,
  bullets: [],
  enemyProjectiles: [],
  enemies: [],
  eliteMarks: [],
  experienceGems: [],
  chests: [],
  supplyDrops: [],
  particles: [],
  enemySpawnCooldown: 0.9,
  eliteSpawnCooldown: ELITE_SPAWN_INTERVAL,
  playerHp: PLAYER_MAX_HP,
  playerHurtCooldown: 0,
  playerHurtFlashTime: 0,
  expFlashTime: 0,
  damageFlashTime: 0,
  evolutionAlertTime: 0,
  evolutionAlertText: "",
  eliteAlertTime: 0,
  bossAlertTime: 0,
  bossAlertType: null,
  screenShakeTime: 0,
  screenShakeDuration: 0,
  screenShakePower: 0,
  totalKills: 0,
  level: 1,
  exp: 0,
  expToNextLevel: 5,
  pendingLevelUps: 0,
  pendingChestRewards: 0,
  upgradeCounts: {},
  bossWaveIndex: 0,
  isChoosingUpgrade: false,
  currentUpgradeMode: null,
  currentUpgradeOptions: [],
  upgradeRevealTime: 0,
  menuRevealTime: 0,
  pauseRevealTime: 0,
  resultRevealTime: 0,
  isGameOver: false,
  hasWon: false,
};

const gameState = {
  ...initialGameState,
};

const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audioState = {
  context: null,
  masterGain: null,
};

const difficultyConfigs = {
  casual: {
    id: "casual",
    label: "轻松",
    spawnRateMultiplier: 1,
    enemySpeedMultiplier: 1,
    damageTakenMultiplier: 1,
  },
  normal: {
    id: "normal",
    label: "标准",
    spawnRateMultiplier: 1.25,
    enemySpeedMultiplier: 1.12,
    damageTakenMultiplier: 2,
  },
  intense: {
    id: "intense",
    label: "激烈",
    spawnRateMultiplier: 1.55,
    enemySpeedMultiplier: 1.28,
    damageTakenMultiplier: 3,
  },
};

const settings = {
  masterVolume: 0.18,
  difficultyId: "normal",
};

const enemyArchetypes = {
  grunt: {
    id: "grunt",
    label: "杂兵",
    color: "#fb7185",
    outline: "#fecdd3",
    coreColor: "#fff1f2",
    speedMultiplier: 1,
    hp: 1,
    expValue: 1,
    radiusMin: 14,
    radiusMax: 22,
  },
  runner: {
    id: "runner",
    label: "疾行者",
    color: "#84cc16",
    outline: "#d9f99d",
    coreColor: "#f7fee7",
    speedMultiplier: 1.45,
    hp: 1,
    expValue: 1,
    radiusMin: 11,
    radiusMax: 16,
  },
  brute: {
    id: "brute",
    label: "重甲体",
    color: "#64748b",
    outline: "#cbd5e1",
    coreColor: "#f8fafc",
    speedMultiplier: 0.72,
    hp: 3,
    expValue: 3,
    radiusMin: 22,
    radiusMax: 30,
  },
  shooter: {
    id: "shooter",
    label: "射手",
    color: "#4f46e5",
    outline: "#c7d2fe",
    coreColor: "#eef2ff",
    speedMultiplier: 0.88,
    hp: 2,
    expValue: 2,
    radiusMin: 16,
    radiusMax: 22,
  },
  elite: {
    id: "elite",
    label: "精英体",
    color: "#a855f7",
    outline: "#e9d5ff",
    coreColor: "#faf5ff",
    speedMultiplier: 1.08,
    hp: 12,
    expValue: 8,
    radiusMin: 30,
    radiusMax: 38,
  },
  boss: {
    id: "boss",
    label: "阶段Boss",
    color: "#be123c",
    outline: "#fecdd3",
    coreColor: "#fff7ed",
    speedMultiplier: 0.96,
    hp: 34,
    expValue: 16,
    radiusMin: 42,
    radiusMax: 50,
  },
};

const supplyDropTypes = {
  magnet: {
    id: "magnet",
    label: "磁铁",
    color: "#a855f7",
    outline: "#f5d0fe",
  },
  medkit: {
    id: "medkit",
    label: "治疗包",
    color: "#22c55e",
    outline: "#dcfce7",
  },
  bomb: {
    id: "bomb",
    label: "清屏炸弹",
    color: "#ef4444",
    outline: "#fee2e2",
  },
};

const upgradeDefinitions = [
  {
    id: "rapid_fire",
    title: "急速连发",
    description: "攻击间隔减少 18%",
    apply() {
      player.fireInterval = Math.max(0.12, player.fireInterval * 0.82);
      gameState.fireCooldown = Math.min(gameState.fireCooldown, getEffectiveFireInterval());
    },
  },
  {
    id: "swift_steps",
    title: "轻盈步伐",
    description: "移动速度 +30",
    apply() {
      player.speed += 30;
    },
  },
  {
    id: "heavy_rounds",
    title: "重型弹丸",
    description: "子弹明显变大，并额外穿透 1 个敌人",
    apply() {
      player.bulletRadius += 2.5;
      player.bulletLifetime += 0.2;
      player.bulletPierce += 1;
    },
  },
  {
    id: "velocity_core",
    title: "过载枪管",
    description: "子弹速度 +90",
    apply() {
      player.bulletSpeed += 90;
    },
  },
  {
    id: "first_aid",
    title: "战地急救",
    description: "恢复 1 点生命",
    apply() {
      gameState.playerHp = Math.min(PLAYER_MAX_HP, gameState.playerHp + 1);
    },
  },
  {
    id: "scatter_shot",
    title: "分裂齐射",
    description: "每次攻击额外发射 1 枚子弹，但攻击间隔会变长",
    apply() {
      player.shotCount = Math.min(MAX_SHOT_COUNT, player.shotCount + 1);
      gameState.fireCooldown = Math.min(gameState.fireCooldown, getEffectiveFireInterval());
    },
  },
  {
    id: "magnet_core",
    title: "磁力核心",
    description: "经验球吸附范围 +36",
    apply() {
      player.pickupRange += 36;
    },
  },
  {
    id: "iron_skin",
    title: "钢铁皮肤",
    description: "受击后的无敌时间 +0.18 秒",
    apply() {
      player.hurtCooldown += 0.18;
    },
  },
  {
    id: "orbital_blades",
    title: "旋转飞刃",
    description: "解锁环绕飞刃，再次获得会增加数量",
    apply() {
      player.orbitalBladeCount = Math.min(4, player.orbitalBladeCount + 1);
    },
  },
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function lerp(start, end, progress) {
  return start + (end - start) * progress;
}

function easeOutCubic(progress) {
  return 1 - (1 - progress) ** 3;
}

function easeOutBack(progress) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * (progress - 1) ** 3 + c1 * (progress - 1) ** 2;
}

function getRevealProgress(time, delay, duration, easing = easeOutCubic) {
  return easing(clamp((time - delay) / duration, 0, 1));
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function chooseRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function pointInRect(point, rect) {
  return (
    point.x >= rect.x &&
    point.x <= rect.x + rect.width &&
    point.y >= rect.y &&
    point.y <= rect.y + rect.height
  );
}

function formatTime(seconds) {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function getCurrentWave() {
  return Math.floor(gameState.elapsedTime / WAVE_DURATION) + 1;
}

function getExpNeededForLevel(level) {
  return 5 + (level - 1) * 4;
}

function getRemainingSurvivalTime() {
  return Math.max(0, SURVIVAL_GOAL_SECONDS - gameState.elapsedTime);
}

function getActiveBoss() {
  return gameState.enemies.find((enemy) => enemy.archetypeId === "boss") ?? null;
}

function getEffectiveFireInterval() {
  return player.fireInterval * (1 + (player.shotCount - 1) * 0.32);
}

function triggerEvolutionAlert(text) {
  gameState.evolutionAlertTime = EVOLUTION_ALERT_TIME;
  gameState.evolutionAlertText = text;
  triggerScreenShake(5.8, 0.16);
  playEvolutionSound();
  spawnParticleBurst(player.x, player.y, {
    count: 26,
    colors: ["#fff7ed", "#fde68a", "#fbbf24", "#7dd3fc"],
    speedMin: 90,
    speedMax: 240,
    sizeMin: 2.4,
    sizeMax: 5.4,
    lifeMin: 0.18,
    lifeMax: 0.36,
  });
}

function maybeUnlockEvolutions() {
  const counts = gameState.upgradeCounts;

  if (
    !player.stormVolleyUnlocked &&
    (counts.rapid_fire ?? 0) >= 2 &&
    (counts.scatter_shot ?? 0) >= 2
  ) {
    player.stormVolleyUnlocked = true;
    player.bulletSpeed += 40;
    triggerEvolutionAlert("风暴枪线已进化");
  }

  if (
    !player.orbitalEvolutionUnlocked &&
    player.orbitalBladeCount >= 2 &&
    (counts.heavy_rounds ?? 0) >= 1
  ) {
    player.orbitalEvolutionUnlocked = true;
    player.orbitalBladeDamage = 2;
    player.orbitalBladeRadius += 3;
    player.orbitalBladeOrbitRadius += 10;
    player.orbitalBladeSpinSpeed += 0.9;
    player.orbitalBladeHitCooldown = 0.28;
    triggerEvolutionAlert("锯环飞刃已进化");
  }
}

function registerUpgradeSelection(upgradeId) {
  gameState.upgradeCounts[upgradeId] = (gameState.upgradeCounts[upgradeId] ?? 0) + 1;
  maybeUnlockEvolutions();
}

function getDifficultyConfig() {
  return difficultyConfigs[settings.difficultyId];
}

function setMasterVolume(value) {
  settings.masterVolume = clamp(value, 0, 0.35);

  if (audioState.masterGain) {
    audioState.masterGain.gain.value = settings.masterVolume;
  }
}

function cycleDifficulty(direction) {
  const ids = ["casual", "normal", "intense"];
  const currentIndex = ids.indexOf(settings.difficultyId);
  const nextIndex = (currentIndex + direction + ids.length) % ids.length;
  settings.difficultyId = ids[nextIndex];
}

function getOrbitalBlades() {
  if (player.orbitalBladeCount <= 0) {
    return [];
  }

  return Array.from({ length: player.orbitalBladeCount }, (_, index) => {
    const angle =
      gameState.elapsedTime * player.orbitalBladeSpinSpeed +
      (index / player.orbitalBladeCount) * Math.PI * 2;

    return {
      x: player.x + Math.cos(angle) * player.orbitalBladeOrbitRadius,
      y: player.y + Math.sin(angle) * player.orbitalBladeOrbitRadius,
      radius: player.orbitalBladeRadius,
      angle,
    };
  });
}

function isMainMenu() {
  return gameState.sessionState === "menu";
}

function isPaused() {
  return gameState.sessionState === "paused";
}

function isPlaying() {
  return gameState.sessionState === "playing";
}

function openUpgradeSelection(mode = "level") {
  gameState.isChoosingUpgrade = true;
  gameState.currentUpgradeMode = mode;
  gameState.currentUpgradeOptions = sampleUpgradeOptions();
  gameState.upgradeRevealTime = 0;
  inputState.clear();
  uiState.hoveredId = null;
  uiState.pressedId = null;
  uiState.flashId = null;
  uiState.flashTime = 0;
}

function openNextUpgradeSelectionIfNeeded() {
  if (gameState.pendingChestRewards > 0) {
    openUpgradeSelection("chest");
    return;
  }

  if (gameState.pendingLevelUps > 0) {
    openUpgradeSelection("level");
  }
}

function isRunEnded() {
  return gameState.isGameOver || gameState.hasWon;
}

function resetPlayerState() {
  Object.assign(player, initialPlayerState);
}

function resetGameState() {
  Object.assign(gameState, {
    ...initialGameState,
    bullets: [],
    enemyProjectiles: [],
    enemies: [],
    eliteMarks: [],
    experienceGems: [],
    chests: [],
    supplyDrops: [],
    particles: [],
    currentUpgradeOptions: [],
    upgradeCounts: {},
  });
}

function restartGame() {
  inputState.clear();
  resetPlayerState();
  resetGameState();
  gameState.sessionState = "playing";
}

function startGame() {
  restartGame();
}

function pauseGame() {
  if (!isPlaying() || isRunEnded() || gameState.isChoosingUpgrade) {
    return;
  }

  inputState.clear();
  gameState.sessionState = "paused";
  gameState.pauseRevealTime = 0;
}

function resumeGame() {
  if (!isPaused()) {
    return;
  }

  gameState.sessionState = "playing";
  gameState.pauseRevealTime = 0;
}

function unlockAudio() {
  if (!AudioContextClass) {
    return;
  }

  if (!audioState.context) {
    audioState.context = new AudioContextClass();
    audioState.masterGain = audioState.context.createGain();
    audioState.masterGain.gain.value = settings.masterVolume;
    audioState.masterGain.connect(audioState.context.destination);
  }

  if (audioState.context.state === "suspended") {
    audioState.context.resume().catch(() => {});
  }
}

function playTone({
  frequency,
  slideTo = frequency,
  duration = 0.08,
  volume = 0.03,
  type = "triangle",
  attack = 0.004,
  release = 0.08,
  delay = 0,
}) {
  if (!audioState.context || audioState.context.state !== "running") {
    return;
  }

  const now = audioState.context.currentTime + delay;
  const oscillator = audioState.context.createOscillator();
  const gainNode = audioState.context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(Math.max(1, frequency), now);
  oscillator.frequency.exponentialRampToValueAtTime(
    Math.max(1, slideTo),
    now + duration,
  );

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(volume, now + attack);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration + release);

  oscillator.connect(gainNode);
  gainNode.connect(audioState.masterGain);

  oscillator.start(now);
  oscillator.stop(now + duration + release + 0.02);
}

function playKillSound(count = 1) {
  const accent = Math.min(count, 3);
  playTone({
    frequency: 760 + accent * 48,
    slideTo: 250 + accent * 35,
    duration: 0.07,
    volume: 0.022 + accent * 0.004,
    type: "triangle",
  });
  playTone({
    frequency: 1040 + accent * 45,
    slideTo: 420 + accent * 30,
    duration: 0.05,
    volume: 0.012 + accent * 0.002,
    type: "sine",
    release: 0.05,
  });
}

function playHurtSound() {
  playTone({
    frequency: 180,
    slideTo: 72,
    duration: 0.14,
    volume: 0.06,
    type: "sawtooth",
    attack: 0.003,
    release: 0.1,
  });
}

function playEliteSpawnSound() {
  playTone({
    frequency: 120,
    slideTo: 82,
    duration: 0.62,
    volume: 0.05,
    type: "sawtooth",
    attack: 0.006,
    release: 0.22,
  });
  playTone({
    frequency: 260,
    slideTo: 520,
    duration: 0.46,
    volume: 0.026,
    type: "triangle",
    attack: 0.015,
    release: 0.16,
    delay: 0.05,
  });
  playTone({
    frequency: 410,
    slideTo: 210,
    duration: 0.38,
    volume: 0.017,
    type: "square",
    attack: 0.01,
    release: 0.18,
    delay: 0.22,
  });
}

function playEliteCastSound() {
  playTone({
    frequency: 240,
    slideTo: 330,
    duration: 0.16,
    volume: 0.024,
    type: "triangle",
    release: 0.1,
  });
  playTone({
    frequency: 460,
    slideTo: 250,
    duration: 0.22,
    volume: 0.016,
    type: "sine",
    delay: 0.04,
    release: 0.12,
  });
}

function playEliteBurstSound() {
  playTone({
    frequency: 140,
    slideTo: 76,
    duration: 0.12,
    volume: 0.05,
    type: "sawtooth",
    attack: 0.004,
    release: 0.12,
  });
  playTone({
    frequency: 620,
    slideTo: 280,
    duration: 0.08,
    volume: 0.016,
    type: "square",
    delay: 0.02,
    release: 0.08,
  });
}

function playBossSpawnSound() {
  playTone({
    frequency: 92,
    slideTo: 64,
    duration: 0.72,
    volume: 0.06,
    type: "sawtooth",
    attack: 0.008,
    release: 0.22,
  });
  playTone({
    frequency: 180,
    slideTo: 260,
    duration: 0.42,
    volume: 0.028,
    type: "triangle",
    delay: 0.06,
    attack: 0.012,
    release: 0.16,
  });
  playTone({
    frequency: 420,
    slideTo: 210,
    duration: 0.34,
    volume: 0.018,
    type: "square",
    delay: 0.18,
    attack: 0.008,
    release: 0.18,
  });
}

function playEnemyShotSound() {
  playTone({
    frequency: 320,
    slideTo: 210,
    duration: 0.07,
    volume: 0.012,
    type: "square",
    attack: 0.004,
    release: 0.06,
  });
  playTone({
    frequency: 720,
    slideTo: 420,
    duration: 0.05,
    volume: 0.007,
    type: "triangle",
    delay: 0.01,
    release: 0.04,
  });
}

function playSupplyPickupSound(type) {
  if (type === "magnet") {
    playTone({
      frequency: 280,
      slideTo: 520,
      duration: 0.14,
      volume: 0.02,
      type: "triangle",
      release: 0.14,
    });
    playTone({
      frequency: 620,
      slideTo: 940,
      duration: 0.11,
      volume: 0.012,
      type: "sine",
      delay: 0.04,
      release: 0.12,
    });
    return;
  }

  if (type === "medkit") {
    playTone({
      frequency: 420,
      slideTo: 660,
      duration: 0.12,
      volume: 0.024,
      type: "triangle",
      release: 0.12,
    });
    playTone({
      frequency: 520,
      slideTo: 780,
      duration: 0.08,
      volume: 0.014,
      type: "sine",
      delay: 0.05,
      release: 0.1,
    });
    return;
  }

  playTone({
    frequency: 160,
    slideTo: 96,
    duration: 0.15,
    volume: 0.04,
    type: "sawtooth",
    release: 0.12,
  });
  playTone({
    frequency: 540,
    slideTo: 220,
    duration: 0.09,
    volume: 0.014,
    type: "square",
    delay: 0.02,
    release: 0.08,
  });
}

function playEvolutionSound() {
  playTone({
    frequency: 260,
    slideTo: 520,
    duration: 0.16,
    volume: 0.026,
    type: "triangle",
    release: 0.14,
  });
  playTone({
    frequency: 520,
    slideTo: 980,
    duration: 0.14,
    volume: 0.016,
    type: "sine",
    delay: 0.04,
    release: 0.14,
  });
  playTone({
    frequency: 840,
    slideTo: 1260,
    duration: 0.1,
    volume: 0.01,
    type: "triangle",
    delay: 0.1,
    release: 0.12,
  });
}

function playChestSound() {
  playTone({
    frequency: 320,
    slideTo: 640,
    duration: 0.12,
    volume: 0.035,
    type: "triangle",
    attack: 0.008,
    release: 0.12,
  });
  playTone({
    frequency: 520,
    slideTo: 980,
    duration: 0.16,
    volume: 0.022,
    type: "sine",
    attack: 0.01,
    release: 0.18,
    delay: 0.05,
  });
  playTone({
    frequency: 780,
    slideTo: 1320,
    duration: 0.12,
    volume: 0.014,
    type: "triangle",
    attack: 0.01,
    release: 0.2,
    delay: 0.12,
  });
}

function spawnParticleBurst(
  x,
  y,
  {
    count,
    colors,
    speedMin,
    speedMax,
    sizeMin,
    sizeMax,
    lifeMin,
    lifeMax,
  },
) {
  for (let index = 0; index < count; index += 1) {
    const angle = randomBetween(0, Math.PI * 2);
    const speed = randomBetween(speedMin, speedMax);
    const lifetime = randomBetween(lifeMin, lifeMax);

    gameState.particles.push({
      x,
      y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      size: randomBetween(sizeMin, sizeMax),
      life: lifetime,
      maxLife: lifetime,
      color: chooseRandom(colors),
    });
  }
}

function triggerScreenShake(power, duration) {
  gameState.screenShakePower = Math.max(gameState.screenShakePower, power);

  if (duration >= gameState.screenShakeTime) {
    gameState.screenShakeTime = duration;
    gameState.screenShakeDuration = duration;
  }
}

function updateParticles(deltaTime) {
  const drag = Math.pow(PARTICLE_DRAG, deltaTime * 60);

  for (const particle of gameState.particles) {
    particle.x += particle.velocityX * deltaTime;
    particle.y += particle.velocityY * deltaTime;
    particle.velocityX *= drag;
    particle.velocityY *= drag;
    particle.size *= 0.986;
    particle.life -= deltaTime;
  }

  gameState.particles = gameState.particles.filter(
    (particle) => particle.life > 0 && particle.size > 0.4,
  );
}

function updateScreenEffects(deltaTime) {
  gameState.expFlashTime = Math.max(0, gameState.expFlashTime - deltaTime);
  gameState.damageFlashTime = Math.max(0, gameState.damageFlashTime - deltaTime);
  gameState.evolutionAlertTime = Math.max(0, gameState.evolutionAlertTime - deltaTime);
  if (gameState.evolutionAlertTime === 0) {
    gameState.evolutionAlertText = "";
  }
  gameState.eliteAlertTime = Math.max(0, gameState.eliteAlertTime - deltaTime);
  gameState.bossAlertTime = Math.max(0, gameState.bossAlertTime - deltaTime);
  if (gameState.bossAlertTime === 0) {
    gameState.bossAlertType = null;
  }
  if (gameState.isChoosingUpgrade) {
    const totalRevealTime =
      UPGRADE_OVERLAY_REVEAL_TIME +
      UPGRADE_CARD_REVEAL_TIME +
      UPGRADE_CARD_STAGGER * (UPGRADE_CHOICE_COUNT - 1);
    gameState.upgradeRevealTime = Math.min(totalRevealTime, gameState.upgradeRevealTime + deltaTime);
  } else {
    gameState.upgradeRevealTime = 0;
  }

  if (gameState.screenShakeTime <= 0) {
    gameState.screenShakePower = 0;
    gameState.screenShakeDuration = 0;
    return;
  }

  gameState.screenShakeTime = Math.max(0, gameState.screenShakeTime - deltaTime);
  if (gameState.screenShakeTime === 0) {
    gameState.screenShakePower = 0;
    gameState.screenShakeDuration = 0;
  }
}

function getScreenShakeOffset() {
  if (gameState.screenShakeTime <= 0 || gameState.screenShakeDuration <= 0) {
    return { x: 0, y: 0 };
  }

  const intensity =
    gameState.screenShakePower *
    (gameState.screenShakeTime / gameState.screenShakeDuration);

  return {
    x: randomBetween(-intensity, intensity),
    y: randomBetween(-intensity, intensity),
  };
}

function getEnemySpawnInterval() {
  const wave = getCurrentWave();
  const baseInterval = Math.max(
    ENEMY_MIN_SPAWN_INTERVAL,
    ENEMY_BASE_SPAWN_INTERVAL - (wave - 1) * 0.12,
  );
  return baseInterval / getDifficultyConfig().spawnRateMultiplier;
}

function getEnemySpeed() {
  const wave = getCurrentWave();
  return (ENEMY_BASE_SPEED + (wave - 1) * 8) * getDifficultyConfig().enemySpeedMultiplier;
}

function getEliteSpawnInterval() {
  const wave = getCurrentWave();
  return Math.max(28, ELITE_SPAWN_INTERVAL - (wave - 1) * 2);
}

function chooseEnemyArchetype() {
  const wave = getCurrentWave();
  const roll = Math.random();

  if (wave <= 1) {
    return roll < 0.86 ? enemyArchetypes.grunt : enemyArchetypes.runner;
  }

  if (wave <= 3) {
    if (roll < 0.68) {
      return enemyArchetypes.grunt;
    }
    if (roll < 0.92) {
      return enemyArchetypes.runner;
    }
    return enemyArchetypes.brute;
  }

  if (wave <= 6) {
    if (roll < 0.55) {
      return enemyArchetypes.grunt;
    }
    if (roll < 0.74) {
      return enemyArchetypes.runner;
    }
    if (roll < 0.88) {
      return enemyArchetypes.brute;
    }
    return enemyArchetypes.shooter;
  }

  if (wave <= 9) {
    if (roll < 0.36) {
      return enemyArchetypes.grunt;
    }
    if (roll < 0.6) {
      return enemyArchetypes.runner;
    }
    if (roll < 0.8) {
      return enemyArchetypes.brute;
    }
    return enemyArchetypes.shooter;
  }

  if (roll < 0.3) {
    return enemyArchetypes.grunt;
  }
  if (roll < 0.52) {
    return enemyArchetypes.runner;
  }
  if (roll < 0.76) {
    return enemyArchetypes.brute;
  }
  return enemyArchetypes.shooter;
}

function circlesOverlap(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y) <= a.radius + b.radius;
}

function getScaledCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (GAME_WIDTH / rect.width),
    y: (event.clientY - rect.top) * (GAME_HEIGHT / rect.height),
  };
}

function getWrappedLines(text, maxWidth, font) {
  const characters = Array.from(text);
  const lines = [];
  let currentLine = "";

  ctx.save();
  ctx.font = font;

  for (const character of characters) {
    const nextLine = currentLine + character;
    if (currentLine && ctx.measureText(nextLine).width > maxWidth) {
      lines.push(currentLine);
      currentLine = character;
    } else {
      currentLine = nextLine;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  ctx.restore();
  return lines;
}

function drawWrappedText({
  text,
  x,
  y,
  maxWidth,
  lineHeight,
  font,
  color,
  align = "center",
  maxLines = Infinity,
}) {
  const lines = getWrappedLines(text, maxWidth, font).slice(0, maxLines);

  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;

  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight);
  });

  ctx.restore();
  return lines.length;
}

function traceRoundedRect(x, y, width, height, radius = 14) {
  const actualRadius = Math.min(radius, width / 2, height / 2);

  ctx.beginPath();
  ctx.moveTo(x + actualRadius, y);
  ctx.lineTo(x + width - actualRadius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + actualRadius);
  ctx.lineTo(x + width, y + height - actualRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - actualRadius, y + height);
  ctx.lineTo(x + actualRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - actualRadius);
  ctx.lineTo(x, y + actualRadius);
  ctx.quadraticCurveTo(x, y, x + actualRadius, y);
  ctx.closePath();
}

function drawPanelCard({
  x,
  y,
  width,
  height,
  radius = 16,
  fill = "rgba(17, 24, 39, 0.82)",
  stroke = "rgba(148, 163, 184, 0.35)",
  lineWidth = 1.5,
  accent = null,
  shadowColor = null,
  shadowBlur = 0,
  shadowOffsetY = 0,
}) {
  ctx.save();
  if (shadowColor && shadowBlur > 0) {
    ctx.shadowColor = shadowColor;
    ctx.shadowBlur = shadowBlur;
    ctx.shadowOffsetY = shadowOffsetY;
  }
  traceRoundedRect(x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();

  if (accent) {
    traceRoundedRect(x + 1, y + 1, width - 2, 6, 8);
    ctx.fillStyle = accent;
    ctx.fill();
  }

  traceRoundedRect(x, y, width, height, radius);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
  ctx.restore();
}

function drawHudPanel(x, y, width, height) {
  drawPanelCard({
    x,
    y,
    width,
    height,
    fill: "rgba(17, 24, 39, 0.82)",
    stroke: "rgba(148, 163, 184, 0.35)",
    accent: "rgba(148, 163, 184, 0.14)",
  });
}

function drawBadge({
  text,
  x,
  y,
  centerX = null,
  fill = "rgba(37, 48, 69, 0.92)",
  stroke = "rgba(142, 202, 230, 0.35)",
  color = "#eff6ff",
  font = '13px "Noto Sans SC", sans-serif',
  paddingX = 11,
  height = 26,
}) {
  ctx.save();
  ctx.font = font;
  const width = ctx.measureText(text).width + paddingX * 2;
  const drawX = centerX === null ? x : centerX - width / 2;

  traceRoundedRect(drawX, y, width, height, 999);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, drawX + width / 2, y + height / 2 + 0.5);
  ctx.restore();

  return width;
}

function drawMiniStatCard({ x, y, width, height, label, value, accent }) {
  drawPanelCard({
    x,
    y,
    width,
    height,
    radius: 14,
    fill: "rgba(15, 23, 34, 0.62)",
    stroke: "rgba(148, 163, 184, 0.18)",
    accent,
  });

  ctx.fillStyle = "#94a3b8";
  ctx.font = '13px "Noto Sans SC", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText(label, x + 16, y + 24);

  ctx.fillStyle = "#fff7ed";
  ctx.font = '23px "Noto Sans SC", sans-serif';
  ctx.fillText(value, x + 16, y + 48);
}

function getMainMenuCardRect() {
  return {
    x: GAME_WIDTH / 2 - 280,
    y: 74,
    width: 560,
    height: 392,
  };
}

function getPauseCardRect() {
  return {
    x: GAME_WIDTH / 2 - 260,
    y: 96,
    width: 520,
    height: 348,
  };
}

function getMainMenuSettingsRects() {
  const card = getMainMenuCardRect();
  const blockWidth = 208;
  const blockHeight = 86;
  const top = card.y + 198;

  return {
    difficulty: {
      x: card.x + 54,
      y: top,
      width: blockWidth,
      height: blockHeight,
    },
    volume: {
      x: card.x + card.width - 54 - blockWidth,
      y: top,
      width: blockWidth,
      height: blockHeight,
    },
  };
}

function getPauseSettingsRects() {
  const card = getPauseCardRect();
  const blockWidth = 192;
  const blockHeight = 82;
  const top = card.y + 152;

  return {
    difficulty: {
      x: card.x + 48,
      y: top,
      width: blockWidth,
      height: blockHeight,
    },
    volume: {
      x: card.x + card.width - 48 - blockWidth,
      y: top,
      width: blockWidth,
      height: blockHeight,
    },
  };
}

function getUpgradeCardRects() {
  const cardWidth = 248;
  const cardHeight = 220;
  const gap = 20;
  const totalWidth = cardWidth * UPGRADE_CHOICE_COUNT + gap * (UPGRADE_CHOICE_COUNT - 1);
  const startX = (GAME_WIDTH - totalWidth) / 2;
  const y = GAME_HEIGHT / 2 - 18;

  return Array.from({ length: UPGRADE_CHOICE_COUNT }, (_, index) => ({
    x: startX + index * (cardWidth + gap),
    y,
    width: cardWidth,
    height: cardHeight,
  }));
}

function getRestartButtonRect() {
  return {
    x: GAME_WIDTH / 2 - 110,
    y: GAME_HEIGHT / 2 + 112,
    width: 220,
    height: 62,
  };
}

function getMainMenuButtonRect() {
  const card = getMainMenuCardRect();
  return {
    x: GAME_WIDTH / 2 - 120,
    y: card.y + card.height - 82,
    width: 240,
    height: 64,
  };
}

function getPauseButtonRect() {
  const card = getPauseCardRect();
  return {
    x: GAME_WIDTH / 2 - 120,
    y: card.y + card.height - 84,
    width: 240,
    height: 64,
  };
}

function getDifficultyArrowRects() {
  const { difficulty } = getMainMenuSettingsRects();
  return {
    left: { id: "menu:difficulty-left", x: difficulty.x + 16, y: difficulty.y + 24, width: 42, height: 42 },
    right: { id: "menu:difficulty-right", x: difficulty.x + difficulty.width - 58, y: difficulty.y + 24, width: 42, height: 42 },
  };
}

function getVolumeRects() {
  const { volume } = getMainMenuSettingsRects();
  return {
    minus: { id: "menu:volume-minus", x: volume.x + 16, y: volume.y + 24, width: 42, height: 42 },
    plus: { id: "menu:volume-plus", x: volume.x + volume.width - 58, y: volume.y + 24, width: 42, height: 42 },
  };
}

function getPauseDifficultyArrowRects() {
  const { difficulty } = getPauseSettingsRects();
  return {
    left: { id: "pause:difficulty-left", x: difficulty.x + 14, y: difficulty.y + 22, width: 40, height: 40 },
    right: { id: "pause:difficulty-right", x: difficulty.x + difficulty.width - 54, y: difficulty.y + 22, width: 40, height: 40 },
  };
}

function getPauseVolumeRects() {
  const { volume } = getPauseSettingsRects();
  return {
    minus: { id: "pause:volume-minus", x: volume.x + 14, y: volume.y + 22, width: 40, height: 40 },
    plus: { id: "pause:volume-plus", x: volume.x + volume.width - 54, y: volume.y + 22, width: 40, height: 40 },
  };
}

function getHoveredUiElement(point = pointer) {
  if (!pointer.hasMoved) {
    return null;
  }

  if (isMainMenu()) {
    const button = getMainMenuButtonRect();
    const difficultyArrows = getDifficultyArrowRects();
    const volumeButtons = getVolumeRects();

    if (pointInRect(point, difficultyArrows.left)) {
      return { id: "menu:difficulty-left", rect: difficultyArrows.left };
    }
    if (pointInRect(point, difficultyArrows.right)) {
      return { id: "menu:difficulty-right", rect: difficultyArrows.right };
    }
    if (pointInRect(point, volumeButtons.minus)) {
      return { id: "menu:volume-minus", rect: volumeButtons.minus };
    }
    if (pointInRect(point, volumeButtons.plus)) {
      return { id: "menu:volume-plus", rect: volumeButtons.plus };
    }
    if (pointInRect(point, button)) {
      return { id: "menu:start", rect: button };
    }
    return null;
  }

  if (isPaused()) {
    const button = getPauseButtonRect();
    const difficultyArrows = getPauseDifficultyArrowRects();
    const volumeButtons = getPauseVolumeRects();

    if (pointInRect(point, difficultyArrows.left)) {
      return { id: "pause:difficulty-left", rect: difficultyArrows.left };
    }
    if (pointInRect(point, difficultyArrows.right)) {
      return { id: "pause:difficulty-right", rect: difficultyArrows.right };
    }
    if (pointInRect(point, volumeButtons.minus)) {
      return { id: "pause:volume-minus", rect: volumeButtons.minus };
    }
    if (pointInRect(point, volumeButtons.plus)) {
      return { id: "pause:volume-plus", rect: volumeButtons.plus };
    }
    if (pointInRect(point, button)) {
      return { id: "pause:resume", rect: button };
    }
    return null;
  }

  if (isRunEnded()) {
    const button = getRestartButtonRect();
    if (pointInRect(point, button)) {
      return { id: "result:restart", rect: button };
    }
    return null;
  }

  if (gameState.isChoosingUpgrade) {
    const cardRects = getUpgradeCardRects();
    for (let index = 0; index < cardRects.length; index += 1) {
      if (pointInRect(point, cardRects[index])) {
        return { id: `upgrade:${index}`, rect: cardRects[index] };
      }
    }
  }

  return null;
}

function syncUiHoverState() {
  const hovered = getHoveredUiElement();
  uiState.hoveredId = hovered?.id ?? null;
  canvas.style.cursor = uiState.hoveredId ? "pointer" : "default";
}

function triggerUiFlash(id) {
  uiState.flashId = id;
  uiState.flashTime = UI_FLASH_TIME;
}

function updateUiFeedback(deltaTime) {
  uiState.flashTime = Math.max(0, uiState.flashTime - deltaTime);
  if (uiState.flashTime === 0) {
    uiState.flashId = null;
  }
}

function updateOverlayTransitions(deltaTime) {
  if (isMainMenu()) {
    gameState.menuRevealTime = Math.min(MENU_REVEAL_TIME + 0.18, gameState.menuRevealTime + deltaTime);
  } else {
    gameState.menuRevealTime = 0;
  }

  if (isPaused()) {
    gameState.pauseRevealTime = Math.min(PAUSE_REVEAL_TIME + 0.18, gameState.pauseRevealTime + deltaTime);
  } else {
    gameState.pauseRevealTime = 0;
  }

  if (isRunEnded()) {
    const totalResultTime = RESULT_REVEAL_TIME + RESULT_CARD_STAGGER * 3 + 0.18;
    gameState.resultRevealTime = Math.min(totalResultTime, gameState.resultRevealTime + deltaTime);
  } else {
    gameState.resultRevealTime = 0;
  }
}

function getUiInteraction(id) {
  return {
    hovered: uiState.hoveredId === id,
    pressed: uiState.pressedId === id,
    flashed: uiState.flashId === id ? uiState.flashTime / UI_FLASH_TIME : 0,
  };
}

function sampleUpgradeOptions() {
  const pool = upgradeDefinitions.filter((upgrade) => {
    if (upgrade.id === "first_aid" && gameState.playerHp === PLAYER_MAX_HP) {
      return false;
    }

    if (upgrade.id === "scatter_shot" && player.shotCount >= MAX_SHOT_COUNT) {
      return false;
    }

    if (upgrade.id === "orbital_blades" && player.orbitalBladeCount >= 4) {
      return false;
    }

    return true;
  });

  const shuffled = [...pool];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }

  return shuffled.slice(0, UPGRADE_CHOICE_COUNT);
}

function selectUpgrade(index) {
  if (!gameState.isChoosingUpgrade) {
    return;
  }

  const selected = gameState.currentUpgradeOptions[index];
  if (!selected) {
    return;
  }

  selected.apply();
  registerUpgradeSelection(selected.id);
  if (gameState.currentUpgradeMode === "chest") {
    gameState.pendingChestRewards = Math.max(0, gameState.pendingChestRewards - 1);
  } else {
    gameState.pendingLevelUps = Math.max(0, gameState.pendingLevelUps - 1);
  }

  gameState.isChoosingUpgrade = false;
  gameState.currentUpgradeMode = null;
  gameState.currentUpgradeOptions = [];
  gameState.upgradeRevealTime = 0;
  openNextUpgradeSelectionIfNeeded();
}

function gainExperience(amount) {
  gameState.exp += amount;
  gameState.expFlashTime = EXP_BAR_FLASH_TIME;

  while (gameState.exp >= gameState.expToNextLevel) {
    gameState.exp -= gameState.expToNextLevel;
    gameState.level += 1;
    gameState.pendingLevelUps += 1;
    gameState.expToNextLevel = getExpNeededForLevel(gameState.level);
  }

  if (!gameState.isChoosingUpgrade) {
    openNextUpgradeSelectionIfNeeded();
  }
}

function spawnExperienceGem(x, y, value = 1) {
  const angle = Math.random() * Math.PI * 2;
  const speed = EXP_GEM_DRIFT_SPEED * (0.5 + Math.random() * 0.7);

  gameState.experienceGems.push({
    x,
    y,
    radius: EXP_GEM_RADIUS + (value - 1) * 1.8,
    value,
    velocityX: Math.cos(angle) * speed,
    velocityY: Math.sin(angle) * speed,
    spin: Math.random() * Math.PI * 2,
  });
}

function spawnChest(x, y) {
  gameState.chests.push({
    x,
    y,
    radius: 16,
    bob: Math.random() * Math.PI * 2,
  });
}

function chooseSupplyDropType() {
  if (gameState.playerHp <= 2 && Math.random() < 0.36) {
    return supplyDropTypes.medkit;
  }

  const roll = Math.random();
  if (roll < 0.38) {
    return supplyDropTypes.magnet;
  }
  if (roll < 0.7) {
    return supplyDropTypes.medkit;
  }
  return supplyDropTypes.bomb;
}

function spawnSupplyDrop(x, y, forcedType = null) {
  if (gameState.supplyDrops.length >= SUPPLY_DROP_MAX_COUNT) {
    return;
  }

  const type = forcedType ?? chooseSupplyDropType();
  gameState.supplyDrops.push({
    x,
    y,
    radius: 15,
    bob: Math.random() * Math.PI * 2,
    pulse: Math.random() * Math.PI * 2,
    typeId: type.id,
  });
}

function maybeSpawnSupplyDrop(enemy) {
  if (gameState.supplyDrops.length >= SUPPLY_DROP_MAX_COUNT) {
    return;
  }

  let chance = SUPPLY_DROP_BASE_CHANCE + enemy.expValue * 0.012;
  if (enemy.archetypeId === "elite") {
    chance += 0.1;
  } else if (enemy.archetypeId === "boss") {
    chance += 0.2;
  }

  if (Math.random() < chance) {
    spawnSupplyDrop(enemy.x, enemy.y);
  }
}

function spawnEnemyProjectile(enemy, directionX, directionY) {
  const spawnOffset = enemy.radius + 10;
  gameState.enemyProjectiles.push({
    x: enemy.x + directionX * spawnOffset,
    y: enemy.y + directionY * spawnOffset,
    velocityX: directionX * ENEMY_PROJECTILE_SPEED,
    velocityY: directionY * ENEMY_PROJECTILE_SPEED,
    radius: ENEMY_PROJECTILE_RADIUS,
    lifetime: ENEMY_PROJECTILE_LIFETIME,
    spin: Math.random() * Math.PI * 2,
  });
  playEnemyShotSound();
}

function spawnEliteMark(x, y, isEnraged, ownerType = "elite") {
  const baseRadius = isEnraged ? ELITE_MARK_RADIUS_ENRAGED : ELITE_MARK_RADIUS;
  const baseWarningTime = isEnraged ? ELITE_MARK_PREPARE_TIME_ENRAGED : ELITE_MARK_PREPARE_TIME;
  const radius = ownerType === "boss" ? baseRadius + 18 : baseRadius;
  const warningTime =
    ownerType === "boss" ? Math.max(0.5, baseWarningTime - 0.08) : baseWarningTime;

  gameState.eliteMarks.push({
    x,
    y,
    radius,
    warningTime,
    maxWarningTime: warningTime,
    blastTime: ELITE_MARK_BLAST_TIME,
    exploded: false,
    enraged: isEnraged,
    ownerType,
    pulse: Math.random() * Math.PI * 2,
  });
}

function setKeyState(event, isPressed) {
  const code = event.code;
  if (!CONTROL_CODES.has(code)) {
    return;
  }

  event.preventDefault();

  if (isPressed) {
    inputState.add(code);
    return;
  }

  inputState.delete(code);
}

function updateAimDirection() {
  if (!pointer.hasMoved) {
    return;
  }

  const dx = pointer.x - player.x;
  const dy = pointer.y - player.y;
  const distance = Math.hypot(dx, dy);

  if (distance < 1) {
    return;
  }

  player.aimX = dx / distance;
  player.aimY = dy / distance;
}

function handleKeyDown(event) {
  unlockAudio();

  if (isMainMenu()) {
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      event.preventDefault();
      cycleDifficulty(-1);
      return;
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
      event.preventDefault();
      cycleDifficulty(1);
      return;
    }
    if (event.code === "ArrowUp" || event.code === "KeyW") {
      event.preventDefault();
      setMasterVolume(settings.masterVolume + 0.03);
      return;
    }
    if (event.code === "ArrowDown" || event.code === "KeyS") {
      event.preventDefault();
      setMasterVolume(settings.masterVolume - 0.03);
      return;
    }
    if (event.code === "Enter" || event.code === "Space") {
      event.preventDefault();
      startGame();
    }
    return;
  }

  if (isPaused()) {
    if (event.code === "ArrowLeft" || event.code === "KeyA") {
      event.preventDefault();
      cycleDifficulty(-1);
      return;
    }
    if (event.code === "ArrowRight" || event.code === "KeyD") {
      event.preventDefault();
      cycleDifficulty(1);
      return;
    }
    if (event.code === "ArrowUp" || event.code === "KeyW") {
      event.preventDefault();
      setMasterVolume(settings.masterVolume + 0.03);
      return;
    }
    if (event.code === "ArrowDown" || event.code === "KeyS") {
      event.preventDefault();
      setMasterVolume(settings.masterVolume - 0.03);
      return;
    }
    if (event.code === "Escape" || event.code === "Enter" || event.code === "Space") {
      event.preventDefault();
      resumeGame();
    }
    return;
  }

  if (isRunEnded()) {
    if (event.code === "KeyR" || event.code === "Enter" || event.code === "Space") {
      event.preventDefault();
      restartGame();
    }
    return;
  }

  if (gameState.isChoosingUpgrade) {
    if (event.code === "Digit1") {
      event.preventDefault();
      selectUpgrade(0);
    } else if (event.code === "Digit2") {
      event.preventDefault();
      selectUpgrade(1);
    } else if (event.code === "Digit3") {
      event.preventDefault();
      selectUpgrade(2);
    }
    return;
  }

  if (event.code === "Escape" || event.code === "KeyP") {
    event.preventDefault();
    pauseGame();
    return;
  }

  setKeyState(event, true);
}

function handlePointerMove(event) {
  const point = getScaledCanvasPoint(event);
  pointer.x = point.x;
  pointer.y = point.y;
  pointer.hasMoved = true;
  syncUiHoverState();
}

function handleCanvasPointerDown(event) {
  unlockAudio();
  handlePointerMove(event);
  uiState.pressedId = uiState.hoveredId;
}

function clearUiPressState() {
  uiState.pressedId = null;
}

function applyHoveredUiAction(id) {
  switch (id) {
    case "menu:difficulty-left":
    case "pause:difficulty-left":
      cycleDifficulty(-1);
      return;
    case "menu:difficulty-right":
    case "pause:difficulty-right":
      cycleDifficulty(1);
      return;
    case "menu:volume-minus":
    case "pause:volume-minus":
      setMasterVolume(settings.masterVolume - 0.03);
      return;
    case "menu:volume-plus":
    case "pause:volume-plus":
      setMasterVolume(settings.masterVolume + 0.03);
      return;
    case "menu:start":
      startGame();
      return;
    case "pause:resume":
      resumeGame();
      return;
    case "result:restart":
      restartGame();
      return;
    default:
      if (id.startsWith("upgrade:")) {
        const index = Number(id.split(":")[1]);
        if (!Number.isNaN(index)) {
          selectUpgrade(index);
        }
      }
  }
}

function handleCanvasClick(event) {
  unlockAudio();
  handlePointerMove(event);
  const hovered = getHoveredUiElement(getScaledCanvasPoint(event));
  clearUiPressState();

  if (!hovered) {
    return;
  }

  triggerUiFlash(hovered.id);
  applyHoveredUiAction(hovered.id);
}

function setupInput() {
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", (event) => setKeyState(event, false));
  window.addEventListener("mousemove", handlePointerMove);
  window.addEventListener("pointerdown", unlockAudio);
  window.addEventListener("pointerup", clearUiPressState);
  window.addEventListener("pointercancel", clearUiPressState);
  window.addEventListener("blur", () => {
    inputState.clear();
    clearUiPressState();
    uiState.hoveredId = null;
    canvas.style.cursor = "default";
    if (isPlaying() && !isRunEnded() && !gameState.isChoosingUpgrade) {
      pauseGame();
    }
  });
  canvas.addEventListener("pointerdown", handleCanvasPointerDown);
  canvas.addEventListener("pointerleave", () => {
    uiState.hoveredId = null;
    canvas.style.cursor = "default";
  });
  canvas.addEventListener("click", handleCanvasClick);
}

function updatePlayer(deltaTime) {
  let directionX = 0;
  let directionY = 0;

  if (inputState.has("KeyA") || inputState.has("ArrowLeft")) {
    directionX -= 1;
  }
  if (inputState.has("KeyD") || inputState.has("ArrowRight")) {
    directionX += 1;
  }
  if (inputState.has("KeyW") || inputState.has("ArrowUp")) {
    directionY -= 1;
  }
  if (inputState.has("KeyS") || inputState.has("ArrowDown")) {
    directionY += 1;
  }

  if (directionX !== 0 || directionY !== 0) {
    const length = Math.hypot(directionX, directionY);
    directionX /= length;
    directionY /= length;
  }

  player.x += directionX * player.speed * deltaTime;
  player.y += directionY * player.speed * deltaTime;

  player.x = clamp(player.x, player.radius, GAME_WIDTH - player.radius);
  player.y = clamp(player.y, player.radius, GAME_HEIGHT - player.radius);
  updateAimDirection();
}

function spawnBullet(directionX, directionY, overrides = {}) {
  const spawnOffset = player.radius + 10;
  const bulletRadius = overrides.radius ?? player.bulletRadius;
  const bulletSpeed = overrides.speed ?? player.bulletSpeed;
  const bulletLifetime = overrides.lifetime ?? player.bulletLifetime;
  const pierceRemaining = overrides.pierceRemaining ?? player.bulletPierce;
  const damage = overrides.damage ?? 1;

  gameState.bullets.push({
    x: player.x + directionX * spawnOffset,
    y: player.y + directionY * spawnOffset,
    velocityX: directionX * bulletSpeed,
    velocityY: directionY * bulletSpeed,
    radius: bulletRadius,
    lifetime: bulletLifetime,
    pierceRemaining,
    damage,
    variant: overrides.variant ?? null,
    isHeavy:
      overrides.isHeavy ??
      (pierceRemaining > 0 || bulletRadius >= BULLET_RADIUS + 2),
  });
}

function spawnVolley() {
  const baseAngle = Math.atan2(player.aimY, player.aimX);
  const centerIndex = (player.shotCount - 1) / 2;

  for (let index = 0; index < player.shotCount; index += 1) {
    const angle = baseAngle + (index - centerIndex) * player.shotSpreadStep;
    spawnBullet(Math.cos(angle), Math.sin(angle));
  }

  if (player.stormVolleyUnlocked) {
    spawnBullet(Math.cos(baseAngle), Math.sin(baseAngle), {
      radius: player.bulletRadius + 3.5,
      speed: player.bulletSpeed + 140,
      lifetime: player.bulletLifetime + 0.32,
      pierceRemaining: player.bulletPierce + 2,
      damage: 2,
      isHeavy: true,
      variant: "storm",
    });
  }
}

function updateAutoAttack(deltaTime) {
  gameState.fireCooldown -= deltaTime;
  const effectiveFireInterval = getEffectiveFireInterval();

  while (gameState.fireCooldown <= 0) {
    spawnVolley();
    gameState.fireCooldown += effectiveFireInterval;
  }
}

function updateBullets(deltaTime) {
  for (const bullet of gameState.bullets) {
    bullet.x += bullet.velocityX * deltaTime;
    bullet.y += bullet.velocityY * deltaTime;
    bullet.lifetime -= deltaTime;
  }

  gameState.bullets = gameState.bullets.filter((bullet) => {
    const insideX = bullet.x >= -bullet.radius && bullet.x <= GAME_WIDTH + bullet.radius;
    const insideY = bullet.y >= -bullet.radius && bullet.y <= GAME_HEIGHT + bullet.radius;
    return bullet.lifetime > 0 && insideX && insideY;
  });
}

function updateEnemyProjectiles(deltaTime) {
  const remainingProjectiles = [];

  for (const projectile of gameState.enemyProjectiles) {
    projectile.x += projectile.velocityX * deltaTime;
    projectile.y += projectile.velocityY * deltaTime;
    projectile.lifetime -= deltaTime;
    projectile.spin += deltaTime * 8;

    if (circlesOverlap(projectile, player)) {
      spawnParticleBurst(projectile.x, projectile.y, {
        count: 10,
        colors: ["#e0e7ff", "#a5b4fc", "#818cf8"],
        speedMin: 90,
        speedMax: 180,
        sizeMin: 2,
        sizeMax: 4.6,
        lifeMin: 0.12,
        lifeMax: 0.26,
      });
      applyPlayerDamage(Math.max(1, Math.round(getDifficultyConfig().damageTakenMultiplier * 0.75)));
      continue;
    }

    const insideX = projectile.x >= -projectile.radius && projectile.x <= GAME_WIDTH + projectile.radius;
    const insideY = projectile.y >= -projectile.radius && projectile.y <= GAME_HEIGHT + projectile.radius;
    if (projectile.lifetime > 0 && insideX && insideY) {
      remainingProjectiles.push(projectile);
    }
  }

  gameState.enemyProjectiles = remainingProjectiles;
}

function updateExperienceGems(deltaTime) {
  const collectedIndexes = new Set();

  for (let index = 0; index < gameState.experienceGems.length; index += 1) {
    const gem = gameState.experienceGems[index];
    gem.spin += deltaTime * 4;

    const dx = player.x - gem.x;
    const dy = player.y - gem.y;
    const distance = Math.hypot(dx, dy) || 1;

    if (distance <= player.pickupRange) {
      const homingSpeed =
        EXP_GEM_HOMING_BASE_SPEED + (player.pickupRange - distance) * 6;
      gem.velocityX = (dx / distance) * homingSpeed;
      gem.velocityY = (dy / distance) * homingSpeed;
    } else {
      gem.velocityX *= 0.92;
      gem.velocityY *= 0.92;
    }

    gem.x += gem.velocityX * deltaTime;
    gem.y += gem.velocityY * deltaTime;

    const pickupDistance = player.radius + gem.radius + EXP_GEM_PICKUP_PADDING;
    if (distance <= pickupDistance) {
      collectedIndexes.add(index);
      gainExperience(gem.value);
    }
  }

  gameState.experienceGems = gameState.experienceGems.filter(
    (_, index) => !collectedIndexes.has(index),
  );
}

function updateChests(deltaTime) {
  for (const chest of gameState.chests) {
    chest.bob += deltaTime * 3.2;
  }
}

function updateSupplyDrops(deltaTime) {
  for (const drop of gameState.supplyDrops) {
    drop.bob += deltaTime * 3.4;
    drop.pulse += deltaTime * 4.2;
  }
}

function collectAllExperienceGems() {
  if (gameState.experienceGems.length === 0) {
    gainExperience(2);
    return;
  }

  let totalExp = 0;
  for (const gem of gameState.experienceGems) {
    totalExp += gem.value;
    spawnParticleBurst(gem.x, gem.y, {
      count: 4,
      colors: ["#e0f2fe", "#7dd3fc", "#38bdf8"],
      speedMin: 40,
      speedMax: 120,
      sizeMin: 1.8,
      sizeMax: 3.6,
      lifeMin: 0.08,
      lifeMax: 0.2,
    });
  }

  gameState.experienceGems = [];
  gainExperience(totalExp);
}

function triggerBombEffect(drop) {
  let killCountThisFrame = 0;

  for (const enemy of gameState.enemies) {
    if (enemy.isDead) {
      continue;
    }

    const damage =
      enemy.archetypeId === "boss"
        ? 8
        : enemy.archetypeId === "elite"
          ? 5
          : enemy.archetypeId === "brute"
            ? 3
            : enemy.hp;

    if (applyEnemyDamage(enemy, damage, {
      hitColors: ["#fde68a", "#fca5a5", "#f87171"],
      killColors: ["#fef2f2", "#fca5a5", "#ef4444", "#f59e0b"],
      hitCount: 10,
      hitSpeedMin: 70,
      hitSpeedMax: 170,
      hitSizeMin: 2.6,
      hitSizeMax: 5.4,
      killCountBase: 14,
      killShakeScale: 1.1,
    })) {
      killCountThisFrame += 1;
    }
  }

  gameState.enemies = gameState.enemies.filter((enemy) => !enemy.isDead);
  gameState.enemyProjectiles = [];
  gameState.eliteMarks = [];

  spawnParticleBurst(drop.x, drop.y, {
    count: 32,
    colors: ["#fff1f2", "#fca5a5", "#ef4444", "#f59e0b"],
    speedMin: 120,
    speedMax: 320,
    sizeMin: 3,
    sizeMax: 7.4,
    lifeMin: 0.18,
    lifeMax: 0.42,
  });
  triggerScreenShake(10.5, 0.18);

  if (killCountThisFrame > 0) {
    playKillSound(killCountThisFrame);
  }
}

function applySupplyDropEffect(drop) {
  if (drop.typeId === "magnet") {
    collectAllExperienceGems();
    spawnParticleBurst(player.x, player.y, {
      count: 24,
      colors: ["#f5d0fe", "#d8b4fe", "#a855f7", "#e0f2fe"],
      speedMin: 90,
      speedMax: 240,
      sizeMin: 2.4,
      sizeMax: 5.6,
      lifeMin: 0.16,
      lifeMax: 0.34,
    });
    triggerScreenShake(4.2, 0.1);
    playSupplyPickupSound("magnet");
    return;
  }

  if (drop.typeId === "medkit") {
    if (gameState.playerHp < PLAYER_MAX_HP) {
      gameState.playerHp = Math.min(PLAYER_MAX_HP, gameState.playerHp + 1);
    } else {
      gainExperience(3);
    }
    spawnParticleBurst(player.x, player.y, {
      count: 22,
      colors: ["#dcfce7", "#86efac", "#22c55e", "#f0fdf4"],
      speedMin: 70,
      speedMax: 180,
      sizeMin: 2.2,
      sizeMax: 5.4,
      lifeMin: 0.18,
      lifeMax: 0.36,
    });
    playSupplyPickupSound("medkit");
    return;
  }

  triggerBombEffect(drop);
  playSupplyPickupSound("bomb");
}

function resolveSupplyDropPickup() {
  const pickedIndexes = new Set();

  for (let index = 0; index < gameState.supplyDrops.length; index += 1) {
    const drop = gameState.supplyDrops[index];
    const pickupRadius = player.radius + drop.radius + SUPPLY_DROP_PICKUP_PADDING;
    const distance = Math.hypot(player.x - drop.x, player.y - drop.y);

    if (distance > pickupRadius) {
      continue;
    }

    pickedIndexes.add(index);
    applySupplyDropEffect(drop);
  }

  gameState.supplyDrops = gameState.supplyDrops.filter(
    (_, index) => !pickedIndexes.has(index),
  );
}

function resolveChestPickup() {
  const pickedIndexes = new Set();

  for (let index = 0; index < gameState.chests.length; index += 1) {
    const chest = gameState.chests[index];
    const pickupRadius = player.radius + chest.radius + CHEST_PICKUP_PADDING;
    const distance = Math.hypot(player.x - chest.x, player.y - chest.y);

    if (distance > pickupRadius) {
      continue;
    }

    pickedIndexes.add(index);
    gameState.pendingChestRewards += 1;
    spawnParticleBurst(chest.x, chest.y, {
      count: 20,
      colors: ["#f59e0b", "#fde68a", "#fff7ed", "#fcd34d"],
      speedMin: 90,
      speedMax: 260,
      sizeMin: 2.5,
      sizeMax: 5.8,
      lifeMin: 0.18,
      lifeMax: 0.42,
    });
    triggerScreenShake(5.2, 0.18);
    playChestSound();
  }

  gameState.chests = gameState.chests.filter((_, index) => !pickedIndexes.has(index));

  if (!gameState.isChoosingUpgrade) {
    openNextUpgradeSelectionIfNeeded();
  }
}

function spawnEnemy(forcedArchetype = null) {
  const side = Math.floor(Math.random() * 4);
  const archetype = forcedArchetype ?? chooseEnemyArchetype();
  const radius = randomBetween(archetype.radiusMin, archetype.radiusMax);
  const padding = radius + 24;

  let x = 0;
  let y = 0;

  if (side === 0) {
    x = Math.random() * GAME_WIDTH;
    y = -padding;
  } else if (side === 1) {
    x = GAME_WIDTH + padding;
    y = Math.random() * GAME_HEIGHT;
  } else if (side === 2) {
    x = Math.random() * GAME_WIDTH;
    y = GAME_HEIGHT + padding;
  } else {
    x = -padding;
    y = Math.random() * GAME_HEIGHT;
  }

  const enemy = {
    x,
    y,
    radius,
    speed: (getEnemySpeed() + Math.random() * 18) * archetype.speedMultiplier,
    color: archetype.color,
    outline: archetype.outline,
    coreColor: archetype.coreColor,
    archetypeId: archetype.id,
    hp: archetype.hp,
    maxHp: archetype.hp,
    expValue: archetype.expValue,
    orbitalHitCooldown: 0,
  };

  if (archetype.id === "elite") {
    enemy.eliteState = "chase";
    enemy.eliteStateTime = 0;
    enemy.eliteDashCooldown = randomBetween(2.4, 3.8);
    enemy.eliteMarkCooldown = randomBetween(2.8, 4.4);
    enemy.eliteDashDirectionX = 0;
    enemy.eliteDashDirectionY = 0;
    enemy.eliteTelegraphLength = ELITE_DASH_TELEGRAPH_LENGTH;
    enemy.eliteDashTrail = 0;
  } else if (archetype.id === "boss") {
    enemy.eliteState = "chase";
    enemy.eliteStateTime = 0;
    enemy.eliteDashCooldown = randomBetween(1.8, 2.8);
    enemy.eliteMarkCooldown = randomBetween(2.2, 3.2);
    enemy.eliteDashDirectionX = 0;
    enemy.eliteDashDirectionY = 0;
    enemy.eliteTelegraphLength = ELITE_DASH_TELEGRAPH_LENGTH + 28;
    enemy.eliteDashTrail = 0;
    enemy.isBoss = true;
  } else if (archetype.id === "shooter") {
    enemy.shootCooldown = randomBetween(0.8, 1.6);
    enemy.preferredRange = randomBetween(SHOOTER_MIN_RANGE, SHOOTER_MAX_RANGE);
    enemy.strafeDirection = Math.random() < 0.5 ? -1 : 1;
  }

  gameState.enemies.push(enemy);
}

function spawnEliteEnemy() {
  spawnEnemy(enemyArchetypes.elite);
  gameState.eliteAlertTime = 2.6;
  triggerScreenShake(4.8, 0.16);
  playEliteSpawnSound();
}

function spawnBossEnemy() {
  spawnEnemy(enemyArchetypes.boss);
  gameState.bossAlertTime = BOSS_ALERT_TIME;
  gameState.bossAlertType = "spawn";
  gameState.eliteSpawnCooldown = Math.max(gameState.eliteSpawnCooldown, 10);
  triggerScreenShake(7.2, 0.24);
  playBossSpawnSound();
}

function updateEnemySpawning(deltaTime) {
  gameState.enemySpawnCooldown -= deltaTime;
  gameState.eliteSpawnCooldown -= deltaTime;

  while (
    gameState.enemySpawnCooldown <= 0 &&
    gameState.enemies.length < ENEMY_MAX_COUNT
  ) {
    spawnEnemy();
    gameState.enemySpawnCooldown += getEnemySpawnInterval();
  }

  const activeBoss = getActiveBoss();
  if (
    gameState.bossWaveIndex < BOSS_WAVE_TIMES.length &&
    gameState.elapsedTime >= BOSS_WAVE_TIMES[gameState.bossWaveIndex] &&
    !activeBoss
  ) {
    spawnBossEnemy();
    gameState.bossWaveIndex += 1;
  }

  const eliteCount = gameState.enemies.filter((enemy) => enemy.archetypeId === "elite").length;
  if (gameState.eliteSpawnCooldown <= 0 && eliteCount < 1 && !activeBoss) {
    spawnEliteEnemy();
    gameState.eliteSpawnCooldown += getEliteSpawnInterval();
  }
}

function updateEnemies(deltaTime) {
  for (const enemy of gameState.enemies) {
    const dx = player.x - enemy.x;
    const dy = player.y - enemy.y;
    const distance = Math.hypot(dx, dy) || 1;
    const isSpecialEnemy =
      enemy.archetypeId === "elite" || enemy.archetypeId === "boss";
    const isEnraged =
      isSpecialEnemy && enemy.hp / enemy.maxHp <= 0.5;
    enemy.orbitalHitCooldown = Math.max(0, (enemy.orbitalHitCooldown ?? 0) - deltaTime);

    if (!isSpecialEnemy) {
      if (enemy.archetypeId === "shooter") {
        enemy.shootCooldown = Math.max(0, (enemy.shootCooldown ?? SHOOTER_BASE_INTERVAL) - deltaTime);
        const preferredRange = enemy.preferredRange ?? SHOOTER_MAX_RANGE;
        let moveX = 0;
        let moveY = 0;

        if (distance > preferredRange + 26) {
          moveX = dx / distance;
          moveY = dy / distance;
        } else if (distance < preferredRange - 34) {
          moveX = -dx / distance;
          moveY = -dy / distance;
        } else {
          moveX = (-dy / distance) * (enemy.strafeDirection ?? 1) * 0.72;
          moveY = (dx / distance) * (enemy.strafeDirection ?? 1) * 0.72;
        }

        enemy.x += moveX * enemy.speed * deltaTime;
        enemy.y += moveY * enemy.speed * deltaTime;
        enemy.x = clamp(enemy.x, enemy.radius, GAME_WIDTH - enemy.radius);
        enemy.y = clamp(enemy.y, enemy.radius, GAME_HEIGHT - enemy.radius);

        if (enemy.shootCooldown === 0 && distance <= preferredRange + 56) {
          spawnEnemyProjectile(enemy, dx / distance, dy / distance);
          enemy.shootCooldown = randomBetween(SHOOTER_BASE_INTERVAL - 0.3, SHOOTER_BASE_INTERVAL + 0.55);
          if (Math.random() < 0.35) {
            enemy.strafeDirection *= -1;
          }
        }
      } else {
        const movementSpeed = enemy.speed;
        enemy.x += (dx / distance) * movementSpeed * deltaTime;
        enemy.y += (dy / distance) * movementSpeed * deltaTime;
      }
      continue;
    }

    enemy.eliteDashTrail = Math.max(0, (enemy.eliteDashTrail ?? 0) - deltaTime);
    enemy.eliteStateTime = Math.max(0, (enemy.eliteStateTime ?? 0) - deltaTime);
    enemy.eliteDashCooldown = Math.max(0, (enemy.eliteDashCooldown ?? 0) - deltaTime);
    enemy.eliteMarkCooldown = Math.max(0, (enemy.eliteMarkCooldown ?? 0) - deltaTime);

    if (enemy.eliteState === "charge") {
      if (enemy.eliteStateTime === 0) {
        enemy.eliteState = "dash";
        enemy.eliteStateTime = ELITE_DASH_DURATION;
        enemy.eliteDashTrail = ELITE_DASH_DURATION + 0.08;
        triggerScreenShake(
          enemy.archetypeId === "boss" ? (isEnraged ? 5.4 : 4.2) : isEnraged ? 4.2 : 3.3,
          0.1,
        );
      }
      continue;
    }

    if (enemy.eliteState === "dash") {
      const dashSpeed = enemy.speed * (isEnraged ? ELITE_DASH_SPEED_MULTIPLIER_ENRAGED : ELITE_DASH_SPEED_MULTIPLIER);
      enemy.x += enemy.eliteDashDirectionX * dashSpeed * deltaTime;
      enemy.y += enemy.eliteDashDirectionY * dashSpeed * deltaTime;

      if (enemy.eliteStateTime === 0) {
        enemy.eliteState = "chase";
        enemy.eliteDashCooldown =
          enemy.archetypeId === "boss"
            ? (isEnraged ? ELITE_DASH_COOLDOWN_ENRAGED - 1.2 : ELITE_DASH_COOLDOWN - 1.1)
            : isEnraged ? ELITE_DASH_COOLDOWN_ENRAGED : ELITE_DASH_COOLDOWN;
        enemy.eliteDashTrail = 0.12;
      }
      continue;
    }

    if (
      enemy.eliteDashCooldown === 0 &&
      distance >= ELITE_DASH_MIN_TRIGGER_DISTANCE
    ) {
      enemy.eliteState = "charge";
      enemy.eliteStateTime = isEnraged ? ELITE_DASH_PREPARE_TIME_ENRAGED : ELITE_DASH_PREPARE_TIME;
      enemy.eliteDashDirectionX = dx / distance;
      enemy.eliteDashDirectionY = dy / distance;
      enemy.eliteTelegraphLength = Math.min(
        ELITE_DASH_TELEGRAPH_LENGTH +
          (enemy.archetypeId === "boss" ? 28 : 0) +
          (isEnraged ? 24 : 0),
        Math.max(136, distance - player.radius),
      );
      continue;
    }

    if (
      enemy.eliteMarkCooldown === 0 &&
      enemy.eliteState === "chase" &&
      distance >= ELITE_MARK_TRIGGER_DISTANCE
    ) {
      spawnEliteMark(player.x, player.y, isEnraged, enemy.archetypeId);
      enemy.eliteMarkCooldown =
        enemy.archetypeId === "boss"
          ? (isEnraged ? ELITE_MARK_COOLDOWN_ENRAGED - 0.8 : ELITE_MARK_COOLDOWN - 1.1)
          : (isEnraged ? ELITE_MARK_COOLDOWN_ENRAGED : ELITE_MARK_COOLDOWN);
      playEliteCastSound();
    }

    const movementSpeed = enemy.speed * (isEnraged ? (enemy.archetypeId === "boss" ? 1.42 : 1.3) : 1);
    enemy.x += (dx / distance) * movementSpeed * deltaTime;
    enemy.y += (dy / distance) * movementSpeed * deltaTime;
  }
}

function applyEnemyDamage(
  enemy,
  damage,
  {
    hitColors = [enemy.coreColor, enemy.outline],
    killColors = [enemy.color, enemy.outline, enemy.coreColor, "#f59e0b"],
    hitCount = 6,
    hitSpeedMin = 45,
    hitSpeedMax = 120,
    hitSizeMin = 2,
    hitSizeMax = 4,
    killCountBase = 10,
    killShakeScale = 0.8,
  } = {},
) {
  enemy.hp -= damage;

  if (enemy.hp > 0) {
    spawnParticleBurst(enemy.x, enemy.y, {
      count: hitCount,
      colors: hitColors,
      speedMin: hitSpeedMin,
      speedMax: hitSpeedMax,
      sizeMin: hitSizeMin,
      sizeMax: hitSizeMax,
      lifeMin: 0.12,
      lifeMax: 0.22,
    });
    return false;
  }

  enemy.isDead = true;
  gameState.totalKills += 1;
  spawnExperienceGem(enemy.x, enemy.y, enemy.expValue);
  spawnParticleBurst(enemy.x, enemy.y, {
    count: killCountBase + enemy.expValue * 4,
    colors: killColors,
    speedMin: 80,
    speedMax: 240,
    sizeMin: 2.5,
    sizeMax: 5.8 + enemy.expValue,
    lifeMin: 0.18,
    lifeMax: 0.4,
  });
  triggerScreenShake(2.4 + enemy.expValue * killShakeScale, 0.08 + enemy.expValue * 0.02);
  maybeSpawnSupplyDrop(enemy);

  if (enemy.archetypeId === "elite") {
    gameState.eliteAlertTime = 1.8;
    spawnChest(enemy.x, enemy.y);
  } else if (enemy.archetypeId === "boss") {
    gameState.bossAlertTime = 2.2;
    gameState.bossAlertType = "defeat";
    gameState.eliteSpawnCooldown = Math.max(gameState.eliteSpawnCooldown, 10);
    gameState.eliteMarks = gameState.eliteMarks.filter((mark) => mark.ownerType !== "boss");
    spawnChest(enemy.x - 26, enemy.y - 8);
    spawnChest(enemy.x + 26, enemy.y + 8);
    spawnParticleBurst(enemy.x, enemy.y, {
      count: 32,
      colors: ["#fff1f2", "#fda4af", "#fb7185", "#f59e0b"],
      speedMin: 120,
      speedMax: 320,
      sizeMin: 3.2,
      sizeMax: 8.4,
      lifeMin: 0.22,
      lifeMax: 0.48,
    });
    triggerScreenShake(13.5, 0.22);
  }

  return true;
}

function resolveBulletEnemyCollisions() {
  const hitBulletIndexes = new Set();
  let killCountThisFrame = 0;

  for (let bulletIndex = 0; bulletIndex < gameState.bullets.length; bulletIndex += 1) {
    const bullet = gameState.bullets[bulletIndex];

    for (let enemyIndex = 0; enemyIndex < gameState.enemies.length; enemyIndex += 1) {
      const enemy = gameState.enemies[enemyIndex];
      if (enemy.isDead) {
        continue;
      }

      if (!circlesOverlap(bullet, enemy)) {
        continue;
      }

      if (applyEnemyDamage(enemy, bullet.damage ?? 1)) {
        killCountThisFrame += 1;
      }

      if (bullet.pierceRemaining > 0) {
        bullet.pierceRemaining -= 1;
        continue;
      }

      hitBulletIndexes.add(bulletIndex);
      break;
    }
  }

  gameState.bullets = gameState.bullets.filter((_, index) => !hitBulletIndexes.has(index));
  gameState.enemies = gameState.enemies.filter((enemy) => !enemy.isDead);

  if (killCountThisFrame > 0) {
    playKillSound(killCountThisFrame);
  }
}

function resolveOrbitalBladeCollisions() {
  if (player.orbitalBladeCount <= 0) {
    return;
  }

  const blades = getOrbitalBlades();
  let killCountThisFrame = 0;

  for (const blade of blades) {
    for (const enemy of gameState.enemies) {
      if (enemy.isDead || enemy.orbitalHitCooldown > 0) {
        continue;
      }

      if (!circlesOverlap(blade, enemy)) {
        continue;
      }

      enemy.orbitalHitCooldown = player.orbitalBladeHitCooldown;
      if (applyEnemyDamage(enemy, player.orbitalBladeDamage, {
        hitColors: player.orbitalEvolutionUnlocked
          ? ["#fef3c7", "#fde68a", "#fb7185"]
          : ["#fde68a", "#fef3c7", "#fbbf24"],
        killColors: player.orbitalEvolutionUnlocked
          ? ["#fff7ed", "#fde68a", "#fb7185", enemy.coreColor]
          : ["#f59e0b", "#fde68a", enemy.outline, enemy.coreColor],
        hitCount: 8,
        hitSpeedMin: 70,
        hitSpeedMax: 160,
        hitSizeMin: player.orbitalEvolutionUnlocked ? 2.6 : 2.2,
        hitSizeMax: player.orbitalEvolutionUnlocked ? 5.2 : 4.6,
        killCountBase: player.orbitalEvolutionUnlocked ? 15 : 12,
        killShakeScale: player.orbitalEvolutionUnlocked ? 1.2 : 1,
      })) {
        killCountThisFrame += 1;
      }
      break;
    }
  }

  gameState.enemies = gameState.enemies.filter((enemy) => !enemy.isDead);

  if (killCountThisFrame > 0) {
    playKillSound(killCountThisFrame);
  }
}

function applyPlayerDamage(amount) {
  if (gameState.playerHurtCooldown > 0 || amount <= 0) {
    return false;
  }

  gameState.playerHp = Math.max(0, gameState.playerHp - amount);
  gameState.playerHurtCooldown = player.hurtCooldown;
  gameState.playerHurtFlashTime = PLAYER_HURT_FLASH_TIME;
  gameState.damageFlashTime = DAMAGE_FLASH_TIME;
  spawnParticleBurst(player.x, player.y, {
    count: 18,
    colors: ["#fca5a5", "#fb7185", "#fecaca", "#fdba74"],
    speedMin: 110,
    speedMax: 260,
    sizeMin: 3,
    sizeMax: 6,
    lifeMin: 0.22,
    lifeMax: 0.46,
  });
  triggerScreenShake(7.5, 0.16);
  playHurtSound();

  if (gameState.playerHp === 0) {
    gameState.isGameOver = true;
    gameState.resultRevealTime = 0;
    inputState.clear();
  }

  return true;
}

function updateEliteMarks(deltaTime) {
  for (const mark of gameState.eliteMarks) {
    const isBossMark = mark.ownerType === "boss";
    mark.pulse += deltaTime * 4.8;

    if (!mark.exploded) {
      mark.warningTime = Math.max(0, mark.warningTime - deltaTime);

      if (mark.warningTime === 0) {
        mark.exploded = true;
        mark.blastTime = ELITE_MARK_BLAST_TIME;
        spawnParticleBurst(mark.x, mark.y, {
          count: isBossMark ? (mark.enraged ? 30 : 24) : mark.enraged ? 24 : 18,
          colors: isBossMark
            ? mark.enraged
              ? ["#fdba74", "#fb7185", "#f97316", "#fff7ed"]
              : ["#fecdd3", "#fb7185", "#be123c", "#fff1f2"]
            : mark.enraged
              ? ["#fdba74", "#fb7185", "#f97316", "#fff7ed"]
              : ["#e9d5ff", "#c084fc", "#f5d0fe", "#fff7ed"],
          speedMin: isBossMark ? 110 : 80,
          speedMax: isBossMark ? (mark.enraged ? 320 : 260) : mark.enraged ? 280 : 220,
          sizeMin: 2.6,
          sizeMax: isBossMark ? (mark.enraged ? 8.2 : 6.8) : mark.enraged ? 7 : 5.6,
          lifeMin: 0.16,
          lifeMax: 0.34,
        });
        triggerScreenShake(
          isBossMark ? (mark.enraged ? 7.4 : 6.2) : mark.enraged ? 6.2 : 4.8,
          0.12,
        );
        playEliteBurstSound();

        const blastDistance = Math.hypot(player.x - mark.x, player.y - mark.y);
        if (blastDistance <= mark.radius + player.radius * 0.4) {
          const damageAmount = isBossMark
            ? Math.max(
              1,
              Math.round(
                getDifficultyConfig().damageTakenMultiplier * (mark.enraged ? 1.2 : 1),
              ),
            )
            : Math.max(1, Math.round(getDifficultyConfig().damageTakenMultiplier * 0.7));
          applyPlayerDamage(damageAmount);
        }
      }
      continue;
    }

    mark.blastTime = Math.max(0, mark.blastTime - deltaTime);
  }

  gameState.eliteMarks = gameState.eliteMarks.filter(
    (mark) => !mark.exploded || mark.blastTime > 0,
  );
}

function updatePlayerDamage(deltaTime) {
  gameState.playerHurtCooldown = Math.max(0, gameState.playerHurtCooldown - deltaTime);
  gameState.playerHurtFlashTime = Math.max(0, gameState.playerHurtFlashTime - deltaTime);

  if (gameState.playerHurtCooldown > 0) {
    return;
  }

  const isTouchingEnemy = gameState.enemies.some((enemy) => circlesOverlap(player, enemy));
  if (!isTouchingEnemy) {
    return;
  }

  const damageAmount = Math.max(1, Math.round(getDifficultyConfig().damageTakenMultiplier));
  applyPlayerDamage(damageAmount);
}

function updateStatus() {
  if (isMainMenu()) {
    statusText.textContent = "主菜单";
    return;
  }

  if (isPaused()) {
    statusText.textContent = "已暂停";
    return;
  }

  if (gameState.isChoosingUpgrade) {
    statusText.textContent = gameState.currentUpgradeMode === "chest" ? "宝箱奖励" : "升级选择";
    return;
  }

  if (gameState.hasWon) {
    statusText.textContent = "生存成功";
    return;
  }

  if (gameState.isGameOver) {
    statusText.textContent = "战斗失败";
    return;
  }

  statusText.textContent =
    `${getDifficultyConfig().label}` +
    ` | 第 ${getCurrentWave()} 波` +
    ` | Lv.${gameState.level}` +
    ` | 剩余 ${formatTime(getRemainingSurvivalTime())}`;
}

function drawArena() {
  ctx.fillStyle = "#0f1722";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.strokeStyle = "#1b2433";
  ctx.lineWidth = 1;

  for (let x = 0; x <= GAME_WIDTH; x += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, GAME_HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y <= GAME_HEIGHT; y += GRID_SIZE) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(GAME_WIDTH, y);
    ctx.stroke();
  }
}

function drawPlayer() {
  ctx.fillStyle = gameState.playerHurtFlashTime > 0 ? "#fca5a5" : player.color;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#fff4d6";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.radius + 6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(player.x, player.y, player.pickupRange, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#fbbf24";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(
    player.x + player.aimX * 34,
    player.y + player.aimY * 34,
  );
  ctx.stroke();
}

function drawBullets() {
  for (const bullet of gameState.bullets) {
    ctx.fillStyle = bullet.variant === "storm" ? "#7dd3fc" : bullet.isHeavy ? "#f59e0b" : "#fde68a";
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle =
      bullet.variant === "storm" ? "#eff6ff" : bullet.isHeavy ? "#ffedd5" : "#fff7cc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius + 2, 0, Math.PI * 2);
    ctx.stroke();

    if (!bullet.isHeavy) {
      continue;
    }

    ctx.strokeStyle =
      bullet.variant === "storm" ? "rgba(125, 211, 252, 0.38)" : "rgba(245, 158, 11, 0.35)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius + 6, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawEnemyProjectiles() {
  for (const projectile of gameState.enemyProjectiles) {
    ctx.save();
    ctx.translate(projectile.x, projectile.y);
    ctx.rotate(projectile.spin);

    ctx.fillStyle = "#818cf8";
    ctx.beginPath();
    ctx.moveTo(0, -projectile.radius - 2);
    ctx.lineTo(projectile.radius + 2, 0);
    ctx.lineTo(0, projectile.radius + 2);
    ctx.lineTo(-projectile.radius - 2, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#e0e7ff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.strokeStyle = "rgba(129, 140, 248, 0.28)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, projectile.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawOrbitalBlades() {
  const blades = getOrbitalBlades();

  for (const blade of blades) {
    ctx.save();
    ctx.translate(blade.x, blade.y);
    ctx.rotate(blade.angle + Math.PI / 4);

    ctx.fillStyle = player.orbitalEvolutionUnlocked ? "#fb7185" : "#f59e0b";
    ctx.beginPath();
    ctx.moveTo(0, -blade.radius);
    ctx.lineTo(blade.radius * 0.75, 0);
    ctx.lineTo(0, blade.radius);
    ctx.lineTo(-blade.radius * 0.75, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = player.orbitalEvolutionUnlocked ? "#fff1f2" : "#fff7ed";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = player.orbitalEvolutionUnlocked ? "#fde68a" : "#fef3c7";
    ctx.fillRect(-2, -blade.radius * 0.72, 4, blade.radius * 1.44);

    if (player.orbitalEvolutionUnlocked) {
      ctx.strokeStyle = "rgba(251, 113, 133, 0.32)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, blade.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawExperienceGems() {
  for (const gem of gameState.experienceGems) {
    ctx.fillStyle = gem.value > 1 ? "#22d3ee" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(gem.x, gem.y, gem.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = gem.value > 1 ? "#cffafe" : "#dbeafe";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(gem.x, gem.y, gem.radius + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      gem.x,
      gem.y,
      gem.radius + 5 + Math.sin(gem.spin) * 1.5,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
}

function drawChests() {
  for (const chest of gameState.chests) {
    const bobOffset = Math.sin(chest.bob) * 3;

    ctx.fillStyle = "#8b5a2b";
    ctx.fillRect(chest.x - chest.radius, chest.y - chest.radius + bobOffset, chest.radius * 2, chest.radius * 1.35);
    ctx.fillStyle = "#f59e0b";
    ctx.fillRect(chest.x - chest.radius, chest.y - chest.radius * 0.22 + bobOffset, chest.radius * 2, chest.radius * 0.42);
    ctx.fillStyle = "#fef3c7";
    ctx.fillRect(chest.x - 3, chest.y - chest.radius * 0.95 + bobOffset, 6, chest.radius * 1.95);
    ctx.strokeStyle = "#fff7ed";
    ctx.lineWidth = 2;
    ctx.strokeRect(chest.x - chest.radius, chest.y - chest.radius + bobOffset, chest.radius * 2, chest.radius * 1.35);
  }
}

function drawSupplyDrops() {
  for (const drop of gameState.supplyDrops) {
    const type = supplyDropTypes[drop.typeId];
    const bobOffset = Math.sin(drop.bob) * 3;
    const pulseRadius = drop.radius + 6 + Math.sin(drop.pulse) * 2;

    ctx.strokeStyle = `${type.outline}66`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(drop.x, drop.y + bobOffset, pulseRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = type.color;
    ctx.beginPath();
    ctx.arc(drop.x, drop.y + bobOffset, drop.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = type.outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(drop.x, drop.y + bobOffset, drop.radius + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(drop.x, drop.y + bobOffset);
    ctx.strokeStyle = type.outline;
    ctx.fillStyle = type.outline;
    ctx.lineWidth = 2.5;

    if (drop.typeId === "magnet") {
      ctx.beginPath();
      ctx.arc(0, -1, 6.5, Math.PI, 0);
      ctx.stroke();
      ctx.strokeRect(-6.5, -1, 4, 7);
      ctx.strokeRect(2.5, -1, 4, 7);
    } else if (drop.typeId === "medkit") {
      ctx.fillRect(-3, -8, 6, 16);
      ctx.fillRect(-8, -3, 16, 6);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -6);
      ctx.lineTo(9, -11);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(10, -12, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

function drawEliteMarks() {
  for (const mark of gameState.eliteMarks) {
    const isBossMark = mark.ownerType === "boss";
    if (!mark.exploded) {
      const progress = 1 - mark.warningTime / mark.maxWarningTime;
      const pulseRadius = mark.radius + Math.sin(mark.pulse) * 4;

      ctx.fillStyle = isBossMark
        ? mark.enraged
          ? `rgba(249, 115, 22, ${0.1 + progress * 0.16})`
          : `rgba(190, 24, 93, ${0.08 + progress * 0.14})`
        : mark.enraged
          ? `rgba(249, 115, 22, ${0.06 + progress * 0.12})`
          : `rgba(168, 85, 247, ${0.05 + progress * 0.1})`;
      ctx.beginPath();
      ctx.arc(mark.x, mark.y, mark.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isBossMark
        ? mark.enraged
          ? `rgba(255, 237, 213, ${0.34 + progress * 0.38})`
          : `rgba(254, 205, 211, ${0.3 + progress * 0.32})`
        : mark.enraged
          ? `rgba(254, 215, 170, ${0.28 + progress * 0.34})`
          : `rgba(233, 213, 255, ${0.22 + progress * 0.3})`;
      ctx.lineWidth = (isBossMark ? 4 : 3) + progress * 2;
      ctx.beginPath();
      ctx.arc(mark.x, mark.y, pulseRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = isBossMark
        ? mark.enraged
          ? `rgba(255, 247, 237, ${0.28 + progress * 0.24})`
          : `rgba(255, 241, 242, ${0.24 + progress * 0.22})`
        : mark.enraged
          ? `rgba(255, 247, 237, ${0.22 + progress * 0.22})`
          : `rgba(250, 245, 255, ${0.18 + progress * 0.18})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(mark.x - mark.radius * 0.5, mark.y);
      ctx.lineTo(mark.x + mark.radius * 0.5, mark.y);
      ctx.moveTo(mark.x, mark.y - mark.radius * 0.5);
      ctx.lineTo(mark.x, mark.y + mark.radius * 0.5);
      if (isBossMark) {
        ctx.moveTo(mark.x - mark.radius * 0.34, mark.y - mark.radius * 0.34);
        ctx.lineTo(mark.x + mark.radius * 0.34, mark.y + mark.radius * 0.34);
        ctx.moveTo(mark.x + mark.radius * 0.34, mark.y - mark.radius * 0.34);
        ctx.lineTo(mark.x - mark.radius * 0.34, mark.y + mark.radius * 0.34);
      }
      ctx.stroke();
      continue;
    }

    const blastProgress = 1 - mark.blastTime / ELITE_MARK_BLAST_TIME;
    const blastRadius = lerp(mark.radius * 0.5, mark.radius * 1.2, blastProgress);

    ctx.fillStyle = isBossMark
      ? mark.enraged
        ? `rgba(251, 146, 60, ${0.34 * (1 - blastProgress)})`
        : `rgba(251, 113, 133, ${0.28 * (1 - blastProgress)})`
      : mark.enraged
        ? `rgba(251, 146, 60, ${0.3 * (1 - blastProgress)})`
        : `rgba(216, 180, 254, ${0.24 * (1 - blastProgress)})`;
    ctx.beginPath();
    ctx.arc(mark.x, mark.y, blastRadius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isBossMark
      ? mark.enraged
        ? `rgba(255, 237, 213, ${0.66 * (1 - blastProgress)})`
        : `rgba(255, 241, 242, ${0.58 * (1 - blastProgress)})`
      : mark.enraged
        ? `rgba(255, 237, 213, ${0.6 * (1 - blastProgress)})`
        : `rgba(250, 245, 255, ${0.52 * (1 - blastProgress)})`;
    ctx.lineWidth = 6 - blastProgress * 2;
    ctx.beginPath();
    ctx.arc(mark.x, mark.y, blastRadius, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawParticles() {
  if (gameState.particles.length === 0) {
    return;
  }

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  for (const particle of gameState.particles) {
    ctx.globalAlpha = particle.life / particle.maxLife;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawEnemies() {
  for (const enemy of gameState.enemies) {
    const isElite = enemy.archetypeId === "elite";
    const isBoss = enemy.archetypeId === "boss";
    const isSpecialEnemy = isElite || isBoss;
    const isEnraged = isSpecialEnemy && enemy.hp / enemy.maxHp <= 0.5;
    const isCharging = isSpecialEnemy && enemy.eliteState === "charge";
    const isDashing = isSpecialEnemy && enemy.eliteState === "dash";

    if (isSpecialEnemy) {
      if (isCharging) {
        const chargeProgress = 1 - (enemy.eliteStateTime / (isEnraged ? ELITE_DASH_PREPARE_TIME_ENRAGED : ELITE_DASH_PREPARE_TIME));
        const telegraphLength = enemy.eliteTelegraphLength ?? ELITE_DASH_TELEGRAPH_LENGTH;

        ctx.save();
        ctx.translate(enemy.x, enemy.y);
        ctx.rotate(Math.atan2(enemy.eliteDashDirectionY, enemy.eliteDashDirectionX));
        ctx.strokeStyle = isBoss
          ? isEnraged
            ? `rgba(251, 146, 60, ${0.34 + chargeProgress * 0.38})`
            : `rgba(254, 205, 211, ${0.3 + chargeProgress * 0.34})`
          : isEnraged
            ? `rgba(251, 146, 60, ${0.26 + chargeProgress * 0.34})`
            : `rgba(233, 213, 255, ${0.2 + chargeProgress * 0.3})`;
        ctx.lineWidth = (isBoss ? 8 : 6) + chargeProgress * 4;
        ctx.beginPath();
        ctx.moveTo(enemy.radius + 10, 0);
        ctx.lineTo(telegraphLength, 0);
        ctx.stroke();

        ctx.strokeStyle = isBoss
          ? isEnraged
            ? `rgba(255, 237, 213, ${0.28 + chargeProgress * 0.26})`
            : `rgba(255, 241, 242, ${0.24 + chargeProgress * 0.24})`
          : isEnraged
            ? `rgba(255, 237, 213, ${0.22 + chargeProgress * 0.24})`
            : `rgba(250, 245, 255, ${0.18 + chargeProgress * 0.22})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(enemy.radius + 8, -10 - chargeProgress * 4);
        ctx.lineTo(telegraphLength - 14, 0);
        ctx.lineTo(enemy.radius + 8, 10 + chargeProgress * 4);
        ctx.stroke();
        ctx.restore();
      }

      if (isDashing || enemy.eliteDashTrail > 0) {
        ctx.strokeStyle = isBoss
          ? isEnraged
            ? "rgba(251, 146, 60, 0.34)"
            : "rgba(251, 113, 133, 0.28)"
          : isEnraged
            ? "rgba(251, 146, 60, 0.24)"
            : "rgba(216, 180, 254, 0.22)";
        ctx.lineWidth = isBoss ? 14 : 10;
        ctx.beginPath();
        ctx.moveTo(enemy.x - enemy.eliteDashDirectionX * enemy.radius * 1.4, enemy.y - enemy.eliteDashDirectionY * enemy.radius * 1.4);
        ctx.lineTo(enemy.x - enemy.eliteDashDirectionX * enemy.radius * 3.6, enemy.y - enemy.eliteDashDirectionY * enemy.radius * 3.6);
        ctx.stroke();
      }

      ctx.strokeStyle = isBoss
        ? isEnraged
          ? "rgba(251, 146, 60, 0.52)"
          : "rgba(251, 113, 133, 0.42)"
        : isEnraged
          ? "rgba(251, 146, 60, 0.45)"
          : "rgba(216, 180, 254, 0.35)";
      ctx.lineWidth = isBoss ? (isDashing ? 10 : 8) : isDashing ? 8 : 6;
      ctx.beginPath();
      ctx.arc(
        enemy.x,
        enemy.y,
        enemy.radius + (isBoss ? 14 : 10) + Math.sin(gameState.elapsedTime * 5) * 2 + (isCharging ? 3 : 0),
        0,
        Math.PI * 2,
      );
      ctx.stroke();

      if (isBoss) {
        ctx.strokeStyle = isEnraged
          ? "rgba(255, 237, 213, 0.3)"
          : "rgba(253, 230, 138, 0.24)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(
          enemy.x,
          enemy.y,
          enemy.radius + 24 + Math.sin(gameState.elapsedTime * 3.8) * 3,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
    }

    ctx.fillStyle = enemy.color;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = enemy.outline;
    ctx.lineWidth = enemy.archetypeId === "brute" ? 4 : isBoss ? 4 : 2;
    ctx.beginPath();
    ctx.arc(enemy.x, enemy.y, enemy.radius + 3, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = enemy.coreColor;
    if (enemy.archetypeId === "runner") {
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, Math.max(3, enemy.radius * 0.34), 0, Math.PI * 2);
      ctx.fill();
    } else if (enemy.archetypeId === "shooter") {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.rotate(Math.atan2(player.y - enemy.y, player.x - enemy.x));
      ctx.beginPath();
      ctx.moveTo(enemy.radius * 0.38, 0);
      ctx.lineTo(-enemy.radius * 0.18, -enemy.radius * 0.22);
      ctx.lineTo(-enemy.radius * 0.18, enemy.radius * 0.22);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(199, 210, 254, 0.62)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(enemy.radius * 0.74, 0);
      ctx.stroke();
      ctx.restore();
    } else if (isBoss) {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.rotate(gameState.elapsedTime * 0.8);
      ctx.beginPath();
      ctx.moveTo(0, -enemy.radius * 0.56);
      ctx.lineTo(enemy.radius * 0.56, 0);
      ctx.lineTo(0, enemy.radius * 0.56);
      ctx.lineTo(-enemy.radius * 0.56, 0);
      ctx.closePath();
      ctx.fill();

      ctx.rotate(gameState.elapsedTime * 1.4);
      ctx.strokeStyle = isEnraged ? "#fff7ed" : "#fde68a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-enemy.radius * 0.38, 0);
      ctx.lineTo(enemy.radius * 0.38, 0);
      ctx.moveTo(0, -enemy.radius * 0.38);
      ctx.lineTo(0, enemy.radius * 0.38);
      ctx.stroke();
      ctx.restore();
    } else if (enemy.archetypeId === "elite") {
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      ctx.rotate(gameState.elapsedTime * 1.6);
      ctx.fillRect(-enemy.radius * 0.12, -enemy.radius * 0.5, enemy.radius * 0.24, enemy.radius);
      ctx.fillRect(-enemy.radius * 0.5, -enemy.radius * 0.12, enemy.radius, enemy.radius * 0.24);
      ctx.restore();
    } else if (enemy.archetypeId === "brute") {
      ctx.fillRect(enemy.x - enemy.radius * 0.3, enemy.y - enemy.radius * 0.3, enemy.radius * 0.6, enemy.radius * 0.6);
    } else {
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, Math.max(4, enemy.radius * 0.26), 0, Math.PI * 2);
      ctx.fill();
    }

    if (enemy.maxHp <= 1) {
      continue;
    }

    const barWidth = enemy.radius * (isBoss ? 2.2 : 1.6);
    const barHeight = isBoss ? 7 : 5;
    const barX = enemy.x - barWidth / 2;
    const barY = enemy.y - enemy.radius - (isBoss ? 18 : 12);

    ctx.fillStyle = "rgba(15, 23, 34, 0.8)";
    ctx.fillRect(barX, barY, barWidth, barHeight);
    ctx.fillStyle = isBoss ? "#fecdd3" : "#e2e8f0";
    ctx.fillRect(barX, barY, barWidth * (enemy.hp / enemy.maxHp), barHeight);
    ctx.strokeStyle = isBoss ? "#fb7185" : "#94a3b8";
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barWidth, barHeight);

    if (!isSpecialEnemy) {
      continue;
    }

    ctx.fillStyle = isBoss
      ? isCharging
        ? "#fff7ed"
        : isEnraged
          ? "#fed7aa"
          : "#fff1f2"
      : isCharging
        ? "#fff7ed"
        : isEnraged
          ? "#fed7aa"
          : "#f5e8ff";
    ctx.font = `${isBoss ? 13 : 12}px "Noto Sans SC", sans-serif`;
    ctx.textAlign = "center";
    const specialLabel = isBoss
      ? isCharging
        ? "BOSS CHARGE"
        : isDashing
          ? "BOSS DASH"
          : isEnraged
            ? "PHASE 2"
            : "BOSS"
      : isCharging
        ? "CHARGING"
        : isDashing
          ? "DASH"
          : isEnraged
            ? "ENRAGED"
            : "ELITE";
    ctx.fillText(specialLabel, enemy.x, barY - 6);
  }
}

function drawPlayerStats() {
  const leftPanel = { x: 18, y: 18, width: 304, height: 144 };
  const rightPanel = { x: GAME_WIDTH - 242, y: 18, width: 224, height: 112 };
  const expProgress = gameState.exp / gameState.expToNextLevel;
  const timeProgress = gameState.elapsedTime / SURVIVAL_GOAL_SECONDS;
  const difficulty = getDifficultyConfig();
  const eliteCount = gameState.enemies.filter((enemy) => enemy.archetypeId === "elite").length;
  const bossCount = gameState.enemies.filter((enemy) => enemy.archetypeId === "boss").length;
  const shooterCount = gameState.enemies.filter((enemy) => enemy.archetypeId === "shooter").length;

  drawHudPanel(leftPanel.x, leftPanel.y, leftPanel.width, leftPanel.height);
  drawHudPanel(rightPanel.x, rightPanel.y, rightPanel.width, rightPanel.height);

  ctx.textAlign = "left";
  ctx.font = '14px "Noto Sans SC", sans-serif';
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("生命", leftPanel.x + 16, leftPanel.y + 24);
  ctx.fillText(`Lv.${gameState.level}`, leftPanel.x + 16, leftPanel.y + 52);
  ctx.fillText(`击杀 ${gameState.totalKills}`, leftPanel.x + 98, leftPanel.y + 52);

  for (let index = 0; index < PLAYER_MAX_HP; index += 1) {
    const heartX = leftPanel.x + 64 + index * 28;
    const isFilled = index < gameState.playerHp;
    ctx.fillStyle = isFilled ? "#fb7185" : "#3a455c";
    ctx.beginPath();
    ctx.arc(heartX, leftPanel.y + 20, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  const barX = leftPanel.x + 16;
  const barY = leftPanel.y + 64;
  const barWidth = leftPanel.width - 32;

  ctx.fillStyle = gameState.expFlashTime > 0 ? "#314765" : "#253045";
  ctx.fillRect(barX, barY, barWidth, 14);
  ctx.fillStyle = gameState.expFlashTime > 0 ? "#7dd3fc" : "#38bdf8";
  ctx.fillRect(barX, barY, barWidth * expProgress, 14);
  ctx.strokeStyle = gameState.expFlashTime > 0 ? "#e0f2fe" : "#8ecae6";
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barWidth, 14);

  ctx.fillStyle = gameState.expFlashTime > 0 ? "#eff6ff" : "#d7e9f3";
  ctx.font = '13px "Noto Sans SC", sans-serif';
  ctx.fillText(`经验 ${gameState.exp}/${gameState.expToNextLevel}`, barX, barY + 30);
  ctx.fillText(
    `齐射 x${player.shotCount}${player.stormVolleyUnlocked ? "★" : ""} | 飞刃 x${player.orbitalBladeCount}${player.orbitalEvolutionUnlocked ? "★" : ""} | 间隔 ${getEffectiveFireInterval().toFixed(2)}s`,
    barX,
    barY + 50,
  );
  ctx.fillText(
    `磁吸 ${Math.round(player.pickupRange)} | 刃伤 ${player.orbitalBladeDamage} | 受击冷却 ${player.hurtCooldown.toFixed(2)}s`,
    barX,
    barY + 68,
  );

  const timerBarX = rightPanel.x + 16;
  const timerBarY = rightPanel.y + 62;
  const timerBarWidth = rightPanel.width - 32;

  let badgeX = rightPanel.x + 16;
  badgeX += drawBadge({
    text: difficulty.label,
    x: badgeX,
    y: rightPanel.y + 14,
    fill: "rgba(37, 48, 69, 0.9)",
    stroke: "rgba(142, 202, 230, 0.32)",
  }) + 8;
  drawBadge({
    text: `第 ${getCurrentWave()} 波`,
    x: badgeX,
    y: rightPanel.y + 14,
    fill: "rgba(39, 61, 54, 0.9)",
    stroke: "rgba(52, 211, 153, 0.32)",
  });

  ctx.textAlign = "right";
  ctx.fillStyle = "#edf2f7";
  ctx.font = '30px "Noto Sans SC", sans-serif';
  ctx.fillText(formatTime(getRemainingSurvivalTime()), rightPanel.x + rightPanel.width - 16, rightPanel.y + 54);
  ctx.font = '13px "Noto Sans SC", sans-serif';
  ctx.fillStyle = "#94a3b8";
  ctx.fillText(`目标 ${formatTime(SURVIVAL_GOAL_SECONDS)}`, rightPanel.x + rightPanel.width - 16, rightPanel.y + 74);

  ctx.textAlign = "left";
  ctx.fillStyle = "#2a3346";
  ctx.fillRect(timerBarX, timerBarY, timerBarWidth, 14);
  ctx.fillStyle = "#34d399";
  ctx.fillRect(timerBarX, timerBarY, timerBarWidth * Math.min(1, timeProgress), 14);
  ctx.strokeStyle = "#9ae6b4";
  ctx.lineWidth = 2;
  ctx.strokeRect(timerBarX, timerBarY, timerBarWidth, 14);

  ctx.fillStyle = "#94a3b8";
  ctx.font = '12px "Noto Sans SC", sans-serif';
  ctx.fillText(
    `敌${gameState.enemies.length} 射${shooterCount} 精${eliteCount} B${bossCount} 弹${gameState.enemyProjectiles.length} 补${gameState.supplyDrops.length}`,
    timerBarX,
    timerBarY + 32,
  );
}

function drawBossHealthBar(activeBoss) {
  const hpProgress = clamp(activeBoss.hp / activeBoss.maxHp, 0, 1);
  const isEnraged = hpProgress <= 0.5;
  const panel = {
    x: GAME_WIDTH / 2 - 256,
    y: 104,
    width: 512,
    height: 48,
  };
  const barX = panel.x + 18;
  const barY = panel.y + 22;
  const barWidth = panel.width - 36;
  const barHeight = 12;
  const fillGradient = ctx.createLinearGradient(barX, barY, barX + barWidth, barY);
  fillGradient.addColorStop(0, isEnraged ? "#f97316" : "#e11d48");
  fillGradient.addColorStop(1, isEnraged ? "#fde68a" : "#fda4af");

  drawPanelCard({
    x: panel.x,
    y: panel.y,
    width: panel.width,
    height: panel.height,
    radius: 16,
    fill: isEnraged ? "rgba(54, 30, 20, 0.94)" : "rgba(52, 18, 28, 0.94)",
    stroke: isEnraged ? "rgba(253, 186, 116, 0.4)" : "rgba(251, 113, 133, 0.36)",
    lineWidth: 2,
    accent: isEnraged ? "rgba(249, 115, 22, 0.22)" : "rgba(225, 29, 72, 0.2)",
  });

  ctx.textAlign = "left";
  ctx.fillStyle = isEnraged ? "#fff7ed" : "#fff1f2";
  ctx.font = '13px "Noto Sans SC", sans-serif';
  ctx.fillText(isEnraged ? "阶段 Boss · 二阶段" : "阶段 Boss", panel.x + 18, panel.y + 16);

  ctx.textAlign = "right";
  ctx.fillStyle = isEnraged ? "#fed7aa" : "#fecdd3";
  ctx.fillText(`${activeBoss.hp}/${activeBoss.maxHp}`, panel.x + panel.width - 18, panel.y + 16);

  ctx.fillStyle = "rgba(15, 23, 34, 0.88)";
  ctx.fillRect(barX, barY, barWidth, barHeight);
  ctx.fillStyle = fillGradient;
  ctx.fillRect(barX, barY, barWidth * hpProgress, barHeight);
  ctx.strokeStyle = isEnraged ? "#fdba74" : "#fb7185";
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barWidth, barHeight);

  return panel.y + panel.height;
}

function drawUpgradeSelection() {
  if (!gameState.isChoosingUpgrade) {
    return;
  }

  const cardRects = getUpgradeCardRects();
  const isChestReward = gameState.currentUpgradeMode === "chest";
  const overlayProgress = easeOutCubic(
    clamp(gameState.upgradeRevealTime / UPGRADE_OVERLAY_REVEAL_TIME, 0, 1),
  );
  const titleProgress = easeOutCubic(
    clamp((gameState.upgradeRevealTime - 0.03) / 0.22, 0, 1),
  );

  ctx.fillStyle = isChestReward
    ? `rgba(18, 13, 8, ${0.84 * overlayProgress})`
    : `rgba(8, 10, 16, ${0.78 * overlayProgress})`;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  if (isChestReward) {
    const chestGlow = ctx.createRadialGradient(
      GAME_WIDTH / 2,
      118,
      30,
      GAME_WIDTH / 2,
      118,
      240,
    );
    chestGlow.addColorStop(0, `rgba(245, 158, 11, ${0.28 * overlayProgress})`);
    chestGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = chestGlow;
    ctx.fillRect(0, 0, GAME_WIDTH, 300);
  }

  ctx.save();
  ctx.globalAlpha = titleProgress;
  ctx.textAlign = "center";
  ctx.fillStyle = isChestReward ? "#fff3c4" : "#fff7ed";
  ctx.font = '38px "Noto Sans SC", sans-serif';
  ctx.fillText(
    isChestReward ? "宝箱奖励" : "升级三选一",
    GAME_WIDTH / 2,
    lerp(122, 106, titleProgress),
  );

  drawWrappedText({
    text: isChestReward
      ? "你打开了宝箱，免费获得一次强化"
      : "点击卡片，或按 1 / 2 / 3 选择强化",
    x: GAME_WIDTH / 2,
    y: lerp(156, 138, titleProgress),
    maxWidth: 360,
    lineHeight: 24,
    font: '18px "Noto Sans SC", sans-serif',
    color: isChestReward ? "#fcd34d" : "#fed7aa",
  });
  ctx.restore();

  gameState.currentUpgradeOptions.forEach((option, index) => {
    const rect = cardRects[index];
    if (!rect) {
      return;
    }
    const interaction = getUiInteraction(`upgrade:${index}`);
    const cardProgress = easeOutBack(
      clamp(
        (gameState.upgradeRevealTime - UPGRADE_CARD_STAGGER * index) / UPGRADE_CARD_REVEAL_TIME,
        0,
        1,
      ),
    );
    const revealScale = lerp(0.86, 1, cardProgress);
    const revealOffsetY = lerp(34, 0, easeOutCubic(clamp(cardProgress, 0, 1)));
    const drawRect = {
      ...rect,
      y: rect.y + revealOffsetY + (interaction.hovered ? -4 : 0) + (interaction.pressed ? 3 : 0),
    };

    ctx.save();
    ctx.globalAlpha = clamp(cardProgress, 0, 1);
    ctx.translate(drawRect.x + drawRect.width / 2, drawRect.y + drawRect.height / 2);
    ctx.scale(revealScale, revealScale);
    ctx.textAlign = "center";

    if (isChestReward) {
      ctx.fillStyle = `rgba(245, 158, 11, ${0.08 + overlayProgress * 0.08})`;
      ctx.beginPath();
      ctx.arc(0, 0, drawRect.width * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    drawPanelCard({
      x: -drawRect.width / 2,
      y: -drawRect.height / 2,
      width: drawRect.width,
      height: drawRect.height,
      radius: 16,
      fill: interaction.hovered
        ? (isChestReward ? "rgba(58, 44, 21, 0.98)" : "rgba(37, 47, 63, 0.98)")
        : (isChestReward ? "rgba(44, 34, 18, 0.96)" : "#1f2937"),
      stroke: interaction.hovered || interaction.flashed > 0
        ? "#fbbf24"
        : (isChestReward ? "#fcd34d" : "#f59e0b"),
      lineWidth: 3,
      shadowColor: interaction.hovered || interaction.flashed > 0
        ? "rgba(245, 158, 11, 0.24)"
        : (isChestReward ? "rgba(245, 158, 11, 0.12)" : null),
      shadowBlur: interaction.hovered || interaction.flashed > 0
        ? 22 + interaction.flashed * 10
        : (isChestReward ? 14 : 0),
      shadowOffsetY: interaction.hovered ? 8 : 0,
    });

    ctx.fillStyle = isChestReward ? "#fde68a" : "#fbbf24";
    ctx.font = '16px "Noto Sans SC", sans-serif';
    ctx.fillText(`${index + 1}`, 0, -drawRect.height / 2 + 28);

    const titleLineHeight = 30;
    const titleY = -drawRect.height / 2 + 64;
    const titleLines = getWrappedLines(
      option.title,
      drawRect.width - 36,
      '26px "Noto Sans SC", sans-serif',
    ).slice(0, 2);

    ctx.fillStyle = interaction.hovered ? "#ffffff" : "#fff7ed";
    ctx.font = '26px "Noto Sans SC", sans-serif';
    titleLines.forEach((line, lineIndex) => {
      ctx.fillText(line, 0, titleY + lineIndex * titleLineHeight);
    });

    const descriptionY = titleY + titleLines.length * titleLineHeight + 18;
    const descriptionLines = getWrappedLines(
      option.description,
      drawRect.width - 42,
      '16px "Noto Sans SC", sans-serif',
    ).slice(0, 3);

    ctx.fillStyle = interaction.hovered ? "#e2e8f0" : "#cbd5e1";
    ctx.font = '16px "Noto Sans SC", sans-serif';
    descriptionLines.forEach((line, lineIndex) => {
      ctx.fillText(line, 0, descriptionY + lineIndex * 23);
    });

    ctx.fillStyle = interaction.hovered ? "#cbd5e1" : "#94a3b8";
    ctx.font = '14px "Noto Sans SC", sans-serif';
    ctx.fillText(
      "选择后立即生效",
      0,
      Math.min(drawRect.height / 2 - 22, descriptionY + descriptionLines.length * 23 + 24),
    );
    ctx.restore();
  });
}

function drawCenterButton(rect, label, hint, theme = {}, interaction = {}) {
  const {
    fill = "rgba(245, 158, 11, 0.16)",
    stroke = "#f59e0b",
    text = "#fff7ed",
    hintColor = "#fed7aa",
  } = theme;
  const { hovered = false, pressed = false, flashed = 0 } = interaction;
  const lift = hovered ? -2 : 0;
  const pressOffset = pressed ? 2 : 0;
  const drawRect = {
    ...rect,
    y: rect.y + lift + pressOffset,
  };
  const strokeColor = hovered || flashed > 0 ? "#fbbf24" : stroke;

  drawPanelCard({
    x: drawRect.x,
    y: drawRect.y,
    width: drawRect.width,
    height: drawRect.height,
    radius: 14,
    fill,
    stroke: strokeColor,
    lineWidth: 2,
    shadowColor: hovered || flashed > 0 ? "rgba(245, 158, 11, 0.26)" : null,
    shadowBlur: hovered || flashed > 0 ? 18 + flashed * 8 : 0,
    shadowOffsetY: hovered ? 6 : 0,
  });

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = hovered ? "#ffffff" : text;
  ctx.font = '25px "Noto Sans SC", sans-serif';
  ctx.fillText(label, drawRect.x + drawRect.width / 2, drawRect.y + drawRect.height / 2 - 8);

  ctx.fillStyle = hovered ? "#fde68a" : hintColor;
  ctx.font = '13px "Noto Sans SC", sans-serif';
  ctx.fillText(hint, drawRect.x + drawRect.width / 2, drawRect.y + drawRect.height / 2 + 15);
  ctx.restore();
}

function drawSmallControlButton(rect, label, interaction = {}) {
  const { hovered = false, pressed = false, flashed = 0 } = interaction;
  const drawRect = {
    ...rect,
    y: rect.y + (hovered ? -1 : 0) + (pressed ? 2 : 0),
  };

  drawPanelCard({
    x: drawRect.x,
    y: drawRect.y,
    width: drawRect.width,
    height: drawRect.height,
    radius: 10,
    fill: hovered ? "rgba(142, 202, 230, 0.2)" : "rgba(142, 202, 230, 0.12)",
    stroke: hovered || flashed > 0 ? "#c8efff" : "#8ecae6",
    lineWidth: 2,
    shadowColor: hovered || flashed > 0 ? "rgba(125, 211, 252, 0.24)" : null,
    shadowBlur: hovered || flashed > 0 ? 14 + flashed * 8 : 0,
    shadowOffsetY: hovered ? 4 : 0,
  });

  ctx.fillStyle = hovered ? "#ffffff" : "#eff6ff";
  ctx.font = '24px "Noto Sans SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(label, drawRect.x + drawRect.width / 2, drawRect.y + 28);
}

function drawSettingPanel({ rect, label, value, leftButton, rightButton, active = false }) {
  drawPanelCard({
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    radius: 14,
    fill: active ? "rgba(15, 23, 34, 0.6)" : "rgba(15, 23, 34, 0.48)",
    stroke: active ? "rgba(142, 202, 230, 0.3)" : "rgba(148, 163, 184, 0.18)",
    lineWidth: 1.5,
    shadowColor: active ? "rgba(125, 211, 252, 0.14)" : null,
    shadowBlur: active ? 12 : 0,
    shadowOffsetY: active ? 4 : 0,
  });

  ctx.textAlign = "center";
  ctx.fillStyle = active ? "#cfe9f6" : "#94a3b8";
  ctx.font = '15px "Noto Sans SC", sans-serif';
  ctx.fillText(label, rect.x + rect.width / 2, rect.y + 24);

  drawSmallControlButton(leftButton, leftButton.label ?? "‹", getUiInteraction(leftButton.id));
  drawSmallControlButton(rightButton, rightButton.label ?? "›", getUiInteraction(rightButton.id));

  ctx.fillStyle = active ? "#ffffff" : "#fff7ed";
  ctx.font = '22px "Noto Sans SC", sans-serif';
  ctx.fillText(value, rect.x + rect.width / 2, rect.y + 55);
}

function drawSettingsControls({ difficultyRect, volumeRect, difficultyArrows, volumeButtons }) {
  const difficulty = getDifficultyConfig();
  const difficultyLeft = { ...difficultyArrows.left, label: "‹", id: difficultyArrows.left.id };
  const difficultyRight = { ...difficultyArrows.right, label: "›", id: difficultyArrows.right.id };
  const volumeMinus = { ...volumeButtons.minus, label: "−", id: volumeButtons.minus.id };
  const volumePlus = { ...volumeButtons.plus, label: "+", id: volumeButtons.plus.id };

  drawSettingPanel({
    rect: difficultyRect,
    label: "难度",
    value: difficulty.label,
    leftButton: difficultyLeft,
    rightButton: difficultyRight,
    active: uiState.hoveredId === difficultyLeft.id || uiState.hoveredId === difficultyRight.id,
  });

  drawSettingPanel({
    rect: volumeRect,
    label: "音量",
    value: `${Math.round((settings.masterVolume / 0.35) * 100)}%`,
    leftButton: volumeMinus,
    rightButton: volumePlus,
    active: uiState.hoveredId === volumeMinus.id || uiState.hoveredId === volumePlus.id,
  });
}

function drawMainMenu() {
  const card = getMainMenuCardRect();
  const button = getMainMenuButtonRect();
  const difficultyArrows = getDifficultyArrowRects();
  const volumeButtons = getVolumeRects();
  const settingRects = getMainMenuSettingsRects();
  const overlayProgress = getRevealProgress(gameState.menuRevealTime, 0, MENU_REVEAL_TIME);
  const cardProgress = getRevealProgress(gameState.menuRevealTime, 0.02, 0.28, easeOutBack);
  const headingProgress = getRevealProgress(gameState.menuRevealTime, 0.05, 0.22);
  const controlsProgress = getRevealProgress(gameState.menuRevealTime, 0.12, 0.22);
  const buttonProgress = getRevealProgress(gameState.menuRevealTime, 0.18, 0.2);
  const cardCenterX = card.x + card.width / 2;
  const cardCenterY = card.y + card.height / 2;

  ctx.fillStyle = `rgba(8, 10, 16, ${0.82 * overlayProgress})`;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.save();
  ctx.globalAlpha = cardProgress;
  ctx.translate(cardCenterX, cardCenterY + lerp(26, 0, overlayProgress));
  ctx.scale(lerp(0.96, 1, cardProgress), lerp(0.96, 1, cardProgress));
  ctx.translate(-cardCenterX, -cardCenterY);

  drawPanelCard({
    x: card.x,
    y: card.y,
    width: card.width,
    height: card.height,
    radius: 18,
    fill: "rgba(24, 32, 46, 0.96)",
    stroke: "#f59e0b",
    lineWidth: 3,
    accent: "rgba(245, 158, 11, 0.16)",
  });

  ctx.save();
  ctx.globalAlpha = headingProgress;
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff7ed";
  ctx.font = '52px "Noto Sans SC", sans-serif';
  ctx.fillText("简化版幸存者", GAME_WIDTH / 2, lerp(card.y + 98, card.y + 82, headingProgress));

  ctx.fillStyle = "#fde68a";
  ctx.font = '18px "Noto Sans SC", sans-serif';
  ctx.fillText("Vibe Coding Demo", GAME_WIDTH / 2, lerp(card.y + 126, card.y + 114, headingProgress));

  drawWrappedText({
    text: "活满 5 分钟，击败精英，打开宝箱，构筑你的武器流派。",
    x: GAME_WIDTH / 2,
    y: lerp(card.y + 166, card.y + 154, headingProgress),
    maxWidth: 420,
    lineHeight: 28,
    font: '18px "Noto Sans SC", sans-serif',
    color: "#cbd5e1",
  });
  drawWrappedText({
    text: "WASD / 方向键移动，鼠标瞄准，Esc 暂停",
    x: GAME_WIDTH / 2,
    y: lerp(card.y + 194, card.y + 184, headingProgress),
    maxWidth: 420,
    lineHeight: 26,
    font: '17px "Noto Sans SC", sans-serif',
    color: "#94a3b8",
  });
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = controlsProgress;
  ctx.translate(0, lerp(18, 0, controlsProgress));
  drawSettingsControls({
    difficultyRect: settingRects.difficulty,
    volumeRect: settingRects.volume,
    difficultyArrows,
    volumeButtons,
  });
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = buttonProgress;
  ctx.translate(0, lerp(18, 0, buttonProgress));
  drawCenterButton(button, "开始游戏", "点击按钮或按 Enter", {}, getUiInteraction("menu:start"));
  ctx.restore();
  ctx.restore();
}

function drawPauseMenu() {
  const card = getPauseCardRect();
  const button = getPauseButtonRect();
  const difficultyArrows = getPauseDifficultyArrowRects();
  const volumeButtons = getPauseVolumeRects();
  const settingRects = getPauseSettingsRects();
  const overlayProgress = getRevealProgress(gameState.pauseRevealTime, 0, PAUSE_REVEAL_TIME);
  const cardProgress = getRevealProgress(gameState.pauseRevealTime, 0.02, 0.22, easeOutBack);
  const contentProgress = getRevealProgress(gameState.pauseRevealTime, 0.08, 0.18);
  const buttonProgress = getRevealProgress(gameState.pauseRevealTime, 0.14, 0.16);
  const cardCenterX = card.x + card.width / 2;
  const cardCenterY = card.y + card.height / 2;

  ctx.fillStyle = `rgba(8, 10, 16, ${0.72 * overlayProgress})`;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.save();
  ctx.globalAlpha = cardProgress;
  ctx.translate(cardCenterX, cardCenterY + lerp(18, 0, overlayProgress));
  ctx.scale(lerp(0.97, 1, cardProgress), lerp(0.97, 1, cardProgress));
  ctx.translate(-cardCenterX, -cardCenterY);

  drawPanelCard({
    x: card.x,
    y: card.y,
    width: card.width,
    height: card.height,
    radius: 18,
    fill: "rgba(25, 34, 48, 0.96)",
    stroke: "#8ecae6",
    lineWidth: 3,
    accent: "rgba(142, 202, 230, 0.14)",
  });

  ctx.save();
  ctx.globalAlpha = contentProgress;
  ctx.textAlign = "center";
  ctx.fillStyle = "#eff6ff";
  ctx.font = '42px "Noto Sans SC", sans-serif';
  ctx.fillText("已暂停", GAME_WIDTH / 2, lerp(card.y + 74, card.y + 62, contentProgress));

  drawWrappedText({
    text: "按 Esc、Enter 或点击按钮继续。当前进度会保留。",
    x: GAME_WIDTH / 2,
    y: lerp(card.y + 112, card.y + 100, contentProgress),
    maxWidth: 360,
    lineHeight: 24,
    font: '18px "Noto Sans SC", sans-serif',
    color: "#cbd5e1",
    maxLines: 2,
  });
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = contentProgress;
  ctx.translate(0, lerp(14, 0, contentProgress));
  drawSettingsControls({
    difficultyRect: settingRects.difficulty,
    volumeRect: settingRects.volume,
    difficultyArrows,
    volumeButtons,
  });
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = buttonProgress;
  ctx.translate(0, lerp(14, 0, buttonProgress));
  drawCenterButton(button, "继续游戏", "Esc / Enter", {}, getUiInteraction("pause:resume"));
  ctx.restore();
  ctx.restore();
}

function drawOverlay() {
  if (isMainMenu()) {
    drawMainMenu();
    return;
  }

  if (isPaused()) {
    drawPauseMenu();
    return;
  }

  if (gameState.isChoosingUpgrade) {
    drawUpgradeSelection();
    return;
  }

  if (!isRunEnded()) {
    drawPlayerStats();
    const activeBoss = getActiveBoss();
    const chargingSpecial = gameState.enemies.find(
      (enemy) =>
        (enemy.archetypeId === "elite" || enemy.archetypeId === "boss") &&
        enemy.eliteState === "charge",
    );
    const activeEliteMark = gameState.eliteMarks.find((mark) => !mark.exploded);
    let warningY = activeBoss ? drawBossHealthBar(activeBoss) + 18 : 132;

    if (gameState.bossAlertTime > 0) {
      drawBadge({
        text:
          gameState.bossAlertType === "defeat" && !activeBoss
            ? "阶段 Boss 已击破"
            : "阶段 Boss 来袭",
        centerX: GAME_WIDTH / 2,
        y: warningY,
        fill:
          gameState.bossAlertType === "defeat" && !activeBoss
            ? "rgba(21, 83, 45, 0.88)"
            : "rgba(127, 29, 29, 0.9)",
        stroke:
          gameState.bossAlertType === "defeat" && !activeBoss
            ? "rgba(167, 243, 208, 0.4)"
            : "rgba(254, 205, 211, 0.42)",
        color:
          gameState.bossAlertType === "defeat" && !activeBoss ? "#dcfce7" : "#fff1f2",
        font: '15px "Noto Sans SC", sans-serif',
        paddingX: 18,
        height: 30,
      });

      ctx.textAlign = "center";
      ctx.fillStyle =
        gameState.bossAlertType === "defeat" && !activeBoss ? "#a7f3d0" : "#fecdd3";
      ctx.font = '12px "Noto Sans SC", sans-serif';
      ctx.fillText(
        gameState.bossAlertType === "defeat" && !activeBoss
          ? "双宝箱奖励已经掉落，快去收掉。"
          : "固定时间点会出现阶段 Boss，优先处理它更安全。",
        GAME_WIDTH / 2,
        warningY + 44,
      );
      warningY += 66;
    }

    if (gameState.evolutionAlertTime > 0 && gameState.evolutionAlertText) {
      drawBadge({
        text: "武器进化完成",
        centerX: GAME_WIDTH / 2,
        y: warningY,
        fill: "rgba(120, 53, 15, 0.92)",
        stroke: "rgba(253, 230, 138, 0.42)",
        color: "#fff7ed",
        font: '15px "Noto Sans SC", sans-serif',
        paddingX: 18,
        height: 30,
      });

      ctx.textAlign = "center";
      ctx.fillStyle = "#fde68a";
      ctx.font = '12px "Noto Sans SC", sans-serif';
      ctx.fillText(gameState.evolutionAlertText, GAME_WIDTH / 2, warningY + 44);
      warningY += 66;
    }

    if (gameState.eliteAlertTime > 0) {
      drawBadge({
        text: "精英敌人来袭",
        centerX: GAME_WIDTH / 2,
        y: warningY,
        fill: "rgba(88, 28, 135, 0.88)",
        stroke: "rgba(233, 213, 255, 0.48)",
        color: "#f5d0fe",
        font: '15px "Noto Sans SC", sans-serif',
        paddingX: 18,
        height: 30,
      });

      ctx.textAlign = "center";
      ctx.fillStyle = "#d8b4fe";
      ctx.font = '12px "Noto Sans SC", sans-serif';
      ctx.fillText("优先处理精英与宝箱收益。", GAME_WIDTH / 2, warningY + 44);
      warningY += 66;
    }

    if (chargingSpecial) {
      const isBossCharge = chargingSpecial.archetypeId === "boss";
      drawBadge({
        text: isBossCharge ? "Boss 冲刺预警" : "精英冲刺预警",
        centerX: GAME_WIDTH / 2,
        y: warningY,
        fill: isBossCharge ? "rgba(127, 29, 29, 0.9)" : "rgba(120, 53, 15, 0.9)",
        stroke: isBossCharge
          ? "rgba(254, 205, 211, 0.42)"
          : "rgba(254, 215, 170, 0.42)",
        color: "#fff7ed",
        font: '15px "Noto Sans SC", sans-serif',
        paddingX: 18,
        height: 30,
      });

      ctx.textAlign = "center";
      ctx.fillStyle = isBossCharge ? "#fecdd3" : "#fdba74";
      ctx.font = '12px "Noto Sans SC", sans-serif';
      ctx.fillText(
        isBossCharge ? "Boss 正在蓄力，看到预警线后立刻横向躲开。" : "看到预警线后横向移动，别顺着线跑。",
        GAME_WIDTH / 2,
        warningY + 44,
      );
      warningY += 66;
    }

    if (activeEliteMark) {
      const isBossMark = activeEliteMark.ownerType === "boss";
      drawBadge({
        text: isBossMark ? "Boss 范围爆发" : "地面爆发预警",
        centerX: GAME_WIDTH / 2,
        y: warningY,
        fill: isBossMark ? "rgba(127, 29, 29, 0.9)" : "rgba(88, 28, 135, 0.9)",
        stroke: isBossMark
          ? "rgba(254, 205, 211, 0.42)"
          : "rgba(233, 213, 255, 0.42)",
        color: "#fff7ed",
        font: '15px "Noto Sans SC", sans-serif',
        paddingX: 18,
        height: 30,
      });

      ctx.textAlign = "center";
      ctx.fillStyle = isBossMark
        ? activeEliteMark.enraged ? "#fdba74" : "#fecdd3"
        : activeEliteMark.enraged ? "#fdba74" : "#d8b4fe";
      ctx.font = '12px "Noto Sans SC", sans-serif';
      ctx.fillText(
        isBossMark ? "Boss 会在你脚下引爆大范围区域，立刻离开圆心。" : "脚下出现预警圈时立刻移开。",
        GAME_WIDTH / 2,
        warningY + 44,
      );
    }
    return;
  }

  const card = {
    x: GAME_WIDTH / 2 - 240,
    y: GAME_HEIGHT / 2 - 152,
    width: 480,
    height: 356,
  };
  const button = getRestartButtonRect();
  const overlayProgress = getRevealProgress(gameState.resultRevealTime, 0, RESULT_REVEAL_TIME);
  const cardProgress = getRevealProgress(gameState.resultRevealTime, 0.02, 0.28, easeOutBack);
  const titleProgress = getRevealProgress(gameState.resultRevealTime, 0.08, 0.2);
  const buttonProgress = getRevealProgress(gameState.resultRevealTime, 0.24, 0.18);
  const cardCenterX = card.x + card.width / 2;
  const cardCenterY = card.y + card.height / 2;

  ctx.fillStyle = `rgba(8, 10, 16, ${0.78 * overlayProgress})`;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.save();
  ctx.globalAlpha = cardProgress;
  ctx.translate(cardCenterX, cardCenterY + lerp(22, 0, overlayProgress));
  ctx.scale(lerp(0.96, 1, cardProgress), lerp(0.96, 1, cardProgress));
  ctx.translate(-cardCenterX, -cardCenterY);

  drawPanelCard({
    x: card.x,
    y: card.y,
    width: card.width,
    height: card.height,
    radius: 20,
    fill: gameState.hasWon ? "rgba(17, 38, 33, 0.96)" : "rgba(38, 20, 30, 0.96)",
    stroke: gameState.hasWon ? "#34d399" : "#fb7185",
    lineWidth: 3,
    accent: gameState.hasWon ? "rgba(52, 211, 153, 0.22)" : "rgba(251, 113, 133, 0.18)",
  });

  ctx.save();
  ctx.globalAlpha = titleProgress;
  drawBadge({
    text: gameState.hasWon ? "胜利结算" : "失败结算",
    centerX: GAME_WIDTH / 2,
    y: lerp(card.y + 34, card.y + 20, titleProgress),
    fill: gameState.hasWon ? "rgba(20, 83, 45, 0.88)" : "rgba(136, 19, 55, 0.88)",
    stroke: gameState.hasWon ? "rgba(167, 243, 208, 0.38)" : "rgba(251, 207, 232, 0.32)",
    color: gameState.hasWon ? "#dcfce7" : "#fff1f2",
    font: '13px "Noto Sans SC", sans-serif',
    paddingX: 14,
  });

  ctx.fillStyle = gameState.hasWon ? "#dcfce7" : "#fff1f2";
  ctx.font = '42px "Noto Sans SC", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(
    gameState.hasWon ? "生存成功" : "你被包围了",
    GAME_WIDTH / 2,
    lerp(card.y + 96, card.y + 82, titleProgress),
  );

  drawWrappedText({
    text:
    gameState.hasWon ? "你撑过了 5 分钟，成功活到了最后。" : "这次没有撑到 5 分钟，再来一局。",
    x: GAME_WIDTH / 2,
    y: lerp(card.y + 126, card.y + 114, titleProgress),
    maxWidth: 360,
    lineHeight: 24,
    font: '18px "Noto Sans SC", sans-serif',
    color: gameState.hasWon ? "#a7f3d0" : "#fecdd3",
  });
  ctx.restore();

  const statCards = [
    {
      label: "存活时间",
      value: formatTime(gameState.elapsedTime),
      accent: gameState.hasWon ? "rgba(52, 211, 153, 0.18)" : "rgba(251, 113, 133, 0.16)",
    },
    {
      label: "最终波次",
      value: `第 ${getCurrentWave()} 波`,
      accent: "rgba(96, 165, 250, 0.16)",
    },
    {
      label: "击杀数量",
      value: `${gameState.totalKills}`,
      accent: "rgba(245, 158, 11, 0.16)",
    },
    {
      label: "角色等级",
      value: `Lv.${gameState.level}`,
      accent: "rgba(168, 85, 247, 0.16)",
    },
  ];

  statCards.forEach((item, index) => {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const statProgress = getRevealProgress(
      gameState.resultRevealTime,
      0.12 + index * RESULT_CARD_STAGGER,
      0.18,
      easeOutCubic,
    );
    const statX = card.x + 34 + column * 206;
    const statY = card.y + 142 + row * 66;

    ctx.save();
    ctx.globalAlpha = statProgress;
    ctx.translate(0, lerp(18, 0, statProgress));
    drawMiniStatCard({
      x: statX,
      y: statY,
      width: 172,
      height: 54,
      label: item.label,
      value: item.value,
      accent: item.accent,
    });
    ctx.restore();
  });

  ctx.save();
  ctx.globalAlpha = buttonProgress;
  ctx.translate(0, lerp(16, 0, buttonProgress));
  drawCenterButton(
    button,
    "重新开始",
    "点击按钮，或按 R / Enter",
    {
      fill: gameState.hasWon ? "rgba(29, 59, 49, 0.92)" : "rgba(63, 31, 42, 0.92)",
      stroke: gameState.hasWon ? "#6ee7b7" : "#fda4af",
      hintColor: "#cbd5e1",
    },
    getUiInteraction("result:restart"),
  );
  ctx.restore();
  ctx.restore();
}

function drawDamageFlash() {
  if (gameState.damageFlashTime <= 0) {
    return;
  }

  ctx.fillStyle = `rgba(248, 113, 113, ${0.32 * (gameState.damageFlashTime / DAMAGE_FLASH_TIME)})`;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
}

function render() {
  const shakeOffset = getScreenShakeOffset();

  syncUiHoverState();
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  ctx.save();
  ctx.translate(shakeOffset.x, shakeOffset.y);
  drawArena();
  drawEliteMarks();
  drawEnemies();
  drawExperienceGems();
  drawChests();
  drawSupplyDrops();
  drawBullets();
  drawEnemyProjectiles();
  drawOrbitalBlades();
  drawParticles();
  drawPlayer();
  ctx.restore();
  drawOverlay();
  drawDamageFlash();
}

function frame(currentTime) {
  if (gameState.lastFrameTime === 0) {
    gameState.lastFrameTime = currentTime;
  }

  const deltaTime = (currentTime - gameState.lastFrameTime) / 1000;
  gameState.lastFrameTime = currentTime;
  updateUiFeedback(deltaTime);
  updateOverlayTransitions(deltaTime);
  if (isPlaying()) {
    updateParticles(deltaTime);
    updateScreenEffects(deltaTime);
  }

  if (isPlaying() && !isRunEnded() && !gameState.isChoosingUpgrade) {
    gameState.elapsedTime += deltaTime;
    updatePlayer(deltaTime);
    updateAutoAttack(deltaTime);
    updateBullets(deltaTime);
    updateEnemyProjectiles(deltaTime);
    updateEnemySpawning(deltaTime);
    updateEnemies(deltaTime);
    resolveBulletEnemyCollisions();
    resolveOrbitalBladeCollisions();
    updateEliteMarks(deltaTime);
    updateExperienceGems(deltaTime);
    updateChests(deltaTime);
    updateSupplyDrops(deltaTime);
    resolveChestPickup();
    resolveSupplyDropPickup();
    updatePlayerDamage(deltaTime);

    if (gameState.elapsedTime >= SURVIVAL_GOAL_SECONDS && !gameState.isGameOver) {
      gameState.elapsedTime = SURVIVAL_GOAL_SECONDS;
      gameState.hasWon = true;
      gameState.resultRevealTime = 0;
      inputState.clear();
    }
  }

  updateStatus();
  render();

  window.requestAnimationFrame(frame);
}

function boot() {
  setupInput();
  updateStatus();
  render();
  window.requestAnimationFrame(frame);
}

boot();
