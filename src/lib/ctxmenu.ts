// Context-aware right-click menu. Shift + right click keeps the browser's own menu.
import { openPop, type PopItem } from './pop';
import { copy, toast, tr, download } from './ui';
import { store } from './search';

const I = {
  copy: 'M9 9h10v10H9zM5 15V5h10',
  cut: 'M6 6a2.5 2.5 0 1 0 0 .01M6 18a2.5 2.5 0 1 0 0 .01M8 7.5 20 18M8 16.5 20 6',
  paste: 'M9 4h6v3H9zM8 5H6v15h12V5h-2',
  all: 'M4 4h16v16H4zM8 8h8v8H8z',
  undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  clear: 'M6 6l12 12M18 6 6 18',
  open: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  star: 'm12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M20 20l-3.5-3.5',
  img: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15 9.5a1 1 0 1 0 0 .01',
  save: 'M12 4v11m0 0-4-4m4 4 4-4M5 20h14',
  back: 'M15 18l-6-6 6-6',
  fwd: 'M9 18l6-6-6-6',
  reload: 'M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5',
  theme: 'M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9',
  lang: 'M4 5h9M8.5 3v2M6 5c0 4 3 7 6.5 8M11 5c0 4-3 8-7 9M13 21l4-9 4 9M14.5 18h5',
  text: 'M5 6h14M5 12h14M5 18h9',
};

const editable = (t: Element | null) => t?.closest<HTMLElement>('textarea, input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]):not([type=button]):not([type=submit]), [contenteditable=""], [contenteditable=true]');

function insertText(el: HTMLInputElement | HTMLTextAreaElement, text: string) {
  const s = el.selectionStart ?? el.value.length, e = el.selectionEnd ?? el.value.length;
  el.setRangeText(text, s, e, 'end'); el.dispatchEvent(new Event('input', { bubbles: true }));
}

async function imageBlob(el: HTMLImageElement | HTMLCanvasElement): Promise<Blob | null> {
  if (el instanceof HTMLCanvasElement) return new Promise((r) => el.toBlob(r, 'image/png'));
  try {
    const c = document.createElement('canvas'); await el.decode().catch(() => {});
    c.width = el.naturalWidth; c.height = el.naturalHeight; c.getContext('2d')!.drawImage(el, 0, 0);
    return await new Promise((r) => c.toBlob(r, 'image/png'));
  } catch { return null; }
}

const pageSlug = () => location.pathname.replace(/^\/(en\/?)?/, '').replace(/\/$/, '');

function toggleFav(slug: string) {
  const btn = document.querySelector<HTMLButtonElement>(`[data-fav="${slug}"], [data-star="${slug}"]`);
  if (btn) return btn.click();
  const f = store.get('fav'), on = f.includes(slug);
  store.set('fav', on ? f.filter((x) => x !== slug) : [slug, ...f]);
  dispatchEvent(new Event('ftd:fav'));
  toast(on ? tr('Quitada de favoritas', 'Removed from favourites') : tr('Agregada a favoritas', 'Added to favourites'));
}

function openPalette(q = '') {
  document.querySelector<HTMLElement>('[data-open-palette]')?.click();
  const inp = document.getElementById('pal-q') as HTMLInputElement | null;
  if (inp && q) { inp.value = q; inp.dispatchEvent(new Event('input')); }
}

