// Shared client helpers for tools.
export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll(sel)] as T[];
export const isEs = () => document.documentElement.lang === 'es';
export const tr = (es: string, en: string) => (isEs() ? es : en);

export function toast(msg: string) {
  let el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.setAttribute('role', 'status'); document.body.append(el); }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout((el as any)._t);
  (el as any)._t = setTimeout(() => el!.classList.remove('show'), 1400);
}

export async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    document.body.append(ta); ta.select(); document.execCommand('copy'); ta.remove();
  }
  toast(tr('Copiado', 'Copied'));
}

export function download(data: Blob | string, filename: string, type = 'text/plain') {
  const blob = typeof data === 'string' ? new Blob([data], { type }) : data;
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Any element with data-copy="#selector" copies that element's value/text. */
export function wireCopy(root: ParentNode = document) {
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-copy]');
    if (!b) return;
    const target = document.querySelector<HTMLElement>(b.dataset.copy!);
    if (!target) return;
    const v = 'value' in target ? (target as HTMLInputElement).value : target.innerText;
    if (v) copy(v);
  });
}

/** Segmented control: buttons with data-value inside .seg[data-name]. */
export function seg(el: HTMLElement, onChange: (v: string) => void) {
  const btns = $$<HTMLButtonElement>('button', el);
  const set = (v: string) => { btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v))); onChange(v); };
  btns.forEach((b) => b.addEventListener('click', () => set(b.dataset.value!)));
  return { set, get: () => btns.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.value ?? '' };
}

/** Make an element a file drop zone + click-to-pick. */
export function dropzone(zone: HTMLElement, input: HTMLInputElement, onFiles: (f: File[]) => void) {
  zone.addEventListener('click', () => input.click());
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
  input.addEventListener('change', () => { if (input.files?.length) onFiles([...input.files]); input.value = ''; });
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('over'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('over'));
  zone.addEventListener('drop', (e) => {
    e.preventDefault(); zone.classList.remove('over');
    if (e.dataTransfer?.files.length) onFiles([...e.dataTransfer.files]);
  });
}

/** Persist simple form state per tool in localStorage. */
export function persist(key: string, els: (HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement)[]) {
  const k = 'ftd:' + key;
  try {
    const saved = JSON.parse(localStorage.getItem(k) || '{}');
    els.forEach((el) => {
      if (!(el.id in saved)) return;
      if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio')) el.checked = saved[el.id];
      else el.value = saved[el.id];
    });
  } catch {}
  const save = () => {
    const o: Record<string, unknown> = {};
    els.forEach((el) => { o[el.id] = el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value; });
    localStorage.setItem(k, JSON.stringify(o));
  };
  els.forEach((el) => el.addEventListener('input', save));
}

export const rand = (n: number) => { // unbiased int in [0, n)
  const max = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  let x: number;
  do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= max);
  return x % n;
};

export const fmtBytes = (b: number) => {
  const u = ['B', 'KB', 'MB', 'GB'];
  let i = 0; while (b >= 1024 && i < u.length - 1) { b /= 1024; i++; }
  return `${b.toFixed(i ? 1 : 0)} ${u[i]}`;
};
