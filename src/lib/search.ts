export interface Item { slug: string; name: string; desc: string; cat: string; catName: string; kw: string; url: string }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function search(items: Item[], q: string): Item[] {
  const terms = norm(q).split(/\s+/).filter(Boolean);
  if (!terms.length) return items;
  const scored: [number, Item][] = [];
  for (const it of items) {
    const name = norm(it.name);
    const hay = `${name} ${norm(it.desc)} ${norm(it.catName)} ${norm(it.kw)} ${it.slug}`;
    if (!terms.every((t) => hay.includes(t))) continue;
    let s = 0;
    for (const t of terms) {
      if (name.startsWith(t)) s += 6;
      else if (new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(name)) s += 4;
      else if (name.includes(t)) s += 2;
    }
    scored.push([s, it]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

export const store = {
  get: (k: string): string[] => { try { return JSON.parse(localStorage.getItem('ftd:' + k) || '[]'); } catch { return []; } },
  set: (k: string, v: string[]) => localStorage.setItem('ftd:' + k, JSON.stringify(v)),
};
