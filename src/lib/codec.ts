// Main-thread side of the codec worker: promise API, cancellable preview lane and a small pool.
import type { CodecRequest, CodecResponse } from './codec-types';
export * from './codec-types';

type Pending = { res: (r: CodecResponse) => void; rej: (e: Error) => void };
const spawn = () => new Worker(new URL('./codec.worker.ts', import.meta.url), { type: 'module' });

export class CodecLane {
  private w: Worker | null = null; private seq = 0; private pending = new Map<number, Pending>();
  private boot() {
    const w = spawn();
    w.onmessage = (e: MessageEvent<CodecResponse>) => {
      const p = this.pending.get(e.data.id); if (!p) return; this.pending.delete(e.data.id);
      e.data.error ? p.rej(new Error(e.data.error)) : p.res(e.data);
    };
    w.onerror = (e) => { this.pending.forEach((p) => p.rej(new Error(e.message || 'worker error'))); this.pending.clear(); };
    return (this.w = w);
  }
  get busy() { return this.pending.size > 0; }
  run(q: Omit<CodecRequest, 'id'>, transfer: Transferable[] = []): Promise<CodecResponse> {
    const w = this.w ?? this.boot(), id = ++this.seq;
    return new Promise((res, rej) => { this.pending.set(id, { res, rej }); w.postMessage({ ...q, id }, transfer); });
  }
  /** Kill whatever is running (WASM can't be interrupted otherwise). */
  cancel() { if (!this.busy) return; this.w?.terminate(); this.w = null; this.pending.forEach((p) => p.rej(new Error('cancelled'))); this.pending.clear(); }
}

export class CodecPool {
  private lanes: CodecLane[]; private queue: (() => void)[] = []; private free: CodecLane[];
  constructor(n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1))) { this.lanes = Array.from({ length: n }, () => new CodecLane()); this.free = [...this.lanes]; }
  async run(q: Omit<CodecRequest, 'id'>, transfer: Transferable[] = []) {
    const lane = this.free.pop() ?? (await new Promise<CodecLane>((r) => this.queue.push(() => r(this.free.pop()!))));
    try { return await lane.run(q, transfer); } finally { this.free.push(lane); this.queue.shift()?.(); }
  }
}

export async function toBitmapSource(r: CodecResponse, mime: string): Promise<CanvasImageSource> {
  if (r.view) { const c = new OffscreenCanvas(r.view.width, r.view.height); c.getContext('2d')!.putImageData(r.view, 0, 0); return c; }
  return createImageBitmap(new Blob([r.buf!], { type: mime }));
}
