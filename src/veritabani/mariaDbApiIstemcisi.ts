import { koleksiyonDegisimiBildir } from './veriOlayDagiticisi';
import { MariaDbSorguGovde, MariaDbYanit, mariaDbGetIstek, mariaDbKaydiNormallestir, mariaDbPostIstek } from './mariaDbYardimcisi';

export async function mariaDbSaglikKontrol(): Promise<boolean> {
  try { return (await mariaDbGetIstek({ islem: 'saglik' })).durum === 'basarili'; } catch { return false; }
}
export async function mariaDbKoleksiyonGetir<T>(koleksiyon: string, maks = 200): Promise<T[]> {
  const sonuc = await mariaDbGetIstek<T>({ islem: 'koleksiyon_getir', koleksiyon, maks });
  if (sonuc.durum !== 'basarili' || !Array.isArray(sonuc.veriler)) throw new Error(sonuc.mesaj || `${koleksiyon} okunamadı.`);
  return sonuc.veriler.map((v) => mariaDbKaydiNormallestir<T>(v));
}
export async function mariaDbBelgeGetir<T>(koleksiyon: string, belgeId: string): Promise<T | null> {
  if (!belgeId) return null;
  const sonuc = await mariaDbGetIstek<T>({ islem: 'belge_getir', koleksiyon, belge_id: belgeId });
  if (sonuc.durum !== 'basarili') throw new Error(sonuc.mesaj || `${koleksiyon}/${belgeId} okunamadı.`);
  return sonuc.veri ? mariaDbKaydiNormallestir<T>(sonuc.veri, belgeId) : null;
}
export async function mariaDbSorgula<T>(govde: MariaDbSorguGovde): Promise<T[]> {
  const sonuc = await mariaDbPostIstek<T>('sorgula', govde as Record<string, unknown>);
  if (sonuc.durum !== 'basarili' || !Array.isArray(sonuc.veriler)) throw new Error(sonuc.mesaj || `${govde.koleksiyon} sorgulanamadı.`);
  return sonuc.veriler.map((v) => mariaDbKaydiNormallestir<T>(v));
}
export async function mariaDbBelgeKaydetDetayli(koleksiyon: string, belgeId: string, veri: Record<string, unknown>, merge = true): Promise<MariaDbYanit> {
  const sonuc = await mariaDbPostIstek<Record<string, unknown>>('belge_kaydet', { koleksiyon, belge_id: belgeId, veri, merge });
  if (sonuc.durum === 'basarili') koleksiyonDegisimiBildir(koleksiyon);
  return sonuc;
}
export async function mariaDbBelgeKaydet(koleksiyon: string, belgeId: string, veri: Record<string, unknown>, merge = true): Promise<boolean> {
  return (await mariaDbBelgeKaydetDetayli(koleksiyon, belgeId, veri, merge)).durum === 'basarili';
}
export async function mariaDbBelgeEkle(koleksiyon: string, veri: Record<string, unknown>): Promise<string | null> {
  const sonuc = await mariaDbPostIstek<Record<string, unknown>>('belge_ekle', { koleksiyon, veri });
  if (sonuc.durum !== 'basarili') return null;
  koleksiyonDegisimiBildir(koleksiyon);
  return sonuc.id ? String(sonuc.id) : null;
}
export async function mariaDbBelgeSil(koleksiyon: string, belgeId: string): Promise<boolean> {
  const sonuc = await mariaDbPostIstek<Record<string, unknown>>('belge_sil', { koleksiyon, belge_id: belgeId });
  if (sonuc.durum !== 'basarili') return false;
  koleksiyonDegisimiBildir(koleksiyon);
  return true;
}
export async function mariaDbSubeStokIslem(islem: 'sube_stok_dus' | 'sube_stok_iade', kalemler: Array<{ urunId: string; adet: number }>): Promise<{ basarili: boolean; mesaj?: string }> {
  const sonuc = await mariaDbPostIstek<Record<string, unknown>>(islem, { koleksiyon: 'sube_stoklari', kalemler });
  if (sonuc.durum === 'basarili') { koleksiyonDegisimiBildir('sube_stoklari'); return { basarili: true }; }
  return { basarili: false, mesaj: sonuc.mesaj || 'Stok işlemi başarısız oldu.' };
}
export async function mariaDbTopluAktar(koleksiyon: string, belgeler: Array<{ id: string } & Record<string, unknown>>): Promise<boolean> {
  const sonuc = await mariaDbPostIstek<Record<string, unknown>>('toplu_aktar', { koleksiyon, belgeler });
  if (sonuc.durum !== 'basarili') return false;
  koleksiyonDegisimiBildir(koleksiyon);
  return true;
}