export function initContextMenu() {
  addEventListener('contextmenu', (e) => {
    if (e.shiftKey || e.defaultPrevented) return;
    const t = e.target as Element;
    if (t.closest('.pop, dialog[open] input')) return;
    const items: PopItem[] = [];
    const favs = store.get('fav');
    const selText = String(getSelection() ?? '').trim();

    const ed = editable(t);
    if (ed) {
      const f = ed as HTMLInputElement | HTMLTextAreaElement, isField = 'value' in f;
      const hasSel = isField ? f.selectionStart !== f.selectionEnd : !!selText;
      const ro = isField && (f.readOnly || f.disabled);
      if (!ro) items.push({ label: tr('Deshacer', 'Undo'), icon: I.undo, kbd: 'Ctrl Z', act: () => { f.focus(); document.execCommand('undo'); } });
      if (!ro) items.push({ label: tr('Cortar', 'Cut'), icon: I.cut, kbd: 'Ctrl X', disabled: !hasSel, act: () => { f.focus(); if (isField) { copy(f.value.slice(f.selectionStart!, f.selectionEnd!)); insertText(f, ''); } else document.execCommand('cut'); } });
      items.push({ label: tr('Copiar', 'Copy'), icon: I.copy, kbd: 'Ctrl C', disabled: !hasSel || (isField && f.type === 'password'), act: () => copy(isField ? f.value.slice(f.selectionStart!, f.selectionEnd!) : selText) });
      if (!ro) items.push({ label: tr('Pegar', 'Paste'), icon: I.paste, kbd: 'Ctrl V', act: async () => {
        f.focus();
        try { const txt = await navigator.clipboard.readText(); isField ? insertText(f, txt) : document.execCommand('insertText', false, txt); }
        catch { toast(tr('Usá Ctrl+V para pegar', 'Use Ctrl+V to paste')); }
      } });
      items.push({ label: tr('Seleccionar todo', 'Select all'), icon: I.all, kbd: 'Ctrl A', act: () => { f.focus(); isField ? f.select() : document.execCommand('selectAll'); } });
      if (isField && !ro && f.value) items.push({ sep: true }, { label: tr('Vaciar campo', 'Clear field'), icon: I.clear, danger: true, act: () => { f.focus(); f.select(); insertText(f, ''); } });
    } else {
      const a = t.closest<HTMLAnchorElement>('a[href]');
      const media = t.closest<HTMLImageElement | HTMLCanvasElement>('img, canvas');
      const block = t.closest<HTMLElement>('.out, pre, code, output, .big-out');
      if (selText) {
        items.push({ label: tr('Copiar', 'Copy'), icon: I.copy, kbd: 'Ctrl C', act: () => copy(selText) });
        const short = selText.length > 22 ? selText.slice(0, 22) + '…' : selText;
        items.push({ label: tr(`Buscar herramientas: «${short}»`, `Search tools: “${short}”`), icon: I.search, act: () => openPalette(selText.slice(0, 60)) });
      }
      if (a) {
        const url = new URL(a.href, location.href), internal = url.origin === location.origin;
        if (items.length) items.push({ sep: true });
        if (internal) items.push({ label: tr('Abrir', 'Open'), icon: I.fwd, act: () => (location.href = url.href) });
        items.push({ label: tr('Abrir en pestaña nueva', 'Open in new tab'), icon: I.open, act: () => open(url.href, '_blank', 'noopener') });
        items.push({ label: tr('Copiar enlace', 'Copy link'), icon: I.link, act: () => copy(url.href) });
        const slug = internal ? url.pathname.replace(/^\/(en\/?)?/, '') : '';
        if (slug && document.querySelector(`[data-slug="${slug}"]`)) items.push({ label: favs.includes(slug) ? tr('Quitar de favoritas', 'Remove from favourites') : tr('Agregar a favoritas', 'Add to favourites'), icon: I.star, act: () => toggleFav(slug) });
      }
      if (media && !(media instanceof HTMLImageElement && !media.complete)) {
        if (items.length) items.push({ sep: true });
        items.push({ label: tr('Copiar imagen', 'Copy image'), icon: I.img, act: async () => {
          const b = await imageBlob(media);
          try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': b! })]); toast(tr('Imagen copiada', 'Image copied')); } catch { toast(tr('No se pudo copiar', "Couldn't copy")); }
        } });
        items.push({ label: tr('Guardar imagen', 'Save image'), icon: I.save, act: async () => { const b = await imageBlob(media); if (b) download(b, 'fabrictd.png'); } });
      }
      if (block && !selText && block.innerText.trim()) {
        if (items.length) items.push({ sep: true });
        items.push({ label: tr('Copiar resultado', 'Copy result'), icon: I.text, act: () => copy(block.innerText.trim()) });
      }
    }

    // Page-level actions
    if (items.length) items.push({ sep: true });
    items.push(
      { label: tr('Atrás', 'Back'), icon: I.back, kbd: 'Alt ←', disabled: history.length < 2, act: () => history.back() },
      { label: tr('Recargar', 'Reload'), icon: I.reload, kbd: 'F5', act: () => location.reload() },
      { sep: true },
      { label: tr('Buscar herramientas', 'Search tools'), icon: I.search, kbd: 'Ctrl K', act: () => openPalette() },
    );
    const slug = pageSlug();
    if (slug && document.querySelector(`[data-fav="${slug}"]`)) items.push({ label: favs.includes(slug) ? tr('Quitar esta de favoritas', 'Unfavourite this tool') : tr('Agregar esta a favoritas', 'Favourite this tool'), icon: I.star, act: () => toggleFav(slug) });
    items.push(
      { label: tr('Copiar enlace de la página', 'Copy page link'), icon: I.link, act: () => copy(location.href) },
      { sep: true },
      { label: document.documentElement.dataset.theme === 'dark' ? tr('Tema claro', 'Light theme') : tr('Tema oscuro', 'Dark theme'), icon: I.theme, act: () => document.getElementById('theme')?.click() },
      { label: tr('English', 'Español'), icon: I.lang, act: () => document.querySelector<HTMLAnchorElement>('header a[hreflang]')?.click() },
    );

    e.preventDefault();
    openPop(items, { x: e.clientX, y: e.clientY }, { minWidth: 220, foot: tr('Shift + clic derecho: menú del navegador', 'Shift + right click: browser menu') });
  });
}
