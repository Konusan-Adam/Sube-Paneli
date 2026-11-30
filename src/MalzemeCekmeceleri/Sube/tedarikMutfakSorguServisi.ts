import { collection, getDocs, query, where } from 'firebase/firestore';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { firebaseHatasiniTurkcelestir } from '@/src/veritabani/firebaseHataMesaji';

export async function onayliMutfaklariGetir(): Promise<{ mutfaklar: MutfakTipi[]; hata?: string }> {
  if (!canliFirebaseAktifMi()) return { mutfaklar: [], hata: 'Veritabanı bağlantısı aktif değil.' };
  try {
    const snap = await getDocs(collection(firebaseVeritabani, 'mutfaklar'));
    const liste = snap.docs
      .map((d) => {
        const v = d.data() as MutfakTipi;
        return { ...v, id: v.id || d.id, kimlik: v.kimlik || d.id, ad: v.ad || v.mutfak_adi || d.id };
      })
      .filter((m) => m.onayli_mi !== false)
      .sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
    return { mutfaklar: liste };
  } catch (err) {
    console.warn('Onaylı mutfaklar okuma uyarısı:', err);
    return { mutfaklar: [], hata: firebaseHatasiniTurkcelestir(err, 'Mutfak listesi yüklenemedi.') };
  }
}

export async function mutfakYemekleriniGetir(mutfakId: string): Promise<{ yemekler: YemekTipi[]; hata?: string }> {
  if (!canliFirebaseAktifMi() || !mutfakId) return { yemekler: [] };
  try {
    const snap = await getDocs(query(collection(firebaseVeritabani, 'yemekler'), where('mutfak_id', '==', mutfakId)));
    const liste = snap.docs
      .map((d) => {
        const v = d.data() as YemekTipi;
        return { ...v, id: v.id || d.id, baslik: v.baslik || '', aciklama: v.aciklama || '', kategori: v.kategori || 'Ev Yemekleri', gorsel_url: v.gorsel_url || '', fiyat: Number(v.fiyat) || 0 };
      })
      .filter((y) => Boolean(y.baslik))
      .sort((a, b) => (a.baslik || '').localeCompare(b.baslik || '', 'tr'));
    return { yemekler: liste };
  } catch (err) {
    console.warn('Mutfak yemekleri okuma uyarısı:', err);
    return { yemekler: [], hata: firebaseHatasiniTurkcelestir(err, 'Seçilen mutfağın yemekleri yüklenemedi.') };
  }
}
