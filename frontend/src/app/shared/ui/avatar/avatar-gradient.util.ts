const PALETAS: readonly [string, string][] = [
  ['#6366F1', '#22D3EE'], // indigo → cyan
  ['#A855F7', '#EC4899'], // violet → pink
  ['#10B981', '#22D3EE'], // emerald → cyan
  ['#F59E0B', '#EF4444'], // amber → red
  ['#3B82F6', '#A855F7'], // blue → violet
];

function djb2(input: string): number {
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = ((h << 5) + h + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function gradientFromString(input: string): string {
  const idx = djb2(input) % PALETAS.length;
  const [a, b] = PALETAS[idx];
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

export function initialsFrom(input: string): string {
  const limpo = (input ?? '').trim();
  if (!limpo) return '?';
  const partes = limpo.split(/\s+/);
  if (partes.length === 1) return partes[0][0]!.toUpperCase();
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
}
