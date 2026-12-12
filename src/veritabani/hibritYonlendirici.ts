export const FIRESTORE_CANLI_KOLEKSIYONLAR = new Set<string>([
  'siparisler',
  'sube_siparisleri',
  'kacirilan_siparisler',
  'kurye_konumlari',
  'ortak_sepetler',
  'ortak_sepet_elemanlari',
  'ortak_sepet_katilimcilari',
  'sepet_elemanlari',
  'patron_bildirimleri',
  'canli_trafik',
]);

export function firestoreKoleksiyonuMu(koleksiyonAdi: string): boolean {
  return FIRESTORE_CANLI_KOLEKSIYONLAR.has(String(koleksiyonAdi || '').trim());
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
