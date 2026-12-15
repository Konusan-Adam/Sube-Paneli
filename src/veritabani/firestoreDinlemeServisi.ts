import { mariaDbBelgeDinle, mariaDbKoleksiyonDinle, mariaDbSubeKoleksiyonDinle } from './mariaDbDinlemeServisi';

export function koleksiyonuCanliDinle<T>(koleksiyonAdi: string, geriCagirim: (veriler: T[]) => void, hataCagirim?: (hata: Error) => void): () => void {
  return mariaDbKoleksiyonDinle<T>(koleksiyonAdi, geriCagirim, hataCagirim);
}

export function subeKoleksiyonunuCanliDinle<T>(koleksiyonAdi: string, subeId: string, geriCagirim: (veriler: T[]) => void, hataCagirim?: (hata: Error) => void): () => void {
  if (!subeId) return () => {};
  return mariaDbSubeKoleksiyonDinle<T>(koleksiyonAdi, subeId, geriCagirim, hataCagirim);
}

export function belgeyiCanliDinle<T>(koleksiyonAdi: string, belgeId: string, geriCagirim: (veri: T | null) => void, hataCagirim?: (hata: Error) => void): () => void {
  if (!belgeId) return () => {};
  return mariaDbBelgeDinle<T>(koleksiyonAdi, belgeId, geriCagirim, hataCagirim);
}
