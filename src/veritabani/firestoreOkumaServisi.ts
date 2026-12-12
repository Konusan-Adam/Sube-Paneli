import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { firebaseVeritabani } from './FirebaseIstemcisi';
import { firestoreHatasiniYonet, IslemTipi } from './FirebaseHataYoneticisi';
import { yetkiHatasiMi } from './firestoreYardimcisi';
import { firestoreKoleksiyonuMu } from './hibritYonlendirici';
import { mariaDbBelgeGetir, mariaDbKoleksiyonGetir, mariaDbSorgula } from './mariaDbApiIstemcisi';

export async function koleksiyonGetir<T>(koleksiyonAdi: string): Promise<T[]> {
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) {
    try { return await mariaDbKoleksiyonGetir<T>(koleksiyonAdi, 200); }
    catch (hata) { console.warn(`MariaDB ${koleksiyonAdi} okuma hatası:`, hata); return []; }
  }
  try {
    const snap = await getDocs(query(collection(firebaseVeritabani, koleksiyonAdi), limit(150)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.LIST, koleksiyonAdi);
    console.warn(`Firebase ${koleksiyonAdi} okuma hatası:`, hata);
    return [];
  }
}

export async function subeKoleksiyonuGetir<T>(koleksiyonAdi: string, subeId: string): Promise<T[]> {
  if (!subeId) return [];
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) {
    try { return await mariaDbSorgula<T>({ koleksiyon: koleksiyonAdi, alan: 'sube_id', deger: subeId, maks: 150 }); }
    catch (hata) { console.warn(`MariaDB ${koleksiyonAdi} (sube_id=${subeId}) okuma hatası:`, hata); return []; }
  }
  try {
    const q = query(collection(firebaseVeritabani, koleksiyonAdi), where('sube_id', '==', subeId), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.LIST, koleksiyonAdi);
    console.warn(`Firebase ${koleksiyonAdi} (sube_id=${subeId}) okuma hatası:`, hata);
    return [];
  }
}

export async function belgeGetir<T>(koleksiyonAdi: string, belgeId: string): Promise<T | null> {
  if (!belgeId) return null;
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) {
    try { return await mariaDbBelgeGetir<T>(koleksiyonAdi, belgeId); }
    catch (hata) { console.warn(`MariaDB ${koleksiyonAdi}/${belgeId} okuma hatası:`, hata); return null; }
  }
  try {
    const docSnap = await getDoc(doc(firebaseVeritabani, koleksiyonAdi, belgeId));
    return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as T) : null;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.GET, `${koleksiyonAdi}/${belgeId}`);
    console.warn(`Firebase ${koleksiyonAdi}/${belgeId} okuma hatası:`, hata);
    return null;
  }
}
