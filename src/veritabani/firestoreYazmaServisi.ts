import { korumaliKoleksiyonMu, yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { tanimsizAlanlariTemizle } from './firestoreYardimcisi';
import { mariaDbBelgeEkle, mariaDbBelgeKaydet, mariaDbBelgeSil } from './mariaDbApiIstemcisi';

function yazmaYetkisiKontrol(koleksiyonAdi: string, subeId?: unknown): boolean {
  if (!korumaliKoleksiyonMu(koleksiyonAdi)) return true;
  const yetki = yetkiliYazmaIzniniDogrula(typeof subeId === 'string' ? subeId : undefined);
  if (!yetki.yetkili) console.warn(`Yetkisiz yazma engellendi (${koleksiyonAdi}):`, yetki.hata);
  return yetki.yetkili;
}

export async function belgeKaydet(koleksiyonAdi: string, belgeId: string, veri: any): Promise<boolean> {
  if (!yazmaYetkisiKontrol(koleksiyonAdi, veri?.sube_id)) return false;
  const temiz = tanimsizAlanlariTemizle(veri);
  try { return await mariaDbBelgeKaydet(koleksiyonAdi, belgeId, temiz, true); }
  catch (h) { console.warn(`MariaDB kaydet (${koleksiyonAdi}):`, h); return false; }
}

export async function belgeSil(koleksiyonAdi: string, belgeId: string): Promise<boolean> {
  if (!yazmaYetkisiKontrol(koleksiyonAdi)) return false;
  try { return await mariaDbBelgeSil(koleksiyonAdi, belgeId); }
  catch (h) { console.warn(`MariaDB sil (${koleksiyonAdi}):`, h); return false; }
}

export async function belgeEkle(koleksiyonAdi: string, veri: any): Promise<string | null> {
  if (!yazmaYetkisiKontrol(koleksiyonAdi, veri?.sube_id)) return null;
  const temiz = tanimsizAlanlariTemizle(veri);
  try { return await mariaDbBelgeEkle(koleksiyonAdi, temiz); }
  catch (h) { console.warn(`MariaDB ekle (${koleksiyonAdi}):`, h); return null; }
}
