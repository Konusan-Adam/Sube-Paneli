import { collection, onSnapshot } from 'firebase/firestore';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { firebaseHatasiniTurkcelestir } from '@/src/veritabani/firebaseHataMesaji';

export function tumMutfaklariCanliDinle(
  veriGuncellendi: (mutfaklar: MutfakTipi[]) => void,
  hataOldu: (mesaj: string) => void
): () => void {
  if (!canliFirebaseAktifMi()) return () => {};
  return onSnapshot(
    collection(firebaseVeritabani, 'mutfaklar'),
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

export function tumYemekleriCanliDinle(
  veriGuncellendi: (yemekler: YemekTipi[]) => void,
  hataOldu: (mesaj: string) => void
): () => void {
  if (!canliFirebaseAktifMi()) return () => {};
  return onSnapshot(
    collection(firebaseVeritabani, 'yemekler'),
    (snap) => {
      const liste = snap.docs
        .map((d) => {
          const v = d.data() as YemekTipi;
          return {
            ...v,
            id: v.id || d.id,
            mutfak_id: v.mutfak_id || '',
            baslik: v.baslik || '',
            aciklama: v.aciklama || '',
            kategori: v.kategori || 'Ev Yemekleri',
            gorsel_url: v.gorsel_url || '',
            fiyat: Number(v.fiyat) || 0,
          };
        })
        .filter((y) => Boolean(y.baslik))
        .sort((a, b) => (a.baslik || '').localeCompare(b.baslik || '', 'tr'));
      veriGuncellendi(liste);
    },
    (err) => hataOldu(firebaseHatasiniTurkcelestir(err, 'Yemek listesi yüklenemedi.'))
  );
}
