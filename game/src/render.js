// Every pixel of Turkey Run: the autumn farm, the turkey, the chasing
// farmer, the oven and knives, the HUD and the title/end screens. All art is
// drawn from shapes, so the game needs no image files at all.
import { COLORS, FARMER, GROUND_Y, RUN, TURKEY, VIEW } from './config.js';
import { KIND_CORN, KIND_FENCE, KIND_KNIFE_DROP, KIND_KNIFE_SWING, KIND_OVEN, KIND_PUMPKIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawBackground(state) {
    // Autumn sky.
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, COLORS.skyTop);
    sky.addColorStop(0.55, COLORS.skyMid);
    sky.addColorStop(1, COLORS.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.width, GROUND_Y + 4);

    // Low sun with a soft halo.
    const sunX = 820;
    const sunY = 92;
    const halo = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 90);
    halo.addColorStop(0, 'rgba(255, 243, 176, 0.9)');
    halo.addColorStop(1, 'rgba(255, 243, 176, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 90, sunY - 90, 180, 180);
    ctx.fillStyle = COLORS.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Drifting clouds (slow parallax).
    ctx.fillStyle = COLORS.cloud;
    for (let index = 0; index < 3; index += 1) {
      const cx = (((index * 340 - state.scroll * 0.08) % (VIEW.width + 240)) + VIEW.width + 240) % (VIEW.width + 240) - 120;
      const cy = 56 + index * 42;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 52, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 34, cy + 6, 38, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Far hill, barn and trees (medium parallax).
    ctx.fillStyle = COLORS.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(280, GROUND_Y - 120, 560, GROUND_Y - 40);
    ctx.quadraticCurveTo(760, GROUND_Y - 90, VIEW.width, GROUND_Y - 30);
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // The red barn the turkey is running away from.
    const barnX = 640 - (state.scroll * 0.25) % 1400;
    drawBarn(barnX < -160 ? barnX + 1400 : barnX, GROUND_Y - 118);

    // Near hill and fence (fast parallax).
    ctx.fillStyle = COLORS.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(240, GROUND_Y - 46, 520, GROUND_Y - 12);
    ctx.quadraticCurveTo(780, GROUND_Y - 40, VIEW.width, GROUND_Y - 8);
    ctx.lineTo(VIEW.width, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    drawFence(state.scroll);

    // Ground: dirt with a grassy top edge.
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
    ctx.fillStyle = COLORS.groundTop;
    ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
    ctx.fillStyle = '#6e4420';
    for (let index = 0; index < 14; index += 1) {
      const gx = (((index * 137 - state.scroll) % (VIEW.width + 80)) + VIEW.width + 80) % (VIEW.width + 80) - 40;
      ctx.beginPath();
      ctx.ellipse(gx, GROUND_Y + 34 + (index % 3) * 16, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Hay bales rolling past.
    ctx.fillStyle = COLORS.hay;
    for (let index = 0; index < 2; index += 1) {
      const hx = (((index * 520 + 260 - state.scroll * 0.9) % (VIEW.width + 200)) + VIEW.width + 200) % (VIEW.width + 200) - 100;
      ctx.beginPath();
      ctx.arc(hx, GROUND_Y - 18, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b98f2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hx, GROUND_Y - 18, 12, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Falling leaves.
    for (const leaf of state.leaves) {
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(Math.sin(leaf.sway) * 0.7);
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawBarn(x, y) {
    ctx.fillStyle = COLORS.barn;
    ctx.fillRect(x, y + 34, 130, 84);
    ctx.fillStyle = COLORS.barnRoof;
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 38);
    ctx.lineTo(x + 65, y - 6);
    ctx.lineTo(x + 138, y + 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6e8';
    ctx.fillRect(x + 48, y + 62, 34, 56);
    ctx.strokeStyle = '#fff6e8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 48, y + 62);
    ctx.lineTo(x + 82, y + 118);
    ctx.moveTo(x + 82, y + 62);
    ctx.lineTo(x + 48, y + 118);
    ctx.stroke();
  }

  function drawFence(scroll) {
    ctx.strokeStyle = COLORS.fence;
    ctx.lineWidth = 5;
    const offset = scroll % 90;
    for (let x = -offset; x < VIEW.width + 90; x += 90) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y - 34);
      ctx.lineTo(x, GROUND_Y + 2);
      ctx.stroke();
    }
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y - 28);
    ctx.lineTo(VIEW.width, GROUND_Y - 28);
    ctx.moveTo(0, GROUND_Y - 12);
    ctx.lineTo(VIEW.width, GROUND_Y - 12);
    ctx.stroke();
  }

  function drawTurkey(state, dizzy = false) {
    const turkey = state.turkey;
    const height = turkey.sliding ? TURKEY.slideHeight : TURKEY.standHeight;
    const x = TURKEY.x;
    const y = GROUND_Y - height;
    const phase = turkey.runPhase;
    // Flash while invincible after a hit.
    if (turkey.invincible > 0 && Math.floor(state.time * 12) % 2 === 0) return;
    ctx.save();
    ctx.translate(x, y);

    // Fanned tail behind the body.
    ctx.fillStyle = COLORS.turkeyTail;
    for (let index = -2; index <= 2; index += 1) {
      ctx.save();
      ctx.translate(14, 26);
      ctx.rotate(index * 0.42 - 0.5);
      ctx.beginPath();
      ctx.ellipse(-16, -8, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.turkeyTailTip;
      ctx.beginPath();
      ctx.ellipse(-30, -8, 7, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.turkeyTail;
      ctx.restore();
    }

    // Legs: two strokes alternating with the run cycle (hidden while sliding).
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    if (!turkey.sliding && turkey.jumps === 0) {
      const swing = Math.sin(phase) * 10;
      ctx.beginPath();
      ctx.moveTo(30, 46);
      ctx.lineTo(30 + swing, 58);
      ctx.moveTo(40, 46);
      ctx.lineTo(40 - swing, 58);
      ctx.stroke();
    } else if (!turkey.sliding) {
      // Tucked legs mid-jump.
      ctx.beginPath();
      ctx.moveTo(30, 46);
      ctx.lineTo(36, 54);
      ctx.moveTo(42, 46);
      ctx.lineTo(46, 54);
      ctx.stroke();
    }

    // Body.
    ctx.fillStyle = COLORS.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(34, turkey.sliding ? 20 : 30, 30, turkey.sliding ? 14 : 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(30, turkey.sliding ? 24 : 36, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing.
    ctx.fillStyle = COLORS.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(30, turkey.sliding ? 18 : 28, 14, 8, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Neck and head.
    ctx.fillStyle = COLORS.turkeyHead;
    ctx.beginPath();
    ctx.ellipse(56, turkey.sliding ? 12 : 8, 7, 12, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(60, turkey.sliding ? 0 : -4, 10, 0, Math.PI * 2);
    ctx.fill();

    // Beak, wattle, eye.
    ctx.fillStyle = COLORS.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(68, turkey.sliding ? -6 : -10);
    ctx.lineTo(80, turkey.sliding ? -2 : -4);
    ctx.lineTo(68, turkey.sliding ? 0 : 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = COLORS.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(62, turkey.sliding ? 8 : 6, 3, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    if (dizzy) {
      ctx.strokeStyle = '#1c1c1c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(60, turkey.sliding ? -4 : -8, 4, 0, Math.PI * 1.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1c1c1c';
      ctx.beginPath();
      ctx.arc(62, turkey.sliding ? -6 : -8, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawFarmer(state) {
    // The farmer runs in from the left; his x follows the gap to the turkey.
    const x = TURKEY.x - FARMER.width - state.farmerGap + 60;
    if (x + FARMER.width < -10) return;
    const y = GROUND_Y - FARMER.height;
    const phase = state.turkey.runPhase * 1.15;
    ctx.save();
    ctx.translate(x, y);

    // Legs pumping.
    ctx.strokeStyle = COLORS.farmerOveralls;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    const swing = Math.sin(phase) * 12;
    ctx.beginPath();
    ctx.moveTo(26, 56);
    ctx.lineTo(26 + swing, 90);
    ctx.moveTo(40, 56);
    ctx.lineTo(40 - swing, 90);
    ctx.stroke();

    // Overalls + shirt.
    ctx.fillStyle = COLORS.farmerOveralls;
    ctx.fillRect(18, 44, 30, 50);
    ctx.fillStyle = COLORS.farmerShirt;
    ctx.fillRect(16, 26, 34, 24);
    ctx.fillStyle = COLORS.farmerOveralls;
    ctx.fillRect(22, 26, 6, 22);
    ctx.fillRect(38, 26, 6, 22);

    // Arm reaching forward with a pitchfork.
    ctx.strokeStyle = COLORS.farmerSkin;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(44, 34);
    ctx.lineTo(62, 22);
    ctx.stroke();
    ctx.strokeStyle = '#8a6d2f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(58, 2);
    ctx.lineTo(66, 46);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(52, 4);
    ctx.lineTo(58, 14);
    ctx.moveTo(58, 2);
    ctx.lineTo(60, 12);
    ctx.moveTo(64, 4);
    ctx.lineTo(62, 14);
    ctx.stroke();

    // Head, angry brows, straw hat.
    ctx.fillStyle = COLORS.farmerSkin;
    ctx.beginPath();
    ctx.arc(33, 14, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.farmerHat;
    ctx.beginPath();
    ctx.ellipse(33, 6, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(23, -6, 20, 10);
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28, 10);
    ctx.lineTo(34, 13);
    ctx.moveTo(40, 10);
    ctx.lineTo(36, 13);
    ctx.stroke();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(30, 15, 1.8, 0, Math.PI * 2);
    ctx.arc(38, 15, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawOven(obstacle) {
    const x = obstacle.x;
    const y = GROUND_Y - obstacle.height;
    ctx.fillStyle = COLORS.oven;
    roundRect(ctx, x, y, obstacle.width, obstacle.height, 8);
    ctx.fill();
    // Chimney with smoke.
    ctx.fillRect(x + 58, y - 22, 16, 24);
    ctx.fillStyle = 'rgba(255, 246, 232, 0.75)';
    for (let index = 0; index < 3; index += 1) {
      ctx.beginPath();
      ctx.arc(x + 66 + index * 3, y - 30 - index * 12, 5 + index * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Door window with a flickering fire.
    ctx.fillStyle = COLORS.ovenDoor;
    roundRect(ctx, x + 12, y + 30, 62, 46, 5);
    ctx.fill();
    const flicker = 0.7 + Math.sin(performance.now() / 90 + x) * 0.3;
    ctx.fillStyle = COLORS.ovenFire;
    ctx.globalAlpha = flicker;
    ctx.beginPath();
    ctx.moveTo(x + 24, y + 68);
    ctx.lineTo(x + 36, y + 40);
    ctx.lineTo(x + 46, y + 58);
    ctx.lineTo(x + 56, y + 42);
    ctx.lineTo(x + 62, y + 68);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    // Danger stripes on top.
    ctx.fillStyle = '#ffd93b';
    for (let index = 0; index < 4; index += 1) {
      ctx.fillRect(x + 6 + index * 22, y + 4, 10, 6);
    }
  }

  function drawKnifeDrop(obstacle) {
    // Warning shadow on the ground while it falls.
    if (obstacle.stuck <= 0) {
      ctx.fillStyle = 'rgba(255, 83, 64, 0.35)';
      ctx.beginPath();
      ctx.ellipse(obstacle.x + 15, GROUND_Y + 6, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLORS.danger;
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', obstacle.x + 15, GROUND_Y - 84);
      ctx.textAlign = 'left';
    }
    drawBlade(obstacle.x, obstacle.y, obstacle.width, obstacle.height, obstacle.stuck > 0 ? 0.5 : 0);
  }

  function drawBlade(x, y, width, height, tilt) {
    ctx.save();
    ctx.translate(x + width / 2, y + height / 2);
    ctx.rotate(tilt);
    ctx.fillStyle = COLORS.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-width / 2, -height / 2 + 12);
    ctx.lineTo(width / 2, -height / 2 + 12);
    ctx.lineTo(width / 2, height / 2 - 16);
    ctx.lineTo(0, height / 2 + 6);
    ctx.lineTo(-width / 2, height / 2 - 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9aa5b1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -height / 2 + 12);
    ctx.lineTo(0, height / 2 - 10);
    ctx.stroke();
    ctx.fillStyle = COLORS.knifeHandle;
    roundRect(ctx, -width / 2 - 2, -height / 2 - 14, width + 4, 16, 4);
    ctx.fill();
    ctx.restore();
  }

  function drawKnifeSwing(obstacle) {
    const pivotX = obstacle.x + obstacle.width / 2;
    const swing = Math.sin(obstacle.swing) * 0.5;
    const bladeX = pivotX + Math.sin(swing) * 44;
    const bladeY = GROUND_Y - 128 + (1 - Math.cos(swing)) * 12;
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivotX, 0);
    ctx.lineTo(bladeX, bladeY - 40);
    ctx.stroke();
    ctx.save();
    ctx.translate(bladeX, bladeY);
    ctx.rotate(swing * 0.7);
    ctx.fillStyle = COLORS.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-13, -40);
    ctx.lineTo(13, -40);
    ctx.lineTo(13, 34);
    ctx.lineTo(0, 52);
    ctx.lineTo(-13, 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9aa5b1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(0, 30);
    ctx.stroke();
    ctx.fillStyle = COLORS.knifeHandle;
    roundRect(ctx, -15, -56, 30, 16, 4);
    ctx.fill();
    ctx.restore();
  }

  function drawFenceObstacle(obstacle) {
    const x = obstacle.x;
    const y = GROUND_Y - obstacle.height;
    ctx.fillStyle = COLORS.fence;
    ctx.fillRect(x + 6, y, 10, obstacle.height);
    ctx.fillRect(x + obstacle.width - 16, y, 10, obstacle.height);
    ctx.fillRect(x, y + 10, obstacle.width, 8);
    ctx.fillRect(x, y + 30, obstacle.width, 8);
  }

  function drawPumpkin(obstacle) {
    const x = obstacle.x + obstacle.width / 2;
    const y = GROUND_Y - obstacle.height / 2;
    ctx.fillStyle = '#e8752a';
    ctx.beginPath();
    ctx.ellipse(x, y, 28, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b85a1a';
    ctx.lineWidth = 2;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y, 8, 20, 0, 0, Math.PI);
      ctx.stroke();
    }
    ctx.fillStyle = '#4d8a2f';
    ctx.fillRect(x - 3, y - 28, 6, 10);
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(x - 9, y - 4, 2.5, 0, Math.PI * 2);
    ctx.arc(x + 9, y - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1c1c1c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y + 4, 8, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  function drawCorn(corn) {
    const bob = Math.sin(corn.bob) * 3;
    const x = corn.x + corn.width / 2;
    const y = corn.y + corn.height / 2 + bob;
    ctx.fillStyle = COLORS.corn;
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b93a';
    for (let row = -1; row <= 1; row += 1) {
      for (let col = -1; col <= 1; col += 1) {
        ctx.beginPath();
        ctx.arc(x + col * 6, y + row * 8, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = COLORS.cornHusk;
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 10);
    ctx.lineTo(x - 20, y + 22);
    ctx.lineTo(x - 4, y + 16);
    ctx.closePath();
    ctx.moveTo(x + 10, y + 10);
    ctx.lineTo(x + 20, y + 22);
    ctx.lineTo(x + 4, y + 16);
    ctx.closePath();
    ctx.fill();
  }

  function drawHud(state, best) {
    // Top bar.
    ctx.fillStyle = COLORS.hudBg;
    roundRect(ctx, 12, 10, VIEW.width - 24, 52, 10);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${String(state.score).padStart(5, '0')}`, 26, 32);
    ctx.fillText(`DIST ${Math.floor(state.distance)} m`, 26, 52 - 12 + 12);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(`CORN x${state.corn}`, 250, 32);
    ctx.fillText(`BEST ${Math.floor(best)} m`, 250, 52);
    // Lives as hearts.
    for (let index = 0; index < RUN.lives; index += 1) {
      const hx = 420 + index * 30;
      const hy = 34;
      ctx.fillStyle = index < state.lives ? '#ff5a6e' : 'rgba(255, 246, 232, 0.25)';
      ctx.beginPath();
      ctx.moveTo(hx, hy + 6);
      ctx.bezierCurveTo(hx - 10, hy - 4, hx - 5, hy - 12, hx, hy - 5);
      ctx.bezierCurveTo(hx + 5, hy - 12, hx + 10, hy - 4, hx, hy + 6);
      ctx.fill();
    }
    // Farmer proximity meter.
    const meterX = 560;
    const meterWidth = 200;
    const closeness = 1 - state.farmerGap / FARMER.maxGap;
    ctx.fillStyle = 'rgba(255, 246, 232, 0.25)';
    roundRect(ctx, meterX, 22, meterWidth, 12, 6);
    ctx.fill();
    ctx.fillStyle = closeness > 0.66 ? COLORS.danger : closeness > 0.33 ? '#ffb13b' : COLORS.safe;
    roundRect(ctx, meterX, 22, Math.max(8, meterWidth * closeness), 12, 6);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('FARMER', meterX, 50);
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.floor(state.speed)} px/s`, VIEW.width - 26, 32);
    ctx.fillText(`ESCAPE ${RUN.escapeDistance} m`, VIEW.width - 26, 52);
    ctx.textAlign = 'left';
    // Escape progress: thin bar under the HUD.
    const progress = Math.min(1, state.distance / RUN.escapeDistance);
    ctx.fillStyle = 'rgba(43, 24, 8, 0.5)';
    ctx.fillRect(12, 68, VIEW.width - 24, 6);
    ctx.fillStyle = COLORS.safe;
    ctx.fillRect(12, 68, (VIEW.width - 24) * progress, 6);
    ctx.fillStyle = COLORS.tree;
    ctx.beginPath();
    ctx.arc(VIEW.width - 18, 62, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTitle(state, best) {
    // The farm keeps scrolling behind the title, turkey running in place.
    ctx.fillStyle = 'rgba(43, 24, 8, 0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e8';
    ctx.font = 'bold 74px system-ui, sans-serif';
    ctx.shadowColor = 'rgba(43, 24, 8, 0.8)';
    ctx.shadowBlur = 14;
    ctx.fillText('TURKEY RUN', VIEW.width / 2, 132);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffd93b';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('ESCAPE THANKSGIVING!', VIEW.width / 2, 176);
    ctx.fillStyle = '#fff6e8';
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillText('Thanksgiving dinner is coming. The farmer is right behind you.', VIEW.width / 2, 218);
    ctx.fillText('Jump the ovens. Dodge the carving knives. Grab the corn. Reach the forest!', VIEW.width / 2, 246);
    // Controls card.
    ctx.fillStyle = COLORS.hudBg;
    roundRect(ctx, VIEW.width / 2 - 250, 272, 500, 92, 12);
    ctx.fill();
    ctx.fillStyle = COLORS.hudText;
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.fillText('SPACE / UP / CLICK — jump (twice in the air)', VIEW.width / 2, 300);
    ctx.fillText('DOWN — slide under the swinging knife', VIEW.width / 2, 328);
    ctx.fillText('P — pause      M — mute', VIEW.width / 2, 352);
    // Start prompt, gently pulsing.
    const pulse = 0.65 + Math.sin(state.time * 4) * 0.35;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd93b';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW.width / 2, 416);
    ctx.globalAlpha = 1;
    if (best > 0) {
      ctx.fillStyle = '#fff6e8';
      ctx.font = '17px system-ui, sans-serif';
      ctx.fillText(`Best escape run: ${Math.floor(best)} m`, VIEW.width / 2, 452);
    }
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(43, 24, 8, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff6e8';
    ctx.font = 'bold 52px system-ui, sans-serif';
    ctx.fillText('PAUSED', VIEW.width / 2, 260);
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText('Press P or Space to keep running', VIEW.width / 2, 300);
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    const escaped = state.escaped;
    ctx.fillStyle = 'rgba(43, 24, 8, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = escaped ? 'rgba(46, 90, 32, 0.92)' : 'rgba(120, 32, 20, 0.92)';
    roundRect(ctx, VIEW.width / 2 - 290, 110, 580, 300, 16);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = escaped ? '#b8f59a' : '#ffb3a0';
    ctx.font = 'bold 64px system-ui, sans-serif';
    ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', VIEW.width / 2, 188);
    ctx.fillStyle = '#fff6e8';
    ctx.font = '20px system-ui, sans-serif';
    if (escaped) {
      ctx.fillText('You made it to the forest. No Thanksgiving dinner today!', VIEW.width / 2, 226);
    } else if (state.caughtReason === 'farmer') {
      ctx.fillText('The farmer caught up with you...', VIEW.width / 2, 226);
    } else {
      ctx.fillText('Three strikes — the farmer caught up with you...', VIEW.width / 2, 226);
    }
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText(`SCORE ${state.score}     DISTANCE ${Math.floor(state.distance)} m     CORN x${state.corn}`, VIEW.width / 2, 276);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Best run: ${Math.floor(Math.max(best, state.distance))} m`, VIEW.width / 2, 310);
    const pulse = 0.65 + Math.sin(state.time * 4) * 0.35;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd93b';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', VIEW.width / 2, 366);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    drawBackground(state);
    for (const obstacle of state.obstacles) {
      if (obstacle.kind === KIND_OVEN) drawOven(obstacle);
      else if (obstacle.kind === KIND_KNIFE_DROP) drawKnifeDrop(obstacle);
      else if (obstacle.kind === KIND_KNIFE_SWING) drawKnifeSwing(obstacle);
      else if (obstacle.kind === KIND_FENCE) drawFenceObstacle(obstacle);
      else if (obstacle.kind === KIND_PUMPKIN) drawPumpkin(obstacle);
    }
    for (const corn of state.corns) drawCorn(corn);
    if (screen !== SCREEN_TITLE) drawFarmer(state);
    drawTurkey(state, screen === SCREEN_OVER && !state.escaped);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
