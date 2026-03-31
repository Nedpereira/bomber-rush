export const TILE_PX = 48;

export const DIFFICULTY_LEVEL = 1;

export const GRID_W = 10;
export const GRID_H = 10;

export const PLAYER_MOVE_SEC = 0.14;
export const BOMB_FUSE_MS = 2600;
export const EXPLOSION_MS = 420;

export const INITIAL_BLAST_RANGE = 2;
export const MAX_BOMBS_PLACE = 1;

export const ENEMY_MOVE_MIN_MS = 450;
export const ENEMY_MOVE_MAX_MS = 1100;

export const BLOCK_CHANCE = Math.min(0.52, 0.1 + DIFFICULTY_LEVEL * 0.06);

export const POWERUP_CHANCE = 0.35;

export const PowerUpType = Object.freeze({
  RANGE: "range",
  BOMB_COUNT: "bombCount",
});
