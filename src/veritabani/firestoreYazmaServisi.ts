import { addDoc, collection, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { firebaseVeritabani } from './FirebaseIstemcisi';
import { firestoreHatasiniYonet, IslemTipi } from './FirebaseHataYoneticisi';
import { korumaliKoleksiyonMu, yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { tanimsizAlanlariTemizle, yetkiHatasiMi } from './firestoreYardimcisi';

export async function belgeKaydet(koleksiyonAdi: string, belgeId: string, veri: any): Promise<boolean> {
  if (korumaliKoleksiyonMu(koleksiyonAdi)) {
    const hedef = typeof veri?.sube_id === 'string' ? veri.sube_id : undefined;
    const yetki = yetkiliYazmaIzniniDogrula(hedef);
    if (!yetki.yetkili) { console.warn(`Yetkisiz yazma engellendi (${koleksiyonAdi}/${belgeId}):`, yetki.hata); return false; }
  }
  try {
    await setDoc(doc(firebaseVeritabani, koleksiyonAdi, belgeId), tanimsizAlanlariTemizle(veri), { merge: true });
    return true;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.WRITE, `${koleksiyonAdi}/${belgeId}`);
    console.error(`Firebase ${koleksiyonAdi} yazma hatası:`, hata);
    return false;
  }
}

export async function belgeSil(koleksiyonAdi: string, belgeId: string): Promise<boolean> {
  if (korumaliKoleksiyonMu(koleksiyonAdi)) {
    const yetki = yetkiliYazmaIzniniDogrula();
    if (!yetki.yetkili) { console.warn(`Yetkisiz silme engellendi (${koleksiyonAdi}/${belgeId}):`, yetki.hata); return false; }
  }
  try {
    await deleteDoc(doc(firebaseVeritabani, koleksiyonAdi, belgeId));
    return true;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.DELETE, `${koleksiyonAdi}/${belgeId}`);
    console.error(`Firebase ${koleksiyonAdi} silme hatası:`, hata);
    return false;
  }
}

export async function belgeEkle(koleksiyonAdi: string, veri: any): Promise<string | null> {
  if (korumaliKoleksiyonMu(koleksiyonAdi)) {
    const hedef = typeof veri?.sube_id === 'string' ? veri.sube_id : undefined;
    const yetki = yetkiliYazmaIzniniDogrula(hedef);
    if (!yetki.yetkili) { console.warn(`Yetkisiz ekleme engellendi (${koleksiyonAdi}):`, yetki.hata); return null; }
  }
  try {
    const docRef = await addDoc(collection(firebaseVeritabani, koleksiyonAdi), tanimsizAlanlariTemizle(veri));
    return docRef.id;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.CREATE, koleksiyonAdi);
    console.error(`Firebase ${koleksiyonAdi} ekleme hatası:`, hata);
    return null;
  }
}
