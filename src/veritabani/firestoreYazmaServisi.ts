import { addDoc, collection, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { firebaseVeritabani } from './FirebaseIstemcisi';
import { firestoreHatasiniYonet, IslemTipi } from './FirebaseHataYoneticisi';
import { korumaliKoleksiyonMu, yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { tanimsizAlanlariTemizle, yetkiHatasiMi } from './firestoreYardimcisi';
import { firestoreKoleksiyonuMu } from './hibritYonlendirici';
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
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) {
    try { return await mariaDbBelgeKaydet(koleksiyonAdi, belgeId, temiz, true); } catch (h) { console.warn(`MariaDB kaydet (${koleksiyonAdi}):`, h); return false; }
  }
  try {
    await setDoc(doc(firebaseVeritabani, koleksiyonAdi, belgeId), temiz, { merge: true });
    return true;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.WRITE, `${koleksiyonAdi}/${belgeId}`);
    return false;
  }
}

export async function belgeSil(koleksiyonAdi: string, belgeId: string): Promise<boolean> {
  if (!yazmaYetkisiKontrol(koleksiyonAdi)) return false;
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) {
    try { return await mariaDbBelgeSil(koleksiyonAdi, belgeId); } catch (h) { console.warn(`MariaDB sil (${koleksiyonAdi}):`, h); return false; }
  }
  try {
    await deleteDoc(doc(firebaseVeritabani, koleksiyonAdi, belgeId));
    return true;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.DELETE, `${koleksiyonAdi}/${belgeId}`);
    return false;
  }
}

export async function belgeEkle(koleksiyonAdi: string, veri: any): Promise<string | null> {
  if (!yazmaYetkisiKontrol(koleksiyonAdi, veri?.sube_id)) return null;
  const temiz = tanimsizAlanlariTemizle(veri);
  if (!firestoreKoleksiyonuMu(koleksiyonAdi)) {
    try { return await mariaDbBelgeEkle(koleksiyonAdi, temiz); } catch (h) { console.warn(`MariaDB ekle (${koleksiyonAdi}):`, h); return null; }
  }
  try {
    return (await addDoc(collection(firebaseVeritabani, koleksiyonAdi), temiz)).id;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) firestoreHatasiniYonet(hata, IslemTipi.CREATE, koleksiyonAdi);
    return null;
  }
}
