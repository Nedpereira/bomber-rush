export class GameLoop {
  constructor(update, render) {
    this.update = update;
    this.render = render;
    this._rt = 0;
    this._raf = 0;
    this.running = false;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._rt = performance.now();
    const tick = (now) => {
      if (!this.running) return;
      const dt = Math.min(0.05, (now - this._rt) / 1000);
      this._rt = now;
      this.update(dt, now);
      this.render(now);
      this._raf = requestAnimationFrame(tick);
    };
    this._raf = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this._raf);
  }
}
