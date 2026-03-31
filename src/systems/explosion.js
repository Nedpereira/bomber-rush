import { EXPLOSION_MS, PowerUpType, POWERUP_CHANCE } from "../config/constants.js";
import { TileType } from "../grid/TileType.js";
import { inBounds } from "../grid/Grid.js";

export function computeExplosionCells(grid, sx, sy, range) {
  const out = [];
  const push = (x, y) => out.push({ x, y });
  push(sx, sy);
  const dirs = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
  ];
  for (const [dx, dy] of dirs) {
    for (let i = 1; i <= range; i++) {
      const x = sx + dx * i;
      const y = sy + dy * i;
      if (!inBounds(x, y)) break;
      const t = grid.get(x, y);
      if (t === TileType.WALL) break;
      push(x, y);
      if (t === TileType.BLOCK) break;
    }
  }
  return out;
}

function keyPos(x, y) {
  return `${x},${y}`;
}

export function chainExplodingBombKeys(game) {
  const bombKey = (b) => keyPos(b.x, b.y);
  const exploding = new Set();
  for (const b of game.bombs) {
    if (b.fuseLeftMs <= 0) exploding.add(bombKey(b));
  }
  let changed = true;
  while (changed) {
    changed = false;
    const hitCells = new Set();
    for (const b of game.bombs) {
      if (!exploding.has(bombKey(b))) continue;
      for (const c of computeExplosionCells(game.grid, b.x, b.y, b.range)) {
        hitCells.add(keyPos(c.x, c.y));
      }
    }
    for (const b of game.bombs) {
      const k = bombKey(b);
      if (exploding.has(k)) continue;
      if (hitCells.has(k)) {
        exploding.add(k);
        changed = true;
      }
    }
  }
  return exploding;
}

export function unionExplosionCells(game, explodingKeys) {
  const cells = [];
  const seen = new Set();
  for (const b of game.bombs) {
    if (!explodingKeys.has(keyPos(b.x, b.y))) continue;
    for (const c of computeExplosionCells(game.grid, b.x, b.y, b.range)) {
      const k = keyPos(c.x, c.y);
      if (seen.has(k)) continue;
      seen.add(k);
      cells.push(c);
    }
  }
  return cells;
}

function applyCell(game, x, y) {
  const t = game.grid.get(x, y);
  if (t === TileType.BLOCK) {
    game.grid.set(x, y, TileType.EMPTY);
    const onExit =
      game.exitDoor && game.exitDoor.x === x && game.exitDoor.y === y;
    if (!onExit && Math.random() < POWERUP_CHANCE) {
      const roll = Math.random();
      const type =
        roll < 0.5 ? PowerUpType.RANGE : PowerUpType.BOMB_COUNT;
      game.powerUps.set(keyPos(x, y), type);
    }
  }
  for (const p of game.players) {
    if (!p.alive) continue;
    if (p.occupyCell(x, y)) p.alive = false;
  }
  for (const e of game.enemies) {
    if (!e.alive) continue;
    if (e.occupyCell(x, y)) e.alive = false;
  }
}

export function detonateMarkedBombs(game, explodingKeys, nowMs) {
  const cells = unionExplosionCells(game, explodingKeys);
  const before = new Map(game.bombs.map((b) => [keyPos(b.x, b.y), b]));
  game.bombs = game.bombs.filter((b) => !explodingKeys.has(keyPos(b.x, b.y)));

  for (const k of explodingKeys) {
    const b = before.get(k);
    if (b && b.ownerId != null) {
      const owner = game.players.find((p) => p.id === b.ownerId);
      if (owner) owner.activeBombs = Math.max(0, owner.activeBombs - 1);
    }
  }

  for (const c of cells) applyCell(game, c.x, c.y);

  game.visualExplosions.push({
    cells,
    until: nowMs + EXPLOSION_MS,
  });
}
