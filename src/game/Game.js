import {
  BOMB_FUSE_MS,
  ENEMY_MOVE_MAX_MS,
  ENEMY_MOVE_MIN_MS,
  EXPLOSION_MS,
  GRID_H,
  GRID_W,
  PowerUpType,
  TILE_PX,
} from "../config/constants.js";
import { Bomb } from "../entities/Bomb.js";
import { Enemy } from "../entities/Enemy.js";
import { Player } from "../entities/Player.js";
import { Grid } from "../grid/Grid.js";
import { TileType } from "../grid/TileType.js";
import {
  chainExplodingBombKeys,
  detonateMarkedBombs,
} from "../systems/explosion.js";
import { hasBombAt } from "../systems/collision.js";
import {
  advanceEntityMove,
  tryStartEnemyMove,
  tryStartPlayerMove,
} from "../systems/movement.js";
import { STAGE_COUNT, getStageConfig } from "./stages.js";

function buildReachableEmptySet(grid, originX, originY) {
  if (!grid.isWalkableTile(originX, originY)) return new Set();
  const visited = new Set();
  const queue = [{ x: originX, y: originY }];
  visited.add(`${originX},${originY}`);
  for (let i = 0; i < queue.length; i++) {
    const { x, y } = queue[i];
    const next = [
      { x: x + 1, y },
      { x: x - 1, y },
      { x, y: y + 1 },
      { x, y: y - 1 },
    ];
    for (const p of next) {
      const k = `${p.x},${p.y}`;
      if (visited.has(k)) continue;
      if (!grid.isWalkableTile(p.x, p.y)) continue;
      visited.add(k);
      queue.push(p);
    }
  }
  return visited;
}

function isNonBlockingDoorCell(grid, x, y, reachable) {
  const key = `${x},${y}`;
  if (!reachable.has(key)) return false;
  if (reachable.size <= 1) return false;

  let start = null;
  for (const k of reachable) {
    if (k !== key) {
      start = k;
      break;
    }
  }
  if (!start) return false;

  const visited = new Set([start]);
  const [sx, sy] = start.split(",").map(Number);
  const queue = [{ x: sx, y: sy }];
  for (let i = 0; i < queue.length; i++) {
    const p = queue[i];
    const next = [
      { x: p.x + 1, y: p.y },
      { x: p.x - 1, y: p.y },
      { x: p.x, y: p.y + 1 },
      { x: p.x, y: p.y - 1 },
    ];
    for (const n of next) {
      const nk = `${n.x},${n.y}`;
      if (nk === key) continue;
      if (!reachable.has(nk)) continue;
      if (visited.has(nk)) continue;
      visited.add(nk);
      queue.push(n);
    }
  }

  return visited.size === reachable.size - 1;
}

function pickExitDoorCell(grid, reserved, originX = 1, originY = 1) {
  const blocked = new Set(reserved.map((p) => `${p.x},${p.y}`));
  const reachable = buildReachableEmptySet(grid, originX, originY);
  const cands = [];
  for (let y = 1; y < GRID_H - 1; y++) {
    for (let x = 1; x < GRID_W - 1; x++) {
      if (grid.get(x, y) !== TileType.EMPTY) continue;
      if (blocked.has(`${x},${y}`)) continue;
      if (Math.abs(x - 1) + Math.abs(y - 1) < 8) continue;
      if (!isNonBlockingDoorCell(grid, x, y, reachable)) continue;
      cands.push({ x, y });
    }
  }
  if (cands.length === 0) {
    for (let y = 1; y < GRID_H - 1; y++) {
      for (let x = 1; x < GRID_W - 1; x++) {
        if (grid.get(x, y) !== TileType.EMPTY) continue;
        if (blocked.has(`${x},${y}`)) continue;
        if (x <= 2 && y <= 2) continue;
        if (!isNonBlockingDoorCell(grid, x, y, reachable)) continue;
        cands.push({ x, y });
      }
    }
  }
  if (cands.length === 0) return { x: GRID_W - 2, y: GRID_H - 2 };
  return cands[Math.floor(Math.random() * cands.length)];
}

