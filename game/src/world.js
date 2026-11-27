// The run itself: turkey physics, obstacle spawning, collisions, the
// farmer closing in, corn, and the escape at the forest gate. The renderer
// only reads `state`; nothing here draws.
import { FARMER, GRAVITY, GROUND_Y, JUMP_SPEED, DOUBLE_JUMP_SPEED, RUN, SLIDE_TIME, TURKEY, VIEW } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_NEAR_MISS = 4;
export const EVENT_OVER = 8;
export const EVENT_ESCAPED = 16;

export const KIND_OVEN = 'oven';
export const KIND_KNIFE_DROP = 'knife-drop';
export const KIND_KNIFE_SWING = 'knife-swing';
export const KIND_FENCE = 'fence';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_CORN = 'corn';

const OBSTACLE_WIDTHS = {
  [KIND_OVEN]: 78,
  [KIND_KNIFE_DROP]: 30,
  [KIND_KNIFE_SWING]: 26,
  [KIND_FENCE]: 74,
  [KIND_PUMPKIN]: 58,
};
const OBSTACLE_HEIGHTS = {
  [KIND_OVEN]: 80,
  [KIND_KNIFE_DROP]: 74,
  [KIND_KNIFE_SWING]: 96,
  [KIND_FENCE]: 56,
  [KIND_PUMPKIN]: 46,
};

