export const HIBRIT_MOD_AKTIF = false;
export const FIRESTORE_CANLI_KOLEKSIYONLAR = new Set<string>();

export function firestoreKoleksiyonuMu(_koleksiyonAdi: string): boolean {
  return false;
}

type DegisimDinleyicisi = () => void;
const dinleyiciHaritasi = new Map<string, Set<DegisimDinleyicisi>>();

export function koleksiyonDegisimDinle(koleksiyonAdi: string, dinleyici: DegisimDinleyicisi): () => void {
  const ad = String(koleksiyonAdi || '').trim();
  if (!ad) return () => {};
  const kume = dinleyiciHaritasi.get(ad) || new Set<DegisimDinleyicisi>();
  kume.add(dinleyici);
  dinleyiciHaritasi.set(ad, kume);
  return () => {
    const mevcut = dinleyiciHaritasi.get(ad);
    if (!mevcut) return;
    mevcut.delete(dinleyici);
    if (mevcut.size === 0) dinleyiciHaritasi.delete(ad);
  };
}

export function koleksiyonDegisimiBildir(koleksiyonAdi: string): void {
  const kume = dinleyiciHaritasi.get(String(koleksiyonAdi || '').trim());
  if (!kume) return;
  kume.forEach((cb) => {
    try { cb(); } catch {}
  });
}
