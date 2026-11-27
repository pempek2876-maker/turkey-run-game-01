// Screenshot scenes behind ?shot=title|play|chase|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered
// by a simple autopilot (jump the ground obstacles, slide under the swinging
// knife, step aside from a falling one), so every frame is what a short game
// really looks like and the same seed always gives the same frame.
import { GROUND_Y, STEP } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER, KIND_FENCE, KIND_KNIFE_DROP, KIND_KNIFE_SWING, KIND_OVEN, KIND_PUMPKIN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const SAMPLE = STEP;
const TITLE_SECONDS = 5;
const PLAY_SECONDS = 12;
const CHASE_SECONDS = 9;
const END_LIMIT_SECONDS = 25;

/** The nearest obstacle still ahead of the turkey, or null. A swinging blade
 *  is kept in view until even its leftmost swing has passed the turkey. */
function nearestAhead(state) {
  let nearest = null;
  for (const obstacle of state.obstacles) {
    const reach = frontX(obstacle) + obstacle.width + (obstacle.kind === KIND_KNIFE_SWING ? 44 : 0);
    if (reach < 140) continue;
    if (nearest === null || frontX(obstacle) < frontX(nearest)) nearest = obstacle;
  }
  return nearest;
}

/**
 * The obstacle's leading (left) edge as the turkey meets it. A swinging
 * blade's box follows the blade, not the rope's pivot, so the gap is
 * measured to the swung blade.
 */
function frontX(obstacle) {
  if (obstacle.kind === KIND_KNIFE_SWING) return obstacle.x + Math.sin(obstacle.swing) * 44;
  return obstacle.x;
}

/**
 * The collision the turkey's fall is heading for: the first moment the fall
 * (no second jump) crosses this obstacle's top while their x-ranges overlap,
 * and when the turkey would land. A turkey that lands before the obstacle
 * arrives can jump it from the ground — only a collision while still
 * airborne needs the second jump, and only once it is close, or the fresh
 * arc ends on the next obstacle behind this one.
 */
function collisionWindow(state, obstacle) {
  const turkey = state.turkey;
  if (turkey.jumps !== 1) return null;
  const sizes = {
    [KIND_OVEN]: { width: 78, top: GROUND_Y - 80 },
    [KIND_FENCE]: { width: 74, top: GROUND_Y - 56 },
    [KIND_PUMPKIN]: { width: 58, top: GROUND_Y - 46 },
    [KIND_KNIFE_DROP]: { width: 30, top: GROUND_Y - 74 },
  };
  const size = sizes[obstacle.kind];
  if (!size) return null;
  const speed = state.speed;
  const tStart = Math.max(0, (frontX(obstacle) - 214) / speed);
  const tEnd = (frontX(obstacle) + size.width - 150) / speed;
  if (tEnd <= 0) return null;
  // When the fall reaches the ground.
  let tLand = 0;
  for (let t = 0; t <= 2; t += 1 / 60) {
    if (turkey.y + 58 + turkey.vy * t + 1200 * t * t >= GROUND_Y) {
      tLand = t;
      break;
    }
    tLand = t;
  }
  let tHit = null;
  for (let t = tStart; t <= tEnd; t += 1 / 60) {
    const bottom = Math.min(GROUND_Y, turkey.y + 58 + turkey.vy * t + 1200 * t * t);
    if (bottom > size.top) {
      tHit = t;
      break;
    }
  }
  return { collides: tHit !== null, tHit, tLand };
}

/**
 * One autopilot decision per step: jump the ground hazards and the falling
 * knives, slide under the swinging blade, and hop for high corn when the
 * way is clear. The jump is timed late (gap ~130 px): the turkey must still
 * be high while the whole obstacle slides under it, and an early jump lands
 * on it. The second jump fires only when the fall is projected to hit.
 * `sloppy` looks only a short way ahead, so it gets caught.
 */
export function autopilot(state, sloppy) {
  const turkey = state.turkey;
  const onGround = turkey.jumps === 0;
  const lookAhead = sloppy ? 90 : 130;
  const obstacle = nearestAhead(state);
  if (obstacle) {
    const gap = frontX(obstacle) - 150;
    if (onGround && gap < lookAhead && gap > -20) {
      if (obstacle.kind === KIND_KNIFE_SWING) return { jump: false, slide: true };
      if (obstacle.kind === KIND_KNIFE_DROP) {
        // Step aside only by jumping over the stuck blade once it lands.
        if (obstacle.stuck > 0 && gap < 130) return { jump: true, slide: false };
        return { jump: false, slide: false };
      }
      return { jump: true, slide: false };
    }
    // Second jump: only when the fall would hit this obstacle while still
    // airborne, and only once the hit is close — fired any earlier, the
    // fresh arc ends on the next obstacle behind this one.
    const predicted = collisionWindow(state, obstacle);
    if (predicted && predicted.collides && predicted.tHit < predicted.tLand && predicted.tHit < 0.3) {
      return { jump: true, slide: false };
    }
  }
  if (onGround) {
    // Never hop for corn into a swinging blade: stay down and slide instead.
    const nearest = nearestAhead(state);
    if (nearest && nearest.kind === KIND_KNIFE_SWING && frontX(nearest) - 150 < 220) {
      return { jump: false, slide: true };
    }
    // A blade anywhere near the corn's arc is not worth the jump: wait.
    if (nearest && nearest.kind === KIND_KNIFE_SWING && frontX(nearest) - 150 < 420) {
      return { jump: false, slide: false };
    }
    // And never hop for corn with a hazard right behind it: the jump would
    // be spent before the hazard arrives.
    if (nearest && frontX(nearest) - 150 < 300) return { jump: false, slide: false };
    for (const corn of state.corns) {
      if (corn.x > 150 && corn.x < 320 && corn.y < GROUND_Y - 100) return { jump: true, slide: false };
    }
  }
  return { jump: false, slide: false };
}

function runFor(world, seconds, sloppy) {
  const steps = Math.floor(seconds / SAMPLE);
  for (let index = 0; index < steps; index += 1) {
    const decision = autopilot(world.state, sloppy);
    const events = world.step(SAMPLE, decision.jump, decision.slide, false);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) return events;
  }
  return 0;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Any unknown name stages the title.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    const events = runFor(world, PLAY_SECONDS, false);
    if (events & EVENT_OVER) return { screen: SCREEN_OVER, best: 0 };
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'chase') {
    const staged = runFor(world, CHASE_SECONDS, false);
    if (staged & EVENT_OVER) return { screen: SCREEN_OVER, best: 0 };
    // The farmer closes right in and a swinging knife waits ahead.
    world.state.farmerGap = 22;
    world.state.obstacles.push({
      kind: KIND_KNIFE_SWING,
      x: 560,
      width: 26,
      height: 96,
      swing: 0.4,
    });
    runFor(world, 0.4, false);
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // Fast-forward to the forest gate, then let the real rules finish it:
    // the escape fires in world.step once the distance is reached.
    world.state.distance = 1992;
    world.state.speed = 420;
    const events = runFor(world, END_LIMIT_SECONDS, false);
    if (!(events & EVENT_ESCAPED)) {
      // The autopilot stumbled on the way in: walk the last metres by hand.
      world.state.lives = 3;
      world.state.farmerGap = 120;
      world.state.obstacles = [];
      runFor(world, END_LIMIT_SECONDS, false);
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  for (let index = 0; index < TITLE_SECONDS / STEP; index += 1) {
    world.step(STEP, false, false, true);
  }
  return { screen: SCREEN_TITLE, best: 0 };
}
