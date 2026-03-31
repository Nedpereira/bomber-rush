export class Bomb {
  constructor(x, y, range, ownerId, fuseMs) {
    this.x = x;
    this.y = y;
    this.range = range;
    this.ownerId = ownerId;
    this.fuseLeftMs = fuseMs;
  }
}