function drawExitDoor(ctx, cx, cy, open, nowMs) {
  const s = TILE_PX;
  const pulse = 0.5 + 0.5 * Math.sin(nowMs / 240);
  const pulse2 = 0.5 + 0.5 * Math.sin(nowMs / 360 + 0.9);
  const pulseSlow = 0.5 + 0.5 * Math.sin(nowMs / 520);

  ctx.save();
  ctx.translate(cx, cy);

  const ax = s * 0.42;
  const ayTop = -s * 0.38;
  const ayBot = s * 0.4;
  const archR = s * 0.34;

  if (!open) {
    ctx.beginPath();
    ctx.moveTo(-ax, ayBot);
    ctx.lineTo(-ax, ayTop * 0.35);
    ctx.arc(0, ayTop * 0.35, archR, Math.PI, 0, false);
    ctx.lineTo(ax, ayBot);
    ctx.closePath();
    const stone = ctx.createLinearGradient(-ax, ayTop, ax, ayBot);
    stone.addColorStop(0, "#3d4f6f");
    stone.addColorStop(0.45, "#2a3548");
    stone.addColorStop(1, "#1a2235");
    ctx.fillStyle = stone;
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-ax + 3, ayBot - 4);
    ctx.lineTo(ax - 3, ayBot - 4);
    ctx.stroke();

    ctx.fillStyle = "#0c1220";
    ctx.beginPath();
    ctx.moveTo(-ax + 5, ayBot - 6);
    ctx.lineTo(-ax + 5, ayTop * 0.38 + 4);
    ctx.arc(0, ayTop * 0.38 + 4, archR - 5, Math.PI, 0, false);
    ctx.lineTo(ax - 5, ayBot - 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    for (let i = -1; i <= 1; i++) {
      const bx = i * s * 0.14;
      ctx.fillStyle = i === 0 ? "#334155" : "#3f4f63";
      ctx.fillRect(bx - 2.5, ayTop * 0.2, 5, ayBot - ayTop * 0.2 - 4);
      ctx.strokeStyle = "rgba(226, 232, 240, 0.2)";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 2.5, ayTop * 0.2, 5, ayBot - ayTop * 0.2 - 4);
    }

    const lockY = s * 0.12;
    const lockGlow = 0.22 + 0.18 * pulseSlow;
    ctx.fillStyle = `rgba(244, 114, 182, ${lockGlow})`;
    ctx.beginPath();
    ctx.arc(0, lockY, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#9d174d";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = "#be185d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, lockY - s * 0.04, s * 0.09, Math.PI, 0, false);
    ctx.stroke();
    ctx.fillStyle = "#1a0a12";
    ctx.beginPath();
    ctx.arc(0, lockY + s * 0.02, s * 0.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f472b6";
    ctx.fillRect(-2, lockY - s * 0.02, 4, s * 0.06);

    ctx.fillStyle = "rgba(251, 191, 36, 0.4)";
    for (const rx of [-ax + 6, ax - 6]) {
      ctx.beginPath();
      ctx.arc(rx, ayBot - 10, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return;
}

  ctx.beginPath();
  ctx.moveTo(-ax, ayBot);
  ctx.lineTo(-ax, ayTop * 0.35);
  ctx.arc(0, ayTop * 0.35, archR, Math.PI, 0, false);
  ctx.lineTo(ax, ayBot);
  ctx.closePath();
  ctx.fillStyle = "#2a3548";
  ctx.fill();
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = "rgba(45, 212, 191, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-ax + 4, ayBot - 2);
  ctx.lineTo(-ax + 4, ayTop * 0.42);
  ctx.arc(0, ayTop * 0.42, archR - 4, Math.PI, 0, false);
  ctx.lineTo(ax - 4, ayBot - 2);
  ctx.lineTo(-ax + 4, ayBot - 2);
  ctx.clip();

  const core = ctx.createRadialGradient(0, s * 0.02, 0, 0, 0, s * 0.42);
  core.addColorStop(0, `rgba(255, 255, 255, ${0.85 + 0.1 * pulse})`);
  core.addColorStop(0.18, `rgba(204, 251, 241, ${0.7 + 0.2 * pulse})`);
  core.addColorStop(0.42, `rgba(45, 212, 191, ${0.55 + 0.25 * pulse})`);
  core.addColorStop(0.68, `rgba(192, 132, 252, ${0.38 + 0.18 * pulse2})`);
  core.addColorStop(1, "rgba(12, 18, 32, 0.08)");
  ctx.fillStyle = core;
  ctx.fillRect(-ax, ayTop, ax * 2, ayBot - ayTop + 8);

  ctx.globalCompositeOperation = "lighter";
  const ringR = s * (0.22 + 0.04 * pulse);
  ctx.strokeStyle = `rgba(253, 224, 71, ${0.35 + 0.25 * pulse})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(244, 114, 182, ${0.25 + 0.2 * pulse})`;
  ctx.lineWidth = 1.5;
  const arcSpin = (nowMs * 0.0018) % (Math.PI * 2);
  ctx.beginPath();
  ctx.arc(0, 0, ringR + s * 0.1, arcSpin, arcSpin + Math.PI * 1.45);
  ctx.stroke();
  ctx.globalCompositeOperation = "source-over";

  const n = 8;
  for (let i = 0; i < n; i++) {
    const ang = (i / n) * Math.PI * 2 + nowMs / 650;
    const pr = s * (0.26 + 0.02 * Math.sin(nowMs / 300 + i));
    const px = Math.cos(ang) * pr;
    const py = Math.sin(ang) * pr;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.35 + 0.35 * pulse})`;
    ctx.beginPath();
    ctx.arc(px, py, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  ctx.strokeStyle = `rgba(204, 251, 241, ${0.6 + 0.25 * pulse})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-ax, ayBot);
  ctx.lineTo(-ax, ayTop * 0.35);
  ctx.arc(0, ayTop * 0.35, archR, Math.PI, 0, false);
  ctx.lineTo(ax, ayBot);
  ctx.stroke();
  ctx.strokeStyle = `rgba(244, 114, 182, ${0.45 + 0.2 * pulse})`;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.moveTo(-ax + 3, ayBot - 1);
  ctx.lineTo(-ax + 3, ayTop * 0.38);
  ctx.arc(0, ayTop * 0.38 + 1, archR - 3, Math.PI, 0, false);
  ctx.lineTo(ax - 3, ayBot - 1);
  ctx.stroke();

  ctx.restore();
}

function randBetween(a, b) {
  return a + Math.random() * (b - a);
}

function pickEnemySpawns(grid, count, originX = 1, originY = 1) {
  const safeOpts = [];
  const nearOpts = [];
  const minSpawnDist = Math.max(
    3,
    Math.min(6, Math.floor(Math.min(GRID_W, GRID_H) / 3)),
  );
  for (let y = 1; y < GRID_H - 1; y++) {
    for (let x = 1; x < GRID_W - 1; x++) {
      if (!grid.isWalkableTile(x, y)) continue;
      const chebyshevDist = Math.max(
        Math.abs(x - originX),
        Math.abs(y - originY),
      );
      if (chebyshevDist >= minSpawnDist) {
        safeOpts.push({ x, y });
      } else {
        nearOpts.push({ x, y });
      }
    }
  }
  for (let i = safeOpts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [safeOpts[i], safeOpts[j]] = [safeOpts[j], safeOpts[i]];
  }
  for (let i = nearOpts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [nearOpts[i], nearOpts[j]] = [nearOpts[j], nearOpts[i]];
  }
  return [...safeOpts, ...nearOpts].slice(0, count);
}

function drawHumanPlayer(ctx, cx, cy, nowMs, player) {
  const t = nowMs ?? 0;
  const bob = Math.sin(t / 280 + cx * 0.08 + cy * 0.05) * 1.6;
  const r = TILE_PX * 0.36;
  const fx = player?.faceX ?? 0;
  const fy = player?.faceY ?? 1;
  const fm = Math.hypot(fx, fy) || 1;
  const fnx = fx / fm;
  const fny = fy / fm;
  const led = 0.65 + 0.35 * Math.sin(t / 400);

  const rrPath = (x, y, w, h, rad) => {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  };

  ctx.save();
  ctx.translate(cx, cy + bob);

  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.92);
  ctx.lineTo(0, -r * 0.78);
  ctx.stroke();
  ctx.fillStyle = "#f472b6";
  ctx.beginPath();
  ctx.arc(0, -r * 0.98, r * 0.07, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#be185d";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = `rgba(254, 249, 195, ${0.5 + 0.4 * led})`;
  ctx.beginPath();
  ctx.arc(-r * 0.02, -r * 1.01, r * 0.022, 0, Math.PI * 2);
  ctx.fill();

  const hx = -r * 0.58;
  const hy = -r * 0.72;
  const hw = r * 1.16;
  const hh = r * 0.44;
  const hc = 5;
  const headG = ctx.createLinearGradient(hx, hy, hx + hw, hy + hh);
  headG.addColorStop(0, "#e2e8f0");
  headG.addColorStop(0.5, "#94a3b8");
  headG.addColorStop(1, "#64748b");
  ctx.fillStyle = headG;
  rrPath(hx, hy, hw, hh, hc);
  ctx.fill();
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#0f172a";
  rrPath(hx + 5, hy + 6, hw - 10, hh - 12, 3);
  ctx.fill();

  const eyeY = hy + hh * 0.45;
  const lookX = fnx * r * 0.045;
  const lookY = fny * r * 0.038;
  ctx.fillStyle = `rgba(45, 212, 191, ${0.35 + 0.4 * led})`;
  ctx.shadowColor = "#2dd4bf";
  ctx.shadowBlur = 6;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(hx + hw * 0.35 + side * r * 0.24 + lookX, eyeY + lookY, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#5eead4";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(hx + hw * 0.35 + side * r * 0.24 + lookX, eyeY + lookY, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ecfeff";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(
      hx + hw * 0.35 + side * r * 0.2 - r * 0.02 + lookX,
      eyeY - r * 0.02 + lookY,
      r * 0.02,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  const bx = -r * 0.62;
  const by = -r * 0.22;
  const bw = r * 1.24;
  const bh = r * 0.62;
  const bc = 7;
  const bodyG = ctx.createLinearGradient(bx, by, bx, by + bh);
  bodyG.addColorStop(0, "#5eead4");
  bodyG.addColorStop(0.4, "#14b8a6");
  bodyG.addColorStop(1, "#0f766e");
  ctx.fillStyle = bodyG;
  rrPath(bx, by, bw, bh, bc);
  ctx.fill();
  ctx.strokeStyle = "#99f6e4";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = "rgba(15, 23, 42, 0.35)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(bx + 10, by + 16 + i * 6);
    ctx.lineTo(bx + bw - 10, by + 16 + i * 6);
    ctx.stroke();
  }
  ctx.strokeStyle = "#134e4a";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(bx + bw * 0.5, by + bh * 0.52, r * 0.1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#fbbf24";
  ctx.beginPath();
  ctx.arc(bx + bw * 0.5, by + bh * 0.52, r * 0.045, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#64748b";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * r * 0.78, by + bh * 0.4, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * r * 0.78, by + bh * 0.4, r * 0.11, 0, Math.PI * 2);
    ctx.stroke();
  }

  const footW = r * 0.24;
  const footH = r * 0.13;
  ctx.fillStyle = "#1e293b";
  for (const side of [-1, 1]) {
    const footX = side * r * 0.3 - footW / 2;
    rrPath(footX, by + bh - footH + 2, footW, footH, 3);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.restore();
}

function drawCpuBomber(ctx, cx, cy) {
  const s = TILE_PX * 0.5;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#fb923c";
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.strokeStyle = "#ffedd5";
  ctx.lineWidth = 2;
  ctx.strokeRect(-s / 2, -s / 2, s, s);
  ctx.restore();
}

function drawEnemyMob(ctx, cx, cy, nowMs, attack01 = 0, faceX = 0, faceY = 1) {
  const t = nowMs ?? 0;
  const bob = Math.sin(t / 340 + cx * 0.09 + cy * 0.07) * 2;
  const r = TILE_PX * 0.34;
  const breath = 1 + 0.06 * Math.sin(t / 550);
  const drip = 0.5 + 0.5 * Math.sin(t / 420);
  const fm = Math.hypot(faceX, faceY) || 1;
  const lunge = attack01 * TILE_PX * 0.12;
  const lungeX = (faceX / fm) * lunge;
  const lungeY = (faceY / fm) * lunge;

  ctx.save();
  ctx.translate(cx + lungeX, cy + bob + lungeY);

  const dripY = r * 0.58;
  ctx.fillStyle = "#9f1239";
  for (let i = 0; i < 3; i++) {
    const dx = (i - 1) * r * 0.24;
    const stretch = (0.88 + 0.12 * drip) * (i === 1 ? 1.12 : 1);
    ctx.beginPath();
    ctx.ellipse(dx, dripY + r * 0.07 * stretch, r * 0.085, r * 0.11 * stretch, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const rx = r * 0.9 * breath;
  const ry = r * 0.82 * breath;
  const body = ctx.createRadialGradient(-rx * 0.35, -ry * 0.45, r * 0.06, 0, r * 0.06, r);
  body.addColorStop(0, "#fdf2f8");
  body.addColorStop(0.22, "#fbcfe8");
  body.addColorStop(0.48, "#f472b6");
  body.addColorStop(0.78, "#db2777");
  body.addColorStop(1, "#9f1239");
  ctx.beginPath();
  ctx.ellipse(0, r * 0.02, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();

  ctx.strokeStyle = "#831843";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
  ctx.beginPath();
  ctx.ellipse(-rx * 0.4, -ry * 0.35, rx * 0.32, ry * 0.22, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  ctx.beginPath();
  ctx.ellipse(rx * 0.28, ry * 0.12, rx * 0.14, ry * 0.1, 0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fce7f3";
  ctx.strokeStyle = "#be185d";
  ctx.lineWidth = 1.25;
  for (const i of [-1, 0, 1]) {
    const bx = i * r * 0.38;
    const by = -ry * 0.75 + Math.abs(i) * r * 0.05;
    const br = r * (0.13 - Math.abs(i) * 0.02);
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const eyeY = -r * 0.06;
  const eyeX = r * 0.24;
  const look = Math.sin(t / 440) * 1.6;
  ctx.fillStyle = "#fff7ed";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * eyeX, eyeY, r * 0.14, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "#431407";
  ctx.lineWidth = 1.35;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * eyeX, eyeY, r * 0.14, r * 0.16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = "#292524";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * eyeX + look * 0.32, eyeY + 1, r * 0.068, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * eyeX - r * 0.045 + look * 0.15, eyeY - r * 0.05, r * 0.028, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = "#4c0519";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.arc(0, r * 0.14, r * 0.2, 0.08 * Math.PI, 0.92 * Math.PI, false);
  ctx.stroke();
  ctx.strokeStyle = "rgba(251, 182, 206, 0.95)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, r * 0.16, r * 0.16, 0.12 * Math.PI, 0.88 * Math.PI, false);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  ctx.beginPath();
  ctx.arc(-r * 0.07, r * 0.22, r * 0.035, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawContactHit(ctx, cx, cy, fade) {
  const f = Math.max(0, Math.min(1, fade));
  const r = TILE_PX * (0.12 + 0.2 * (1 - f));
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, `rgba(255, 255, 255, ${0.9 * f})`);
  g.addColorStop(0.4, `rgba(251, 191, 36, ${0.8 * f})`);
  g.addColorStop(0.75, `rgba(244, 114, 182, ${0.55 * f})`);
  g.addColorStop(1, "rgba(244, 114, 182, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPowerupRange(ctx, cx, cy, nowMs) {
  const pulse = 0.5 + 0.5 * Math.sin(nowMs / 360);
  const s = TILE_PX * 0.3;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.PI / 4);
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, s * 0.55);
  g.addColorStop(0, `rgba(250, 245, 255, ${0.92 + 0.06 * pulse})`);
  g.addColorStop(0.28, "#d8b4fe");
  g.addColorStop(0.6, "#a855f7");
  g.addColorStop(1, "#581c87");
  ctx.fillStyle = g;
  ctx.fillRect(-s / 2, -s / 2, s, s);
  ctx.strokeStyle = `rgba(233, 213, 255, ${0.55 + 0.35 * pulse})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(-s / 2 + 1, -s / 2 + 1, s - 2, s - 2);
  ctx.strokeStyle = "rgba(244, 114, 182, 0.85)";
  ctx.lineWidth = 1.25;
  ctx.strokeRect(-s / 2 + 4, -s / 2 + 4, s - 8, s - 8);
  ctx.strokeStyle = `rgba(253, 224, 71, ${0.75 + 0.2 * pulse})`;
  ctx.lineWidth = 1.75;
  ctx.lineCap = "round";
  const q = s * 0.2;
  ctx.beginPath();
  ctx.moveTo(-q, 0);
  ctx.lineTo(q, 0);
  ctx.moveTo(0, -q);
  ctx.lineTo(0, q);
  ctx.stroke();
  ctx.restore();
}

function drawPowerupBombSlot(ctx, cx, cy, nowMs) {
  const pulse = 0.5 + 0.5 * Math.sin(nowMs / 400 + 1);
  const w = TILE_PX * 0.34;
  const h = TILE_PX * 0.28;
  const rad = 6;
  const x = -w / 2;
  const y = -h / 2;
  ctx.save();
  ctx.translate(cx, cy);
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, "#fef9c3");
  g.addColorStop(0.35, "#fbbf24");
  g.addColorStop(0.7, "#f59e0b");
  g.addColorStop(1, "#b45309");
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = `rgba(120, 53, 15, ${0.88 + 0.12 * pulse})`;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 251, 235, 0.35)";
  ctx.beginPath();
  ctx.ellipse(x + w * 0.32, y + h * 0.35, w * 0.22, h * 0.12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#fffbeb";
  ctx.lineWidth = 2.25;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.2);
  ctx.lineTo(0, h * 0.2);
  ctx.moveTo(-w * 0.2, 0);
  ctx.lineTo(w * 0.2, 0);
  ctx.stroke();
  ctx.fillStyle = "rgba(254, 243, 199, 0.9)";
  ctx.beginPath();
  ctx.arc(-w * 0.1, -h * 0.12, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlacedBomb(ctx, cx, cy, fuse01) {
  const r = TILE_PX * 0.3;
  const bodyY = cy + 3;
  const f = Math.max(0, Math.min(1, fuse01));
  const urgent = 1 - f;

  const bodyG = ctx.createRadialGradient(
    cx - r * 0.35,
    bodyY - r * 0.4,
    r * 0.08,
    cx,
    bodyY,
    r,
  );
  bodyG.addColorStop(0, "#475569");
  bodyG.addColorStop(0.35, "#1e293b");
  bodyG.addColorStop(0.75, "#0f172a");
  bodyG.addColorStop(1, "#020617");
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.arc(cx, bodyY, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = `rgba(45, 212, 191, ${0.45 + 0.4 * f})`;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.strokeStyle = "rgba(204, 251, 241, 0.35)";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(cx, bodyY, r - 1.2, 0, Math.PI * 2);
  ctx.stroke();

  const fuseTopY = bodyY - r - 2;
  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.15, bodyY - r + 4);
  ctx.quadraticCurveTo(cx + 2, fuseTopY - 6, cx + 8, fuseTopY - 10);
  ctx.stroke();

  const sparkR = 5.5 + urgent * 4 + Math.sin(urgent * 28) * 1.2 * urgent;
  ctx.fillStyle = `rgba(253, 224, 71, ${0.88 + urgent * 0.12})`;
  ctx.beginPath();
  ctx.arc(cx + 8, fuseTopY - 10, sparkR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = `rgba(249, 115, 22, ${0.75 + urgent * 0.25})`;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = `rgba(255, 251, 235, ${0.85 + urgent * 0.15})`;
  ctx.beginPath();
  ctx.arc(cx + 10 + urgent * 2, fuseTopY - 12 - urgent * 3, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = "butt";
}

function drawExplosionCell(ctx, cellX, cellY, fade, flash) {
  const px = cellX * TILE_PX;
  const py = cellY * TILE_PX;
  const cx = px + TILE_PX / 2;
  const cy = py + TILE_PX / 2;
  const pad = 2;
  const w = TILE_PX - pad * 2;
  const h = TILE_PX - pad * 2;
  const fd = Math.max(0, Math.min(1, fade));
  const fl = Math.max(0, Math.min(1, flash));

  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, TILE_PX * 0.52);
  const a0 = 0.98 * fd * (0.5 + 0.5 * fl);
  g.addColorStop(0, `rgba(255, 255, 255, ${a0})`);
  g.addColorStop(0.12, `rgba(204, 251, 241, ${0.92 * fd})`);
  g.addColorStop(0.32, `rgba(45, 212, 191, ${0.88 * fd})`);
  g.addColorStop(0.52, `rgba(251, 191, 36, ${0.78 * fd})`);
  g.addColorStop(0.74, `rgba(244, 114, 182, ${0.55 * fd})`);
  g.addColorStop(0.92, `rgba(190, 24, 93, ${0.28 * fd})`);
  g.addColorStop(1, `rgba(88, 28, 28, ${0.08 * fd})`);
  ctx.fillStyle = g;
  ctx.fillRect(px + pad, py + pad, w, h);

  ctx.strokeStyle = `rgba(204, 251, 241, ${0.45 * fd})`;
  ctx.lineWidth = 2;
  ctx.strokeRect(px + pad + 0.5, py + pad + 0.5, w - 1, h - 1);
  ctx.strokeStyle = `rgba(244, 114, 182, ${0.35 * fd})`;
  ctx.lineWidth = 1;
  ctx.strokeRect(px + pad + 1.5, py + pad + 1.5, w - 3, h - 3);

  const coreR = TILE_PX * (0.11 + 0.04 * fl * fd);
  ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * fd})`;
  ctx.beginPath();
  ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
  ctx.fill();

  const spark = TILE_PX * 0.065 * fd;
  ctx.fillStyle = `rgba(251, 191, 36, ${0.65 * fd})`;
  ctx.beginPath();
  ctx.arc(cx - TILE_PX * 0.19, cy, spark, 0, Math.PI * 2);
  ctx.arc(cx + TILE_PX * 0.19, cy, spark, 0, Math.PI * 2);
  ctx.arc(cx, cy - TILE_PX * 0.19, spark, 0, Math.PI * 2);
  ctx.arc(cx, cy + TILE_PX * 0.19, spark, 0, Math.PI * 2);
  ctx.fill();
}

export class Game {
  constructor() {
    this.canvasW = GRID_W * TILE_PX;
    this.canvasH = GRID_H * TILE_PX;
    this.runTimeMs = 0;
    this.visualHits = [];
    this.gameOverAtMs = 0;
    this.reset({ mode: "solo", stage: 0 });
  }

  reset(options = {}) {
    this.gameMode = options.mode ?? "solo";
    this.stageIndex = options.stage ?? 0;
    this.bombs = [];
    this.powerUps = new Map();
    this.visualExplosions = [];
    this.visualHits = [];
    this.gameOverAtMs = 0;
    this.exitDoor = null;
    this.exitDoorOpen = false;
    this.status = "idle";
    this.input = { x: 0, y: 0, bomb: false };
    if (this.gameMode === "vsBot") {
      this.reloadVsBotArena();
    } else {
      this.reloadSoloStage();
    }
  }

  reloadSoloStage() {
    const cfg = getStageConfig(this.stageIndex);
    this.grid = Grid.createArena(cfg.blockChance);
    this.players = [new Player(0, 1, 1, "#2dd4bf", "human")];
    const player = this.players[0];
    const spawns = pickEnemySpawns(
      this.grid,
      cfg.enemyCount,
      player.cellX,
      player.cellY,
    );
    const reserved = [{ x: 1, y: 1 }, ...spawns];
    this.exitDoor = pickExitDoorCell(
      this.grid,
      reserved,
      player.cellX,
      player.cellY,
    );
    this.exitDoorOpen = false;
    this.enemies = spawns.map((s) => {
      const e = new Enemy(s.x, s.y);
      e.moveMinMs = cfg.enemyMinMs;
      e.moveMaxMs = cfg.enemyMaxMs;
      return e;
    });
    const t0 = performance.now();
    for (const e of this.enemies) {
      e.nextThinkMs = t0 + randBetween(200, 700);
    }
    this.bombs = [];
    this.powerUps.clear();
    this.visualExplosions = [];
    this.visualHits = [];
    this.gameOverAtMs = 0;
  }

  reloadVsBotArena() {
    this.grid = Grid.createArena();
    this.players = [
      new Player(0, 1, 1, "#2dd4bf", "human"),
      new Player(1, GRID_W - 2, GRID_H - 2, "#fb923c", "cpu"),
    ];
    this.players[1].cpuNextThinkMs = performance.now() + 400;
    this.enemies = [];
    this.exitDoor = null;
    this.exitDoorOpen = false;
    this.bombs = [];
    this.powerUps.clear();
    this.visualExplosions = [];
    this.visualHits = [];
    this.gameOverAtMs = 0;
  }

  setInputAxis(x, y) {
    this.input.x = x;
    this.input.y = y;
  }

  setBombPressed(v) {
    this.input.bomb = v;
  }

  tryPlaceBomb(player) {
    if (!player.alive) return;
    if (player.activeBombs >= player.maxBombs) return;
    const cells = player.tilesOccupied();
    let x = player.cellX;
    let y = player.cellY;
    const forward = cells.find((c) => c.x === player.toX && c.y === player.toY);
    if (forward) {
      x = forward.x;
      y = forward.y;
    }
    if (hasBombAt(this, x, y)) {
      const fallback = cells.find((c) => !hasBombAt(this, c.x, c.y));
      if (!fallback) return;
      x = fallback.x;
      y = fallback.y;
    }
    this.bombs.push(
      new Bomb(x, y, player.blastRange, player.id, BOMB_FUSE_MS),
    );
    player.activeBombs += 1;
  }

  pickupPowerUps(player) {
    if (!player.alive) return;
    for (const cell of player.tilesOccupied()) {
      const k = `${cell.x},${cell.y}`;
      const t = this.powerUps.get(k);
      if (!t) continue;
      this.powerUps.delete(k);
      if (t === PowerUpType.RANGE) player.blastRange += 1;
      if (t === PowerUpType.BOMB_COUNT) player.maxBombs += 1;
    }
  }

  tickCpuBomber(nowMs) {
    const bot = this.players[1];
    if (!bot?.alive || bot.role !== "cpu") return;
    if (!bot.isAnchored()) return;
    if (nowMs < bot.cpuNextThinkMs) return;
    bot.cpuNextThinkMs = nowMs + randBetween(360, 780);
    if (
      Math.random() < 0.13 &&
      bot.activeBombs < bot.maxBombs &&
      !hasBombAt(this, bot.cellX, bot.cellY)
    ) {
      this.tryPlaceBomb(bot);
    }
    const dirs = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ].sort(() => Math.random() - 0.5);
    for (const [dx, dy] of dirs) {
      tryStartPlayerMove(this, bot, dx, dy);
      if (!bot.isAnchored()) break;
    }
  }

  update(dt, nowMs) {
    if (this.status !== "running") return;

    this.runTimeMs += dt * 1000;

    for (const p of this.players) advanceEntityMove(p, dt);
    for (const e of this.enemies) advanceEntityMove(e, dt);

    tryStartPlayerMove(
      this,
      this.players[0],
      this.input.x,
      this.input.y,
    );

    if (this.input.bomb) {
      this.tryPlaceBomb(this.players[0]);
      this.input.bomb = false;
    }

    if (this.gameMode === "vsBot") {
      this.tickCpuBomber(nowMs);
    }

    for (const b of this.bombs) b.fuseLeftMs -= dt * 1000;

    const boom = chainExplodingBombKeys(this);
    if (boom.size > 0) detonateMarkedBombs(this, boom, nowMs);

    this.visualExplosions = this.visualExplosions.filter((v) => v.until > nowMs);
    this.visualHits = this.visualHits.filter((v) => v.until > nowMs);

    this.tickEnemies(nowMs);
    this.resolveEnemyPlayerContacts(nowMs);
    for (const p of this.players) this.pickupPowerUps(p);

    if (!this.players[0]?.alive) {
      if (nowMs < this.gameOverAtMs) return;
      this.status = "gameover";
      return;
    }

    if (this.gameMode === "vsBot") {
      const bot = this.players[1];
      if (bot && !bot.alive) this.status = "win";
      return;
    }

    const soloClear = this.enemies.every((e) => !e.alive);
    if (soloClear && this.exitDoor && !this.exitDoorOpen) {
      this.exitDoorOpen = true;
    }
    if (
      soloClear &&
      this.exitDoorOpen &&
      this.exitDoor &&
      this.players[0]?.alive &&
      this.players[0].isAnchored() &&
      this.players[0].cellX === this.exitDoor.x &&
      this.players[0].cellY === this.exitDoor.y
    ) {
      if (this.stageIndex < STAGE_COUNT - 1) {
        this.stageIndex += 1;
        this.reloadSoloStage();
      } else {
        this.status = "win";
      }
    }
  }

  resolveEnemyPlayerContacts(nowMs) {
    for (const p of this.players) {
      if (!p.alive) continue;
      for (const e of this.enemies) {
        if (!e.alive) continue;
        const pTiles = p.tilesOccupied();
        const eTiles = e.tilesOccupied();
        const sameCell = pTiles.some((pt) =>
          eTiles.some((et) => et.x === pt.x && et.y === pt.y),
        );
        if (sameCell) {
          const hitMs = 360;
          e.attackUntilMs = nowMs + hitMs;
          this.visualHits.push({
            x: p.renderX,
            y: p.renderY,
            until: nowMs + hitMs,
          });
          p.alive = false;
          if (p.id === 0) {
            this.gameOverAtMs = Math.max(this.gameOverAtMs, nowMs + hitMs);
          }
          break;
        }
      }
    }
  }

  tickEnemies(nowMs) {
    const dirs = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ];
    for (const e of this.enemies) {
      if (!e.alive) continue;
      if (nowMs < e.nextThinkMs) continue;
      const lo = e.moveMinMs ?? ENEMY_MOVE_MIN_MS;
      const hi = e.moveMaxMs ?? ENEMY_MOVE_MAX_MS;
      e.nextThinkMs = nowMs + randBetween(lo, hi);
      const order = [...dirs].sort(() => Math.random() - 0.5);
      for (const [dx, dy] of order) {
        if (tryStartEnemyMove(this, e, dx, dy)) break;
      }
    }
  }

  render(ctx, nowMs) {
    const t = nowMs ?? performance.now();
    ctx.clearRect(0, 0, this.canvasW, this.canvasH);
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        const px = x * TILE_PX;
        const py = y * TILE_PX;
        const t = this.grid.get(x, y);
        if (t === TileType.EMPTY) ctx.fillStyle = "#140f20";
        if (t === TileType.WALL) ctx.fillStyle = "#2d2640";
        if (t === TileType.BLOCK) ctx.fillStyle = "#5c3d28";
        ctx.fillRect(px, py, TILE_PX + 0.5, TILE_PX + 0.5);
      }
    }

    ctx.strokeStyle = "rgba(4, 8, 14, 0.72)";
    ctx.lineWidth = 2;
    ctx.lineCap = "square";
    ctx.lineJoin = "miter";
    for (let x = 0; x <= GRID_W; x++) {
      const px = x * TILE_PX;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, this.canvasH);
      ctx.stroke();
    }
    for (let y = 0; y <= GRID_H; y++) {
      const py = y * TILE_PX;
      ctx.beginPath();
      ctx.moveTo(0, py);
      ctx.lineTo(this.canvasW, py);
      ctx.stroke();
    }

    for (const [k, t] of this.powerUps) {
      const [sx, sy] = k.split(",").map(Number);
      const cx = sx * TILE_PX + TILE_PX / 2;
      const cy = sy * TILE_PX + TILE_PX / 2;
      if (t === PowerUpType.RANGE) drawPowerupRange(ctx, cx, cy, nowMs);
      else drawPowerupBombSlot(ctx, cx, cy, nowMs);
    }

    if (this.exitDoor) {
      const dx = this.exitDoor.x * TILE_PX + TILE_PX / 2;
      const dy = this.exitDoor.y * TILE_PX + TILE_PX / 2;
      drawExitDoor(ctx, dx, dy, this.exitDoorOpen, t);
    }

    for (const b of this.bombs) {
      const cx = b.x * TILE_PX + TILE_PX / 2;
      const cy = b.y * TILE_PX + TILE_PX / 2;
      const fuse01 = Math.max(0, Math.min(1, b.fuseLeftMs / BOMB_FUSE_MS));
      drawPlacedBomb(ctx, cx, cy, fuse01);
    }

    for (const v of this.visualExplosions) {
      const fade = Math.max(0, Math.min(1, (v.until - t) / EXPLOSION_MS));
      const age = 1 - fade;
      const flash = Math.exp(-age * 6);
      for (const c of v.cells) {
        drawExplosionCell(ctx, c.x, c.y, fade, flash);
      }
    }

    for (const p of this.players) {
      if (!p.alive) continue;
      const cx = p.renderX * TILE_PX + TILE_PX / 2;
      const cy = p.renderY * TILE_PX + TILE_PX / 2;
      if (p.role === "cpu") drawCpuBomber(ctx, cx, cy);
      else drawHumanPlayer(ctx, cx, cy, t, p);
    }

    for (const e of this.enemies) {
      if (!e.alive) continue;
      const cx = e.renderX * TILE_PX + TILE_PX / 2;
      const cy = e.renderY * TILE_PX + TILE_PX / 2;
      const attackLeftMs = (e.attackUntilMs ?? 0) - t;
      const attack01 = Math.max(0, Math.min(1, attackLeftMs / 220));
      drawEnemyMob(ctx, cx, cy, t, attack01, e.faceX, e.faceY);
    }

    for (const v of this.visualHits) {
      const fade = Math.max(0, Math.min(1, (v.until - t) / 220));
      const cx = v.x * TILE_PX + TILE_PX / 2;
      const cy = v.y * TILE_PX + TILE_PX / 2;
      drawContactHit(ctx, cx, cy, fade);
    }
  }
}

export const GameMode = Object.freeze({
  SOLO: "solo",
  VS_BOT: "vsBot",
});
