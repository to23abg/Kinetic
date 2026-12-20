class LowPassFilter {
  constructor(alpha) {
    this.y = 0;
    this.s = 0;
    this.initialized = false;
    this.alpha = alpha;
  }
  filter(val, alpha) {
    if (alpha !== undefined) this.alpha = alpha;
    if (!this.initialized) {
      this.initialized = true;
      this.y = val;
      this.s = val;
      return val;
    }
    const res = this.alpha * val + (1 - this.alpha) * this.s;
    this.y = val;
    this.s = res;
    return res;
  }
}

export class OneEuroFilter {
  constructor(freq = 30, minCutoff = 1.2, beta = 0.04, dCutoff = 1.0) {
    this.freq = freq;
    this.minCutoff = minCutoff;
    this.beta = beta;
    this.dCutoff = dCutoff;
    this.x = new LowPassFilter(this.computeAlpha(minCutoff));
    this.dx = new LowPassFilter(this.computeAlpha(dCutoff));
    this.lastTime = null;
  }
  computeAlpha(cutoff) {
    const te = 1.0 / this.freq;
    const tau = 1.0 / (2 * Math.PI * cutoff);
    return 1.0 / (1.0 + tau / te);
  }
  filter(val, timeSec) {
    if (this.lastTime !== null && timeSec > this.lastTime) {
      this.freq = 1.0 / (timeSec - this.lastTime);
    }
    this.lastTime = timeSec;
    const dVal = this.x.initialized ? (val - this.x.y) * this.freq : 0;
    const edVal = this.dx.filter(dVal, this.computeAlpha(this.dCutoff));
    const cutoff = this.minCutoff + this.beta * Math.abs(edVal);
    return this.x.filter(val, this.computeAlpha(cutoff));
  }
}

export class SkeletonSmoother {
  constructor(fps = 30) {
    this.filters = Array.from({ length: 33 }, () => ({
      x: new OneEuroFilter(fps),
      y: new OneEuroFilter(fps),
      z: new OneEuroFilter(fps)
    }));
  }
  smoothFrame(landmarks, timeSec) {
    return landmarks.map((lm, i) => ({
      x: this.filters[i].x.filter(lm.x, timeSec),
      y: this.filters[i].y.filter(lm.y, timeSec),
      z: this.filters[i].z.filter(lm.z, timeSec),
      visibility: lm.visibility ?? 1.0
    }));
  }
}