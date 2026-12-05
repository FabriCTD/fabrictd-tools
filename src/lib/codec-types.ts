export type Fmt = 'jpeg' | 'webp' | 'avif' | 'jxl' | 'png' | 'gif' | 'bmp' | 'ico' | 'tiff' | 'qoi' | 'ppm';
export interface CodecRequest {
  id: number;
  op: 'decode' | 'encode';
  buf?: ArrayBuffer; type?: string; image?: ImageData;
  fmt?: Fmt; opts?: Record<string, any>;
  resize?: { width: number; height: number; method: string; fit?: 'stretch' | 'contain' | 'cover'; bg?: string };
  transform?: { rotate?: number; flipH?: boolean; flipV?: boolean };
}
export interface CodecResponse { id: number; error?: string; image?: ImageData; buf?: ArrayBuffer; width?: number; height?: number; view?: ImageData }
export const FMT: Record<Fmt, { ext: string; mime: string; label: string }> = {
  jpeg: { ext: 'jpg', mime: 'image/jpeg', label: 'JPG' },
  webp: { ext: 'webp', mime: 'image/webp', label: 'WebP' },
  avif: { ext: 'avif', mime: 'image/avif', label: 'AVIF' },
  jxl: { ext: 'jxl', mime: 'image/jxl', label: 'JPEG XL' },
  png: { ext: 'png', mime: 'image/png', label: 'PNG' },
  gif: { ext: 'gif', mime: 'image/gif', label: 'GIF' },
  bmp: { ext: 'bmp', mime: 'image/bmp', label: 'BMP' },
  ico: { ext: 'ico', mime: 'image/x-icon', label: 'ICO' },
  tiff: { ext: 'tiff', mime: 'image/tiff', label: 'TIFF' },
  qoi: { ext: 'qoi', mime: 'image/qoi', label: 'QOI' },
  ppm: { ext: 'ppm', mime: 'image/x-portable-pixmap', label: 'PPM' },
};
