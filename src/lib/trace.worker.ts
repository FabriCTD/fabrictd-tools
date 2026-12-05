import ImageTracer from 'imagetracerjs';
import { optimize } from 'svgo/browser';

self.onmessage = (e: MessageEvent<{ id: number; img: ImageData; opts: Record<string, unknown>; min: boolean }>) => {
  const { id, img, opts, min } = e.data;
  try {
    let svg: string = ImageTracer.imagedataToSVG(img, { ...opts, viewbox: true });
    // drop fully transparent layers ImageTracer emits for alpha backgrounds
    svg = svg.replace(/<path[^>]*opacity="0"[^>]*\/>/g, '');
    if (min) svg = optimize(svg, { multipass: true, floatPrecision: 1, plugins: ['preset-default'] }).data;
    (self as any).postMessage({ id, svg });
  } catch (err) { (self as any).postMessage({ id, error: String(err) }); }
};
