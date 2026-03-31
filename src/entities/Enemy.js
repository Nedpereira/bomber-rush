export class Enemy {
  constructor(cellX, cellY) {
    this.cellX = cellX;
    this.cellY = cellY;
    this.toX = cellX;
    this.toY = cellY;
    this.progress = 1;
    this.nextThinkMs = 0;
    this.alive = true;
    this.faceX = 0;
    this.faceY = 1;
    this.moveMinMs = null;
    this.moveMaxMs = null;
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
