import { mariaDbBelgeGetir, mariaDbKoleksiyonGetir, mariaDbSorgula } from './mariaDbApiIstemcisi';

export async function koleksiyonGetir<T>(koleksiyonAdi: string): Promise<T[]> {
  try { return await mariaDbKoleksiyonGetir<T>(koleksiyonAdi, 200); }
  catch (hata) { console.warn(`MariaDB ${koleksiyonAdi} okuma hatası:`, hata); return []; }
}

export async function subeKoleksiyonuGetir<T>(koleksiyonAdi: string, subeId: string): Promise<T[]> {
  if (!subeId) return [];
  try { return await mariaDbSorgula<T>({ koleksiyon: koleksiyonAdi, alan: 'sube_id', deger: subeId, maks: 150 }); }
  catch (hata) { console.warn(`MariaDB ${koleksiyonAdi} (sube_id=${subeId}) okuma hatası:`, hata); return []; }
}

export async function belgeGetir<T>(koleksiyonAdi: string, belgeId: string): Promise<T | null> {
  if (!belgeId) return null;
  try { return await mariaDbBelgeGetir<T>(koleksiyonAdi, belgeId); }
  catch (hata) { console.warn(`MariaDB ${koleksiyonAdi}/${belgeId} okuma hatası:`, hata); return null; }
}
