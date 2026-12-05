// Upgrades native form controls to the site's own look, keeping the native
// element as the source of truth so tool code (value, events, persist) is unchanged.
import { openPop, type PopItem } from './pop';

const CHEV = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const UP = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 6.5 5 3.5l3 3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DOWN = '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5l3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** Call `cb` whenever code assigns value/selectedIndex on this element. */
function watchValue(el: HTMLElement, cb: () => void) {
  const proto = Object.getPrototypeOf(el);
  for (const k of ['value', 'selectedIndex', 'valueAsNumber']) {
    const d = Object.getOwnPropertyDescriptor(proto, k);
    if (!d?.set) continue;
    Object.defineProperty(el, k, { configurable: true, get() { return d.get!.call(this); }, set(v) { d.set!.call(this, v); cb(); } });
  }
}
const fire = (el: HTMLElement) => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
function wrapLike(el: HTMLElement, cls: string) {
  const w = document.createElement('span'); w.className = cls;
  // inline sizing belongs to the wrapper now
  for (const p of ['width', 'maxWidth', 'minWidth', 'flex', 'alignSelf'] as const) if (el.style[p]) { w.style[p] = el.style[p]; el.style[p] = ''; }
  el.before(w); w.append(el); return w;
}

function enhanceSelect(sel: HTMLSelectElement) {
  if (sel.multiple || sel.size > 1 || sel.dataset.native !== undefined) return;
  const wrap = wrapLike(sel, 'sel');
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'sel-btn';
  btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = `<span></span>${CHEV}`;
  const lbl = sel.closest('label'); if (lbl) { const t = [...lbl.childNodes].find((n) => n.nodeType === 3 && n.textContent!.trim()) ?? lbl.querySelector('span'); if (t) btn.setAttribute('aria-label', t.textContent!.trim()); }
  sel.classList.add('sel-native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
  wrap.append(btn);
  const refresh = () => { btn.firstElementChild!.textContent = sel.selectedOptions[0]?.textContent?.trim() ?? ''; btn.disabled = sel.disabled; };
  watchValue(sel, refresh); sel.addEventListener('change', refresh); sel.addEventListener('input', refresh);
  new MutationObserver(refresh).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
  refresh();
  // Clicking the label text should open the menu, not focus the hidden select.
  lbl?.addEventListener('click', (e) => { if (!wrap.contains(e.target as Node)) { e.preventDefault(); btn.focus(); } });

  const open = () => {
    const items: PopItem[] = [];
    for (const node of sel.children) {
      if (node instanceof HTMLOptGroupElement) { items.push({ head: node.label }); [...node.children].forEach((op) => add(op as HTMLOptionElement)); }
      else add(node as HTMLOptionElement);
    }
    function add(op: HTMLOptionElement) {
      if (op.hidden) return;
      items.push({ label: op.textContent!.trim(), selected: op.selected, disabled: op.disabled, act: () => { if (sel.value !== op.value) { sel.value = op.value; fire(sel); } } });
    }
    btn.setAttribute('aria-expanded', 'true');
    openPop(items, btn.getBoundingClientRect(), { role: 'listbox', check: true, search: sel.options.length > 12, returnFocus: btn, onClose: () => btn.setAttribute('aria-expanded', 'false') });
  };
  btn.addEventListener('click', () => (btn.getAttribute('aria-expanded') === 'true' ? null : open()));
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.altKey) return open();
      const ops = [...sel.options].filter((o) => !o.disabled && !o.hidden), i = ops.findIndex((o) => o.selected);
      const n = ops[Math.min(ops.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))];
      if (n && !n.selected) { sel.value = n.value; fire(sel); }
    }
  });
}

function enhanceNumber(inp: HTMLInputElement) {
  if (inp.dataset.native !== undefined) return;
  const wrap = wrapLike(inp, 'num');
  const steps = document.createElement('span'); steps.className = 'num-steps';
  steps.innerHTML = `<button type="button" tabindex="-1" aria-hidden="true">${UP}</button><button type="button" tabindex="-1" aria-hidden="true">${DOWN}</button>`;
  wrap.append(steps);
  const [up, down] = steps.querySelectorAll('button');
  const bump = (d: 1 | -1) => {
    if (inp.disabled || inp.readOnly) return;
    if (inp.value === '') inp.value = inp.min || '0';
    else try { d > 0 ? inp.stepUp() : inp.stepDown(); } catch { inp.value = String((+inp.value || 0) + d); }
    fire(inp);
  };
  for (const [b, d] of [[up, 1], [down, -1]] as const) {
    let t = 0, iv = 0;
    const stop = () => { clearTimeout(t); clearInterval(iv); };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); inp.focus({ preventScroll: true }); bump(d); t = window.setTimeout(() => (iv = window.setInterval(() => bump(d), 55)), 380); });
    b.addEventListener('pointerup', stop); b.addEventListener('pointerleave', stop); b.addEventListener('pointercancel', stop);
  }
}

function enhanceRange(r: HTMLInputElement) {
  const upd = () => { const min = +r.min || 0, max = r.max === '' ? 100 : +r.max; r.style.setProperty('--p', ((+r.value - min) / (max - min || 1)) * 100 + '%'); };
  watchValue(r, upd); r.addEventListener('input', upd);
  new MutationObserver(upd).observe(r, { attributes: true, attributeFilter: ['min', 'max'] });
  upd();
}

export function enhance(root: ParentNode = document) {
  root.querySelectorAll<HTMLSelectElement>('select:not([data-enh])').forEach((s) => { s.dataset.enh = ''; enhanceSelect(s); });
  root.querySelectorAll<HTMLInputElement>('input[type=number]:not([data-enh])').forEach((s) => { s.dataset.enh = ''; enhanceNumber(s); });
  root.querySelectorAll<HTMLInputElement>('input[type=range]:not([data-enh])').forEach((s) => { s.dataset.enh = ''; enhanceRange(s); });
}

export function autoEnhance() {
  enhance();
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) if (n instanceof Element && (n.matches('select, input') || n.querySelector('select, input'))) { enhance(n.parentNode ?? document); return; }
  }).observe(document.body, { childList: true, subtree: true });
}
