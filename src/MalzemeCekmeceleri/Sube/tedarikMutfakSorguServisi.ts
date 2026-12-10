import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { firebaseHatasiniTurkcelestir } from '@/src/veritabani/firebaseHataMesaji';

let mutfakOnbellegi: { mutfaklar: MutfakTipi[]; sonKayitMs: number } | null = null;
const ONBELLEK_SURESI_MS = 3 * 60 * 1000;

export async function onayliMutfaklariGetir(): Promise<{ mutfaklar: MutfakTipi[]; hata?: string }> {
  if (!canliFirebaseAktifMi()) return { mutfaklar: [], hata: 'Veritabanı bağlantısı aktif değil.' };
  const simdi = Date.now();
  if (mutfakOnbellegi && simdi - mutfakOnbellegi.sonKayitMs < ONBELLEK_SURESI_MS) {
    return { mutfaklar: mutfakOnbellegi.mutfaklar };
  }
  try {
    const q = query(collection(firebaseVeritabani, 'mutfaklar'), limit(100));
    const snap = await getDocs(q);
    const liste = snap.docs
      .map((d) => {
        const v = d.data() as MutfakTipi;
        return { ...v, id: v.id || d.id, kimlik: v.kimlik || d.id, ad: v.ad || v.mutfak_adi || d.id };
      })
      .filter((m) => m.onayli_mi !== false)
      .sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
    mutfakOnbellegi = { mutfaklar: liste, sonKayitMs: simdi };
    return { mutfaklar: liste };
  } catch (err) {
    return { mutfaklar: [], hata: firebaseHatasiniTurkcelestir(err, 'Mutfak listesi yüklenemedi.') };
  }
}

export async function mutfakYemekleriniGetir(mutfakId: string): Promise<{ yemekler: YemekTipi[]; hata?: string }> {
  if (!canliFirebaseAktifMi() || !mutfakId) return { yemekler: [] };
  try {
    const snap = await getDocs(query(collection(firebaseVeritabani, 'yemekler'), where('mutfak_id', '==', mutfakId), limit(80)));
    const liste = snap.docs
      .map((d) => {
        const v = d.data() as YemekTipi;
        return { ...v, id: v.id || d.id, baslik: v.baslik || '', aciklama: v.aciklama || '', kategori: v.kategori || 'Ev Yemekleri', gorsel_url: v.gorsel_url || '', fiyat: Number(v.fiyat) || 0 };
      })
      .filter((y) => Boolean(y.baslik))
      .sort((a, b) => (a.baslik || '').localeCompare(b.baslik || '', 'tr'));
    return { yemekler: liste };
  } catch (err) {
    return { yemekler: [], hata: firebaseHatasiniTurkcelestir(err, 'Seçilen mutfağın yemekleri yüklenemedi.') };
  }
}
