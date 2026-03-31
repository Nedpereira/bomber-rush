import { PLAYER_MOVE_SEC } from "../config/constants.js";
import { enemyCanEnterCell, playerCanEnterCell } from "./collision.js";

export function advanceEntityMove(entity, dt, moveSec = PLAYER_MOVE_SEC) {
  if (entity.progress < 1) {
    entity.progress = Math.min(1, entity.progress + dt / moveSec);
    if (entity.progress >= 1) {
      entity.cellX = entity.toX;
      entity.cellY = entity.toY;
    }
  }
}

export function tryStartPlayerMove(game, player, dx, dy) {
  if (!player.alive || !player.isAnchored()) return;
  if (dx === 0 && dy === 0) return;
  player.faceX = dx;
  player.faceY = dy;
  const nx = player.cellX + dx;
  const ny = player.cellY + dy;
  if (!playerCanEnterCell(game, player, nx, ny)) return;
  player.toX = nx;
  player.toY = ny;
  player.progress = 0;
}

export function tryStartEnemyMove(game, enemy, dx, dy) {
  if (!enemy.alive || !enemy.isAnchored()) return false;
  if (dx === 0 && dy === 0) return false;
  const nx = enemy.cellX + dx;
  const ny = enemy.cellY + dy;
  if (!enemyCanEnterCell(game, enemy, nx, ny)) return false;
  enemy.faceX = dx;
  enemy.faceY = dy;
  enemy.toX = nx;
  enemy.toY = ny;
  enemy.progress = 0;
  return true;
}
