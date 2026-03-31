import { INITIAL_BLAST_RANGE, MAX_BOMBS_PLACE } from "../config/constants.js";

export class Player {
  constructor(id, cellX, cellY, color, role = "human") {
    this.id = id;
    this.cellX = cellX;
    this.cellY = cellY;
    this.toX = cellX;
    this.toY = cellY;
    this.progress = 1;
    this.faceX = 0;
    this.faceY = 1;
    this.color = color;
    this.role = role;
    this.cpuNextThinkMs = 0;
    this.alive = true;
    this.blastRange = INITIAL_BLAST_RANGE;
    this.maxBombs = MAX_BOMBS_PLACE;
    this.activeBombs = 0;
  }

  get renderX() {
    return this.cellX + (this.toX - this.cellX) * this.progress;
  }

  get renderY() {
    return this.cellY + (this.toY - this.cellY) * this.progress;
  }

  isAnchored() {
    return this.progress >= 1;
  }

  tilesOccupied() {
    if (this.progress >= 1)
      return [{ x: this.cellX, y: this.cellY }];
    return [
      { x: this.cellX, y: this.cellY },
      { x: this.toX, y: this.toY },
    ];
 }

  occupyCell(x, y) {
    return this.tilesOccupied().some((t) => t.x === x && t.y === y);
  }
}
