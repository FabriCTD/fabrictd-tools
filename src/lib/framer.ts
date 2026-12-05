// Pan & zoom an image inside a fixed-aspect frame (like cropping a profile photo).
export interface FramerOpts { aspect: number; fit?: 'cover' | 'contain'; overlay?: (x: CanvasRenderingContext2D, w: number, h: number) => void; bg?: string | null; onChange?: () => void }

export class Framer {
  img: CanvasImageSource | null = null; iw = 0; ih = 0;
  zoom = 1; fx = 0; fy = 0; rot = 0;
  cv: HTMLCanvasElement; o: FramerOpts;
  constructor(public host: HTMLElement, o: FramerOpts) {
    this.o = { fit: 'cover', bg: null, ...o };
    this.cv = document.createElement('canvas'); this.cv.className = 'framer';
    host.append(this.cv);
    new ResizeObserver(() => this.draw()).observe(host);
    this.bind();
  }
  set(img: CanvasImageSource, w: number, h: number) { this.img = img; this.iw = w; this.ih = h; this.zoom = 1; this.fx = this.fy = 0; this.draw(); }
  setAspect(a: number) { this.o.aspect = a; this.clamp(); this.draw(); }
  setZoom(z: number) { this.zoom = Math.max(this.o.fit === 'contain' ? 0.1 : 1, Math.min(10, z)); this.clamp(); this.draw(); this.o.onChange?.(); }
  private dims() { const r = this.rot % 180 !== 0; return r ? [this.ih, this.iw] : [this.iw, this.ih]; }
  private scale(W: number, H: number) { const [iw, ih] = this.dims(); const f = this.o.fit === 'contain' ? Math.min : Math.max; return f(W / iw, H / ih) * this.zoom; }
  private clamp() {
    if (this.o.fit !== 'cover' || !this.img) return;
    const W = 1000, H = W / this.o.aspect, s = this.scale(W, H), [iw, ih] = this.dims();
    const mx = Math.max(0, (iw * s - W) / 2 / W), my = Math.max(0, (ih * s - H) / 2 / W);
    this.fx = Math.max(-mx, Math.min(mx, this.fx)); this.fy = Math.max(-my, Math.min(my, this.fy));
  }
  paint(x: CanvasRenderingContext2D, W: number, H: number) {
    if (this.o.bg) { x.fillStyle = this.o.bg; x.fillRect(0, 0, W, H); }
    if (!this.img) return;
    const s = this.scale(W, H);
    x.save(); x.translate(W / 2 + this.fx * W, H / 2 + this.fy * W); x.rotate((this.rot * Math.PI) / 180);
    x.imageSmoothingQuality = 'high';
    x.drawImage(this.img, (-this.iw * s) / 2, (-this.ih * s) / 2, this.iw * s, this.ih * s);
    x.restore();
  }
  draw() {
    const r = this.host.getBoundingClientRect(); if (!r.width) return;
    const dpr = devicePixelRatio || 1, w = r.width, h = Math.min(w / this.o.aspect, innerHeight * 0.7), ww = h * this.o.aspect;
    this.cv.style.width = ww + 'px'; this.cv.style.height = h + 'px';
    this.cv.width = Math.round(ww * dpr); this.cv.height = Math.round(h * dpr);
    const x = this.cv.getContext('2d')!; x.clearRect(0, 0, this.cv.width, this.cv.height);
    this.paint(x, this.cv.width, this.cv.height);
    this.o.overlay?.(x, this.cv.width, this.cv.height);
  }
  /** Render the framed result at an exact output size. */
  render(W: number, H: number) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    this.paint(c.getContext('2d')!, W, H); return c;
  }
  private bind() {
    const cv = this.cv; cv.style.touchAction = 'none'; cv.style.cursor = 'grab';
    const pts = new Map<number, { x: number; y: number }>(); let last = 0;
    cv.addEventListener('pointerdown', (e) => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.style.cursor = 'grabbing'; if (pts.size === 2) { const [a, b] = [...pts.values()]; last = Math.hypot(a.x - b.x, a.y - b.y); } });
    cv.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) return;
      const W = cv.getBoundingClientRect().width;
      if (pts.size === 1) { this.fx += (e.clientX - p.x) / W; this.fy += (e.clientY - p.y) / W; }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); this.zoom *= d / (last || d); last = d; this.setZoom(this.zoom); return; }
      this.clamp(); this.draw(); this.o.onChange?.();
    });
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); cv.style.cursor = 'grab'; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); this.setZoom(this.zoom * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  }
}
