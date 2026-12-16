import { korumaliKoleksiyonMu, yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { tanimsizAlanlariTemizle } from './veriTemizleyici';
import {
  mariaDbBelgeEkle, mariaDbBelgeGetir, mariaDbBelgeKaydet, mariaDbBelgeKaydetDetayli,
  mariaDbBelgeSil, mariaDbKoleksiyonGetir, mariaDbSorgula, mariaDbSubeStokIslem, mariaDbTopluAktar,
} from './mariaDbApiIstemcisi';
import { mariaDbBelgeDinle, mariaDbKoleksiyonDinle, mariaDbSubeKoleksiyonDinle } from './mariaDbDinlemeServisi';

const yazmaYetkisiKontrol = (koleksiyonAdi: string, subeId?: unknown): boolean => {
  if (!korumaliKoleksiyonMu(koleksiyonAdi)) return true;
  const yetki = yetkiliYazmaIzniniDogrula(typeof subeId === 'string' ? subeId : undefined);
  if (!yetki.yetkili) console.warn(`Yetkisiz yazma engellendi (${koleksiyonAdi}):`, yetki.hata);
  return yetki.yetkili;
};

export const koleksiyonGetir = async <T>(koleksiyonAdi: string): Promise<T[]> => {
  try { return await mariaDbKoleksiyonGetir<T>(koleksiyonAdi, 200); }
  catch (h) { console.warn(`PHP API ${koleksiyonAdi} okuma hatası:`, h); return []; }
};

export const subeKoleksiyonuGetir = async <T>(koleksiyonAdi: string, subeId: string): Promise<T[]> => {
  if (!subeId) return [];
  try { return await mariaDbSorgula<T>({ koleksiyon: koleksiyonAdi, alan: 'sube_id', deger: subeId, maks: 150 }); }
  catch (h) { console.warn(`PHP API ${koleksiyonAdi} (sube_id=${subeId}) okuma hatası:`, h); return []; }
};

export const belgeGetir = async <T>(koleksiyonAdi: string, belgeId: string): Promise<T | null> => {
  if (!belgeId) return null;
  try { return await mariaDbBelgeGetir<T>(koleksiyonAdi, belgeId); }
  catch (h) { console.warn(`PHP API ${koleksiyonAdi}/${belgeId} okuma hatası:`, h); return null; }
};

export const belgeKaydet = async (koleksiyonAdi: string, belgeId: string, veri: unknown): Promise<boolean> => {
  const kayit = veri as Record<string, unknown> | null;
  if (!yazmaYetkisiKontrol(koleksiyonAdi, kayit?.sube_id)) return false;
  try { return await mariaDbBelgeKaydet(koleksiyonAdi, belgeId, tanimsizAlanlariTemizle(kayit || {}), true); }
  catch (h) { console.warn(`PHP API kaydet (${koleksiyonAdi}):`, h); return false; }
};

export const belgeSil = async (koleksiyonAdi: string, belgeId: string): Promise<boolean> => {
  if (!yazmaYetkisiKontrol(koleksiyonAdi)) return false;
  try { return await mariaDbBelgeSil(koleksiyonAdi, belgeId); }
  catch (h) { console.warn(`PHP API sil (${koleksiyonAdi}):`, h); return false; }
};

export const belgeEkle = async (koleksiyonAdi: string, veri: unknown): Promise<string | null> => {
  const kayit = veri as Record<string, unknown> | null;
  if (!yazmaYetkisiKontrol(koleksiyonAdi, kayit?.sube_id)) return null;
  try { return await mariaDbBelgeEkle(koleksiyonAdi, tanimsizAlanlariTemizle(kayit || {})); }
  catch (h) { console.warn(`PHP API ekle (${koleksiyonAdi}):`, h); return null; }
};

export const koleksiyonuCanliDinle = mariaDbKoleksiyonDinle;
export const subeKoleksiyonunuCanliDinle = mariaDbSubeKoleksiyonDinle;
export const belgeyiCanliDinle = mariaDbBelgeDinle;
export { mariaDbBelgeKaydetDetayli, mariaDbSorgula, mariaDbSubeStokIslem, mariaDbTopluAktar };
