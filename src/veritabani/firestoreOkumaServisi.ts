import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { firebaseVeritabani } from './FirebaseIstemcisi';
import { firestoreHatasiniYonet, IslemTipi } from './FirebaseHataYoneticisi';
import { yetkiHatasiMi } from './firestoreYardimcisi';

export async function koleksiyonGetir<T>(koleksiyonAdi: string): Promise<T[]> {
  try {
    const snap = await getDocs(collection(firebaseVeritabani, koleksiyonAdi));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.LIST, koleksiyonAdi);
    console.warn(`Firebase ${koleksiyonAdi} okuma hatası:`, hata);
    return [];
  }
}

export async function subeKoleksiyonuGetir<T>(koleksiyonAdi: string, subeId: string): Promise<T[]> {
  if (!subeId) return [];
  try {
    const q = query(collection(firebaseVeritabani, koleksiyonAdi), where('sube_id', '==', subeId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.LIST, koleksiyonAdi);
    console.warn(`Firebase ${koleksiyonAdi} (sube_id=${subeId}) okuma hatası:`, hata);
    return [];
  }
}

export async function belgeGetir<T>(koleksiyonAdi: string, belgeId: string): Promise<T | null> {
  try {
    const docSnap = await getDoc(doc(firebaseVeritabani, koleksiyonAdi, belgeId));
    return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as T) : null;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.GET, `${koleksiyonAdi}/${belgeId}`);
    console.warn(`Firebase ${koleksiyonAdi}/${belgeId} okuma hatası:`, hata);
    return null;
  }
}