function makeTurkey() {
  return {
    y: GROUND_Y - TURKEY.standHeight, // top of the turkey box
    vy: 0,
    jumps: 0,
    sliding: false,
    slideTimer: 0,
    invincible: 0,
    runPhase: 0,
  };
}

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0, // metres run
    speed: RUN.startSpeed,
    score: 0,
    corn: 0,
    lives: RUN.lives,
    farmerGap: FARMER.startGap,
    turkey: makeTurkey(),
    obstacles: [],
    corns: [],
    leaves: [],
    over: false,
    escaped: false,
    caughtReason: '',
    spawnIn: 420, // px of travel until the next obstacle group
    scroll: 0,
  };

  // Falling leaves for the autumn air: pure decoration, recycled forever.
  for (let index = 0; index < 26; index += 1) {
    state.leaves.push({
      x: random.range(0, VIEW.width),
      y: random.range(0, VIEW.height),
      size: random.range(4, 9),
      sway: random.range(0, Math.PI * 2),
      fall: random.range(18, 42),
      color: random.pick(['#e8a13a', '#d4692a', '#c98a3d', '#b5762e']),
    });
  }

  function reset() {
    state.time = 0;
    state.distance = 0;
    state.speed = RUN.startSpeed;
    state.score = 0;
    state.corn = 0;
    state.lives = RUN.lives;
    state.farmerGap = FARMER.startGap;
    state.turkey = makeTurkey();
    state.obstacles = [];
    state.corns = [];
    state.over = false;
    state.escaped = false;
    state.caughtReason = '';
    state.spawnIn = 420;
  }

  function turkeyBox() {
    const turkey = state.turkey;
    // The box follows the turkey's real height: a jump lifts it clear of
    // ground obstacles, a slide squashes it under the swinging blade.
    if (turkey.sliding) {
      return { x: TURKEY.x, y: GROUND_Y - TURKEY.slideHeight, width: TURKEY.width, height: TURKEY.slideHeight };
    }
    return { x: TURKEY.x, y: turkey.y, width: TURKEY.width, height: TURKEY.standHeight };
  }

  function obstacleBox(obstacle) {
    if (obstacle.kind === KIND_KNIFE_DROP) {
      return { x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height };
    }
    if (obstacle.kind === KIND_KNIFE_SWING) {
      // The blade hangs at head height and swings: the hit box follows the
      // blade the renderer draws, not the rope's pivot.
      const bladeX = obstacle.x + obstacle.width / 2 + Math.sin(obstacle.swing) * 44;
      return { x: bladeX - obstacle.width / 2, y: GROUND_Y - 128, width: obstacle.width, height: 96 };
    }
    return {
      x: obstacle.x,
      y: GROUND_Y - obstacle.height,
      width: obstacle.width,
      height: obstacle.height,
    };
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function spawnGroup() {
    const roll = random.next();
    const x = VIEW.width + 40;
    if (roll < 0.3) {
      state.obstacles.push({ kind: KIND_OVEN, x, width: OBSTACLE_WIDTHS.oven, height: OBSTACLE_HEIGHTS.oven });
      if (random.next() < 0.6) spawnCornArc(x + 130, 0);
    } else if (roll < 0.5) {
      // A knife drops from the sky onto a marked spot: the shadow warns you.
      state.obstacles.push({
        kind: KIND_KNIFE_DROP,
        x,
        y: -90,
        vy: 0,
        width: OBSTACLE_WIDTHS['knife-drop'],
        height: OBSTACLE_HEIGHTS['knife-drop'],
        stuck: 0,
      });
    } else if (roll < 0.68) {
      state.obstacles.push({ kind: KIND_KNIFE_SWING, x, width: OBSTACLE_WIDTHS['knife-swing'], height: OBSTACLE_HEIGHTS['knife-swing'], swing: random.range(0, Math.PI * 2) });
      spawnCornArc(x + 60, 1);
    } else if (roll < 0.84) {
      state.obstacles.push({ kind: KIND_FENCE, x, width: OBSTACLE_WIDTHS.fence, height: OBSTACLE_HEIGHTS.fence });
      state.obstacles.push({ kind: KIND_PUMPKIN, x: x + 130, width: OBSTACLE_WIDTHS.pumpkin, height: OBSTACLE_HEIGHTS.pumpkin });
      spawnCornArc(x + 60, 0);
    } else {
      state.obstacles.push({ kind: KIND_PUMPKIN, x, width: OBSTACLE_WIDTHS.pumpkin, height: OBSTACLE_HEIGHTS.pumpkin });
      spawnCornArc(x + 40, 0);
    }
    const tightness = Math.min(1, (state.speed - RUN.startSpeed) / (RUN.maxSpeed - RUN.startSpeed));
    state.spawnIn = random.range(RUN.spawnMinGap, RUN.spawnMaxGap) - tightness * 50 + random.range(0, 120);
  }

  // Three corn cobs in a little arc: `high` (1) floats at jump height.
  function spawnCornArc(x, high) {
    const baseY = high ? GROUND_Y - 150 : GROUND_Y - 46;
    for (let index = 0; index < 3; index += 1) {
      state.corns.push({
        kind: KIND_CORN,
        x: x + index * 42,
        y: baseY - Math.sin((index / 2) * Math.PI) * 26,
        width: 30,
        height: 34,
        taken: false,
        bob: random.range(0, Math.PI * 2),
      });
    }
  }

  // One fixed step. `jump` is an edge trigger this frame, `slideHeld` a level.
  // `attract` scrolls the farm with no danger (title screen backdrop).
  function step(dt, jump, slideHeld, attract = false) {
    if (state.over || state.escaped) return EVENT_NONE;
    let events = EVENT_NONE;
    state.time += dt;
    state.scroll += state.speed * dt;
    const turkey = state.turkey;

    // Leaves drift down and sideways forever.
    for (const leaf of state.leaves) {
      leaf.y += leaf.fall * dt;
      leaf.sway += dt * 2;
      leaf.x += Math.sin(leaf.sway) * 22 * dt;
      if (leaf.y > VIEW.height + 10) {
        leaf.y = -10;
        leaf.x = random.range(0, VIEW.width);
      }
    }

    if (attract) {
      turkey.runPhase += dt * 11;
      return EVENT_NONE;
    }

    // Speed and distance.
    state.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.time * RUN.speedRamp);
    state.distance += (state.speed * dt) / 28; // ~28 px per metre
    state.score = Math.floor(state.distance) + state.corn * RUN.cornScore;

    // The farmer never stops: standing still is not an option.
    state.farmerGap = Math.max(0, state.farmerGap - 1.6 * dt);

    // Turkey vertical motion and sliding.
    if (jump) {
      if (turkey.jumps === 0) {
        turkey.vy = -JUMP_SPEED;
        turkey.jumps = 1;
        turkey.sliding = false;
      } else if (turkey.jumps === 1) {
        turkey.vy = -DOUBLE_JUMP_SPEED;
        turkey.jumps = 2;
      }
    }
    // Sliding: the timer runs down first, then a held slide restarts in the
    // same step — a held slide must never leave a one-frame standing gap
    // for a blade to catch.
    if (turkey.sliding) {
      turkey.slideTimer -= dt;
      if (turkey.slideTimer <= 0 || turkey.jumps > 0) turkey.sliding = false;
    }
    if (slideHeld && turkey.jumps === 0 && !turkey.sliding) {
      turkey.sliding = true;
      turkey.slideTimer = SLIDE_TIME;
    }
    turkey.vy += GRAVITY * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - TURKEY.standHeight) {
      turkey.y = GROUND_Y - TURKEY.standHeight;
      turkey.vy = 0;
      turkey.jumps = 0;
    }
    turkey.runPhase += dt * (6 + state.speed / 60);
    if (turkey.invincible > 0) turkey.invincible -= dt;

    // Spawning.
    state.spawnIn -= state.speed * dt;
    if (state.spawnIn <= 0) spawnGroup();

    const box = turkeyBox();

    // Obstacles move, fall, swing, and collide.
    for (const obstacle of state.obstacles) {
      obstacle.x -= state.speed * dt;
      if (obstacle.kind === KIND_KNIFE_DROP) {
        if (obstacle.stuck > 0) {
          obstacle.stuck -= dt;
          if (obstacle.stuck <= 0) obstacle.done = true;
        } else {
          obstacle.vy += 2400 * dt;
          obstacle.y += obstacle.vy * dt;
          if (obstacle.y >= GROUND_Y - obstacle.height) {
            obstacle.y = GROUND_Y - obstacle.height;
            obstacle.stuck = 0.9;
          }
        }
      }
      if (obstacle.kind === KIND_KNIFE_SWING) obstacle.swing += dt * 2.4;
      // Near miss: an obstacle slips past just above the turkey's head.
      if (!obstacle.counted && obstacle.x + obstacle.width < TURKEY.x) {
        obstacle.counted = true;
        if (turkey.jumps > 0 && box.y + box.height < GROUND_Y - 70) {
          state.score += RUN.nearMissScore;
          events |= EVENT_NEAR_MISS;
        }
      }
      if (obstacle.hit || turkey.invincible > 0) continue;
      if (boxesOverlap(box, obstacleBox(obstacle))) {
        obstacle.hit = true;
        state.lives -= 1;
        state.farmerGap = Math.max(0, state.farmerGap - FARMER.hitCloses);
        turkey.invincible = RUN.invincibleTime;
        events |= EVENT_HIT;
        if (state.lives <= 0 || state.farmerGap <= 0) {
          state.over = true;
          state.caughtReason = state.farmerGap <= 0 ? 'farmer' : 'lives';
          events |= EVENT_OVER;
        }
      }
    }
    state.obstacles = state.obstacles.filter((obstacle) => obstacle.x + obstacle.width > -80 && !obstacle.done);

    // Corn: eat it, push the farmer back, feel good.
    for (const corn of state.corns) {
      corn.x -= state.speed * dt;
      corn.bob += dt * 5;
      if (!corn.taken && boxesOverlap(box, { x: corn.x, y: corn.y, width: corn.width, height: corn.height })) {
        corn.taken = true;
        state.corn += 1;
        state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.cornPushes);
        events |= EVENT_CORN;
      }
    }
    state.corns = state.corns.filter((corn) => !corn.taken && corn.x + corn.width > -40);

    // The farmer catches up: caught.
    if (state.farmerGap <= 0 && !state.over) {
      state.over = true;
      state.caughtReason = 'farmer';
      events |= EVENT_OVER;
    }

    // The forest gate: escaped!
    if (state.distance >= RUN.escapeDistance) {
      state.escaped = true;
      events |= EVENT_ESCAPED;
    }
    return events;
  }

  return { state, reset, step, turkeyBox };
}
