import { tr } from './ui';

/** Human summary of entropy bits; assumes 1e10 guesses/s offline attack. */
export function entropyInfo(bits: number) {
  const secs = Math.pow(2, bits) / 2 / 1e10;
  const label = bits < 40 ? tr('Muy débil', 'Very weak') : bits < 60 ? tr('Débil', 'Weak') : bits < 80 ? tr('Buena', 'Good') : bits < 100 ? tr('Fuerte', 'Strong') : tr('Muy fuerte', 'Very strong');
  const color = bits < 40 ? 'var(--bad)' : bits < 60 ? '#e0a020' : bits < 80 ? '#9bbf2a' : 'var(--ok)';
  return { bits, label, color, time: humanTime(secs) };
}

export function humanTime(s: number): string {
  if (s < 1) return tr('instantáneo', 'instant');
  const u: [number, string, string][] = [
    [31536000e9, 'mil millones de años', 'billion years'], [31536000e6, 'millones de años', 'million years'],
    [31536000e3, 'mil años', 'thousand years'], [31536000, 'años', 'years'], [86400, 'días', 'days'],
    [3600, 'horas', 'hours'], [60, 'minutos', 'minutes'], [1, 'segundos', 'seconds'],
  ];
  if (s > 31536000e12) return tr('más que la edad del universo', 'longer than the age of the universe');
  for (const [v, es, en] of u) if (s >= v) return `${Math.round(s / v).toLocaleString()} ${tr(es, en)}`;
  return '';
}
