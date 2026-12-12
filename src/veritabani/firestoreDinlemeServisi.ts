import { collection, doc, limit, onSnapshot, query, where } from 'firebase/firestore';
import { firebaseVeritabani } from './FirebaseIstemcisi';
import { IslemTipi } from './FirebaseHataYoneticisi';
import { canliDinlemeHatasiIsle } from './firestoreYardimcisi';
import { firestoreKoleksiyonuMu } from './hibritYonlendirici';
import { mariaDbBelgeDinle, mariaDbKoleksiyonDinle, mariaDbSubeKoleksiyonDinle } from './mariaDbDinlemeServisi';

export function koleksiyonuCanliDinle<T>(koleksiyonAdi: string, geriCagirim: (veriler: T[]) => void, hataCagirim?: (hata: Error) => void): () => void {
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) return mariaDbKoleksiyonDinle<T>(koleksiyonAdi, geriCagirim, hataCagirim);
  try {
    return onSnapshot(
      query(collection(firebaseVeritabani, koleksiyonAdi), limit(150)),
      (snap) => geriCagirim(snap.docs.map((d) => ({ id: d.id, ...d.data() } as T))),
      (hata) => canliDinlemeHatasiIsle(hata, IslemTipi.GET, koleksiyonAdi, hataCagirim)
    );
  } catch (hata) {
    console.warn(`Firebase ${koleksiyonAdi} başlatma hatası:`, hata);
    return () => {};
  }
}

export function subeKoleksiyonunuCanliDinle<T>(koleksiyonAdi: string, subeId: string, geriCagirim: (veriler: T[]) => void, hataCagirim?: (hata: Error) => void): () => void {
  if (!subeId) return () => {};
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) return mariaDbSubeKoleksiyonDinle<T>(koleksiyonAdi, subeId, geriCagirim, hataCagirim);
  try {
    return onSnapshot(
      query(collection(firebaseVeritabani, koleksiyonAdi), where('sube_id', '==', subeId), limit(150)),
      (snap) => geriCagirim(snap.docs.map((d) => ({ id: d.id, ...d.data() } as T))),
      (hata) => canliDinlemeHatasiIsle(hata, IslemTipi.GET, koleksiyonAdi, hataCagirim)
    );
  } catch (hata) {
    console.warn(`Firebase ${koleksiyonAdi} başlatma hatası:`, hata);
    return () => {};
  }
}

export function belgeyiCanliDinle<T>(koleksiyonAdi: string, belgeId: string, geriCagirim: (veri: T | null) => void, hataCagirim?: (hata: Error) => void): () => void {
  if (!belgeId) return () => {};
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) return mariaDbBelgeDinle<T>(koleksiyonAdi, belgeId, geriCagirim, hataCagirim);
  try {
    return onSnapshot(
      doc(firebaseVeritabani, koleksiyonAdi, belgeId),
      (docSnap) => geriCagirim(docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as T) : null),
      (hata) => canliDinlemeHatasiIsle(hata, IslemTipi.GET, `${koleksiyonAdi}/${belgeId}`, hataCagirim)
    );
  } catch (hata) {
    console.warn(`Firebase ${koleksiyonAdi}/${belgeId} başlatma hatası:`, hata);
    return () => {};
  }
}
