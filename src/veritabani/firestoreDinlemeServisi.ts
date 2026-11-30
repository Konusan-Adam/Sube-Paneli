import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { firebaseVeritabani } from './FirebaseIstemcisi';
import { IslemTipi } from './FirebaseHataYoneticisi';
import { canliDinlemeHatasiIsle } from './firestoreYardimcisi';

export function koleksiyonuCanliDinle<T>(
  koleksiyonAdi: string,
  geriCagirim: (veriler: T[]) => void,
  hataCagirim?: (hata: Error) => void
): () => void {
  try {
    return onSnapshot(
      collection(firebaseVeritabani, koleksiyonAdi),
      (snap) => geriCagirim(snap.docs.map((d) => ({ id: d.id, ...d.data() } as T))),
      (hata) => canliDinlemeHatasiIsle(hata, IslemTipi.GET, koleksiyonAdi, hataCagirim)
    );
  } catch (hata) {
    console.warn(`Firebase ${koleksiyonAdi} başlatma hatası:`, hata);
    return () => {};
  }
}

export function subeKoleksiyonunuCanliDinle<T>(
  koleksiyonAdi: string,
  subeId: string,
  geriCagirim: (veriler: T[]) => void,
  hataCagirim?: (hata: Error) => void
): () => void {
  if (!subeId) return () => {};
  try {
    const q = query(collection(firebaseVeritabani, koleksiyonAdi), where('sube_id', '==', subeId));
    return onSnapshot(
      q,
      (snap) => geriCagirim(snap.docs.map((d) => ({ id: d.id, ...d.data() } as T))),
      (hata) => canliDinlemeHatasiIsle(hata, IslemTipi.GET, koleksiyonAdi, hataCagirim)
    );
  } catch (hata) {
    console.warn(`Firebase ${koleksiyonAdi} başlatma hatası:`, hata);
    return () => {};
  }
}

export function belgeyiCanliDinle<T>(
  koleksiyonAdi: string,
  belgeId: string,
  geriCagirim: (veri: T | null) => void,
  hataCagirim?: (hata: Error) => void
): () => void {
  if (!belgeId) return () => {};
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
