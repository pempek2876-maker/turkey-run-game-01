// Tuning and palette for Turkey Run: one place holds every number the world
// and the renderer share, so a balance change never needs a hunt.
export const VIEW = { width: 960, height: 540 };

export const GROUND_Y = 452; // y of the dirt the turkey runs on
export const GRAVITY = 2400; // px/s^2 pulling the turkey down
export const JUMP_SPEED = 1150; // px/s of the first jump
export const DOUBLE_JUMP_SPEED = 950; // px/s of the second jump in the air
export const SLIDE_TIME = 0.55; // seconds a slide lasts

export const TURKEY = {
  x: 150, // fixed screen x: the world scrolls past the turkey
  width: 64,
  height: 58,
  standHeight: 58,
  slideHeight: 32,
};

export const FARMER = {
  width: 66,
  height: 92,
  startGap: 150, // px behind the turkey when a run starts
  maxGap: 170,
  hitCloses: 58, // px the farmer gains on every hit
  cornPushes: 14, // px the farmer loses per corn eaten
};

export const RUN = {
  startSpeed: 260, // world scroll px/s
  maxSpeed: 500,
  speedRamp: 8, // px/s gained per second of running
  escapeDistance: 2000, // metres to the forest gate: escape!
  lives: 3,
  invincibleTime: 1.5, // seconds of flashing safety after a hit
  cornScore: 25,
  nearMissScore: 10,
  spawnMinGap: 300, // px between obstacle groups, shrinks as speed rises
  spawnMaxGap: 520,
};

export const STEP = 1 / 60; // fixed world step
export const BEST_KEY = 'turkey-run-best-distance';

// Autumn farm palette. Warm sky, brown earth, a red barn in the distance.
export const COLORS = {
  skyTop: '#f7b733',
  skyMid: '#fcb56b',
  skyLow: '#f78d4e',
  sun: '#fff3b0',
  cloud: '#fff6e8',
  hillFar: '#c98a3d',
  hillNear: '#a86f2c',
  ground: '#8a5a2b',
  groundTop: '#b07a3e',
  fence: '#7a4a21',
  barn: '#a83226',
  barnRoof: '#6e1f16',
  tree: '#5d7a2e',
  treeTrunk: '#6b4423',
  hay: '#e8c15a',
  turkeyBody: '#7a4a21',
  turkeyDark: '#5d3717',
  turkeyHead: '#c98a5a',
  turkeyWattle: '#d43d2a',
  turkeyBeak: '#f59e0b',
  turkeyTail: '#8a5a2b',
  turkeyTailTip: '#e8c15a',
  farmerHat: '#8a6d2f',
  farmerShirt: '#3f6fb5',
  farmerOveralls: '#2e4a6b',
  farmerSkin: '#e8b98a',
  oven: '#2b2b30',
  ovenDoor: '#4a4a52',
  ovenFire: '#ff7b24',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2c14',
  corn: '#ffd93b',
  cornHusk: '#4d8a2f',
  hudBg: 'rgba(43, 24, 8, 0.72)',
  hudText: '#fff6e8',
  danger: '#ff5340',
  safe: '#7ddc5a',
};
