import { inBounds } from "../grid/Grid.js";
import { TileType } from "../grid/TileType.js";

export function hasBombAt(game, x, y) {
  return game.bombs.some((b) => b.x === x && b.y === y);
}

export function enemyBlocksCell(game, x, y) {
  return game.enemies.some((e) => e.alive && e.occupyCell(x, y));
}

export function playerBlocksCell(game, x, y, exceptId = null) {
  return game.players.some(
    (p) => p.alive && p.id !== exceptId && p.occupyCell(x, y),
  );
}

function exitDoorBlocks(game, x, y) {
  const d = game.exitDoor;
  return Boolean(d && !game.exitDoorOpen && d.x === x && d.y === y);
}

export function playerCanEnterCell(game, player, x, y) {
  if (!inBounds(x, y) || game.grid.get(x, y) !== TileType.EMPTY) return false;
  if (exitDoorBlocks(game, x, y)) return false;
  if (hasBombAt(game, x, y)) return false;
  if (enemyBlocksCell(game, x, y)) return false;
  if (playerBlocksCell(game, x, y, player.id)) return false;
  return true;
}

export function enemyCanEnterCell(game, enemy, x, y) {
  if (!inBounds(x, y) || game.grid.get(x, y) !== TileType.EMPTY) return false;
  if (exitDoorBlocks(game, x, y)) return false;
  if (hasBombAt(game, x, y)) return false;
  if (
    game.enemies.some((e) => e !== enemy && e.alive && e.occupyCell(x, y))
  )
    return false;
  return true;
}
