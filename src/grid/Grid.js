import { BLOCK_CHANCE, GRID_H, GRID_W } from "../config/constants.js";
import { TileType } from "./TileType.js";

function inBounds(x, y) {
  return x >= 0 && y >= 0 && x < GRID_W && y < GRID_H;
}

export class Grid {
  constructor() {
    this.cells = Array.from({ length: GRID_H }, () =>
      Array.from({ length: GRID_W }, () => TileType.EMPTY),
    );
  }

  static createArena(blockChance = BLOCK_CHANCE) {
    const g = new Grid();
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        const edge = x === 0 || y === 0 || x === GRID_W - 1 || y === GRID_H - 1;
        if (edge) {
          g.cells[y][x] = TileType.WALL;
          continue;
        }
        if (x % 2 === 0 && y % 2 === 0) {
          g.cells[y][x] = TileType.WALL;
        }
      }
    }
    for (let y = 1; y < GRID_H - 1; y++) {
      for (let x = 1; x < GRID_W - 1; x++) {
        if (g.cells[y][x] !== TileType.EMPTY) continue;
        if (Math.random() < blockChance) g.cells[y][x] = TileType.BLOCK;
      }
    }
    g.clearSpawnRing(1, 1, 2);
    g.clearSpawnRing(GRID_W - 2, 1, 2);
    g.clearSpawnRing(1, GRID_H - 2, 2);
    g.clearSpawnRing(GRID_W - 2, GRID_H - 2, 2);
    return g;
  }

  clearSpawnRing(cx, cy, r) {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        if (!inBounds(x, y)) continue;
        if (this.cells[y][x] === TileType.BLOCK) this.cells[y][x] = TileType.EMPTY;
      }
    }
  }

  get(x, y) {
    return this.cells[y][x];
  }

  set(x, y, t) {
    this.cells[y][x] = t;
  }

  isSolidTile(x, y) {
    const t = this.get(x, y);
    return t === TileType.WALL || t === TileType.BLOCK;
  }

  isWalkableTile(x, y) {
    return inBounds(x, y) && this.get(x, y) === TileType.EMPTY;
  }
}

export { inBounds };
