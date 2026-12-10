import { collection, getDocs, limit, onSnapshot, query, where } from 'firebase/firestore';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { firebaseHatasiniTurkcelestir } from '@/src/veritabani/firebaseHataMesaji';

export function tumMutfaklariCanliDinle(
  veriGuncellendi: (mutfaklar: MutfakTipi[]) => void,
  hataOldu: (mesaj: string) => void
): () => void {
  if (!canliFirebaseAktifMi()) return () => {};
  const q = query(collection(firebaseVeritabani, 'mutfaklar'), limit(120));
  return onSnapshot(
    q,
    (snap) => {
      const liste = snap.docs
        .map((d) => {
          const v = d.data() as MutfakTipi;
          return { ...v, id: v.id || d.id, kimlik: v.kimlik || d.id, ad: v.ad || v.mutfak_adi || d.id };
        })
        .sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
      veriGuncellendi(liste);
    },
    (err) => hataOldu(firebaseHatasiniTurkcelestir(err, 'Mutfak listesi yüklenemedi.'))
  );
}

export async function mutfaginYemekleriniGetir(
  kimlikler: string[]
): Promise<{ yemekler: YemekTipi[]; hata?: string }> {
  const benzersiz = Array.from(new Set(kimlikler.map((k) => k.trim()).filter(Boolean))).slice(0, 10);
  if (!canliFirebaseAktifMi() || benzersiz.length === 0) return { yemekler: [] };
  try {
    const q = query(collection(firebaseVeritabani, 'yemekler'), where('mutfak_id', 'in', benzersiz), limit(60));
    const snap = await getDocs(q);
    const liste = snap.docs
      .map((d) => {
        const v = d.data() as YemekTipi;
        return {
          ...v, id: v.id || d.id, mutfak_id: v.mutfak_id || '', baslik: v.baslik || '',
          aciklama: v.aciklama || '', kategori: v.kategori || 'Ev Yemekleri',
          gorsel_url: v.gorsel_url || '', fiyat: Number(v.fiyat) || 0,
        };
      })
      .filter((y) => Boolean(y.baslik))
      .sort((a, b) => (a.baslik || '').localeCompare(b.baslik || '', 'tr'));
    return { yemekler: liste };
  } catch (err) {
    return { yemekler: [], hata: firebaseHatasiniTurkcelestir(err, 'Mutfağın yemekleri yüklenemedi.') };
  }
}
