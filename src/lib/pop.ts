// One floating list used by custom selects and the context menu.
export type PopItem =
  | { label: string; icon?: string; kbd?: string; act?: () => void; selected?: boolean; disabled?: boolean; danger?: boolean }
  | { sep: true }
  | { head: string };

interface Opts { role?: 'menu' | 'listbox'; search?: boolean; minWidth?: number; foot?: string; returnFocus?: HTMLElement | null; onClose?: () => void; check?: boolean }

let current: { close: () => void } | null = null;
export const closePop = () => current?.close();

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

export function openPop(items: PopItem[], at: DOMRect | { x: number; y: number }, o: Opts = {}) {
  closePop();
  const pop = document.createElement('div');
  pop.className = 'pop'; pop.setAttribute('role', o.role || 'menu');
  if (o.minWidth) pop.style.minWidth = o.minWidth + 'px';
  let search: HTMLInputElement | null = null;
  if (o.search) { search = document.createElement('input'); search.type = 'search'; search.className = 'pop-search'; search.placeholder = document.documentElement.lang === 'es' ? 'Filtrar…' : 'Filter…'; pop.append(search); }
  const list = document.createElement('div'); list.className = 'pop-list'; pop.append(list);
  if (o.foot) pop.insertAdjacentHTML('beforeend', `<div class="pop-sep"></div><div class="pop-foot">${esc(o.foot)}</div>`);

  let btns: HTMLButtonElement[] = [], act = -1;
  const render = (q = '') => {
    const n = q.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
    list.innerHTML = ''; btns = [];
    let pendingHead: HTMLElement | null = null, lastSep = true;
    items.forEach((it) => {
      if ('sep' in it) { if (!lastSep && !n) { list.insertAdjacentHTML('beforeend', '<div class="pop-sep"></div>'); lastSep = true; } return; }
      if ('head' in it) { pendingHead = Object.assign(document.createElement('div'), { className: 'pop-h', textContent: it.head }); return; }
      if (n && !it.label.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').includes(n)) return;
      if (pendingHead) { list.append(pendingHead); pendingHead = null; }
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1;
      b.className = 'pop-item' + (it.danger ? ' danger' : '');
      b.setAttribute('role', o.role === 'listbox' ? 'option' : 'menuitem');
      if (it.selected) b.setAttribute('aria-selected', 'true');
      if (it.disabled) b.setAttribute('aria-disabled', 'true');
      const lead = o.check ? `<span class="ck">${it.selected ? CHECK : ''}</span>` : it.icon ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${it.icon}"/></svg>` : '';
      b.innerHTML = `${lead}<span>${esc(it.label)}</span>${it.kbd ? `<kbd>${esc(it.kbd)}</kbd>` : ''}`;
      b.addEventListener('click', () => { close(); it.act?.(); });
      b.addEventListener('pointermove', () => setAct(btns.indexOf(b)));
      list.append(b); btns.push(b); lastSep = false;
    });
    if (lastSep && list.lastElementChild?.classList.contains('pop-sep')) list.lastElementChild.remove();
    if (!btns.length) list.innerHTML = `<div class="pop-empty">${document.documentElement.lang === 'es' ? 'Sin resultados' : 'No results'}</div>`;
    const sel = btns.findIndex((b) => b.getAttribute('aria-selected') === 'true');
    setAct(n ? 0 : sel, true);
  };
  const setAct = (i: number, scroll = false) => {
    btns[act]?.classList.remove('act'); act = i; const b = btns[act];
    if (b) { b.classList.add('act'); if (scroll) b.scrollIntoView({ block: 'nearest' }); }
  };
  const move = (d: number) => {
    if (!btns.length) return; let i = act;
    for (let k = 0; k < btns.length; k++) { i = (i + d + btns.length) % btns.length; if (btns[i].getAttribute('aria-disabled') !== 'true') break; }
    setAct(i, true);
  };
  render();
  document.body.append(pop);

  // position
  const vw = innerWidth, vh = innerHeight, r = pop.getBoundingClientRect();
  let x: number, y: number;
  if ('width' in at) {
    pop.style.minWidth = Math.max(o.minWidth || 0, at.width) + 'px';
    const w = Math.max(r.width, at.width);
    x = Math.min(at.left, vw - w - 8); y = at.bottom + 4;
    if (y + r.height > vh - 8 && at.top - r.height - 4 > 8) { y = at.top - r.height - 4; pop.style.setProperty('--o', 'bottom'); }
  } else {
    x = at.x + r.width > vw - 8 ? Math.max(8, at.x - r.width) : at.x;
    y = at.y + r.height > vh - 8 ? Math.max(8, at.y - r.height) : at.y;
    pop.style.setProperty('--o', 'top left');
  }
  pop.style.left = Math.max(8, x) + 'px'; pop.style.top = Math.max(8, y) + 'px';

  let typed = '', typedT = 0;
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
    else if (e.key === 'Home' && !search) { e.preventDefault(); setAct(0, true); }
    else if (e.key === 'End' && !search) { e.preventDefault(); setAct(btns.length - 1, true); }
    else if (e.key === 'Enter' || (e.key === ' ' && !search)) { e.preventDefault(); btns[act]?.click(); }
    else if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); close(); }
    else if (!search && e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      clearTimeout(typedT); typed += e.key.toLowerCase(); typedT = window.setTimeout(() => (typed = ''), 600);
      const i = btns.findIndex((b) => b.textContent!.trim().toLowerCase().startsWith(typed)); if (i >= 0) setAct(i, true);
    }
  };
  const onDown = (e: PointerEvent) => { if (!pop.contains(e.target as Node)) close(false); };
  const onScroll = (e: Event) => { if (!pop.contains(e.target as Node)) close(false); };
  const onResize = () => close(false);
  function close(refocus = true) {
    if (!pop.isConnected) return;
    pop.remove(); current = null;
    removeEventListener('keydown', onKey, true); removeEventListener('pointerdown', onDown, true);
    removeEventListener('scroll', onScroll, true); removeEventListener('resize', onResize);
    if (refocus) o.returnFocus?.focus({ preventScroll: true });
    o.onClose?.();
  }
  addEventListener('keydown', onKey, true); addEventListener('pointerdown', onDown, true);
  addEventListener('scroll', onScroll, true); addEventListener('resize', onResize);
  if (search) { search.addEventListener('input', () => render(search!.value)); search.focus(); }
  current = { close: () => close(false) };
  return { close };
}
