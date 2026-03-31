import {
  ENEMY_MOVE_MAX_MS,
  ENEMY_MOVE_MIN_MS,
} from "../config/constants.js";

export const STAGE_COUNT = 20;

/**
 * Dificuldade sobe em linha do índice 0 → 19:
 * - Mais caixas (mapa mais cheio)
 * - Mais inimigos (até 10)
 * - Inimigos mais rápidos (menos ms entre movimentos)
 */
export function getStageConfig(stageIndex) {
  const i = Math.max(0, Math.min(STAGE_COUNT - 1, stageIndex));
  const n = Math.max(1, STAGE_COUNT - 1);
  const t = i / n;

  return {
    blockChance: Math.min(0.6, 0.34 + t * 0.24),
    enemyCount: Math.min(10, 2 + Math.floor(t * 10.999)),
    enemyMinMs: Math.max(200, Math.round(ENEMY_MOVE_MIN_MS - t * 250)),
    enemyMaxMs: Math.max(360, Math.round(ENEMY_MOVE_MAX_MS - t * 740)),
  };
}
