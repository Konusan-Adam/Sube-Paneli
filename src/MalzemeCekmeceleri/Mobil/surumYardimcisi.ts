export const VARSAYILAN_GITHUB_REPO = 'Konusan-Adam/Sube-Paneli';
export const KURULAN_ETIKET_ANAHTARI = 'afyon_kurulan_release_etiketi';

export function surumKarsilastir(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0) ? 1 : -1;
  }
  return 0;
}

export function envDegeriAl(anahtar: string): string {
  const env = typeof import.meta !== 'undefined' ? (import.meta.env as Record<string, unknown> | undefined) : undefined;
  return env?.[anahtar] ? String(env[anahtar]).trim() : '';
}

export function kurulanEtiketiKaydet(etiket?: string): void {
  try {
    if (etiket && typeof localStorage !== 'undefined') localStorage.setItem(KURULAN_ETIKET_ANAHTARI, etiket);
  } catch {}
}
