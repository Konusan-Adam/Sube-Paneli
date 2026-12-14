import { collection, getDocs, limit, onSnapshot, query, where } from 'firebase/firestore';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';

const AKTIF_DISI_DURUMLAR = ['teslim_edildi', 'iptal'];
const MAKS_AKTIF_SIPARIS = 50;

export const siparisleriTariheGoreSirala = (liste: SubeSiparisi[]): SubeSiparisi[] =>
  [...liste].sort((a, b) => (new Date(b.olusturma_tarihi || 0).getTime() || 0) - (new Date(a.olusturma_tarihi || 0).getTime() || 0));

const aktifSiparisSorgusu = (subeId: string) =>
  query(collection(firebaseVeritabani, 'sube_siparisleri'), where('sube_id', '==', subeId), where('durum', 'not-in', AKTIF_DISI_DURUMLAR), limit(MAKS_AKTIF_SIPARIS));

const yedekSiparisSorgusu = (subeId: string) =>
  query(collection(firebaseVeritabani, 'sube_siparisleri'), where('sube_id', '==', subeId), limit(MAKS_AKTIF_SIPARIS));

const indeksEksikHatasiMi = (hata: unknown): boolean => {
  const kod = (hata as { code?: string })?.code || '';
  const mesaj = hata instanceof Error ? hata.message.toLowerCase() : '';
  return kod === 'failed-precondition' || mesaj.includes('requires an index');
};

export async function aktifSubeSiparisleriniGetir(subeId: string): Promise<SubeSiparisi[]> {
  try {
    const snap = await getDocs(aktifSiparisSorgusu(subeId));
    return siparisleriTariheGoreSirala(snap.docs.map((d) => ({ id: d.id, ...d.data() } as SubeSiparisi)));
  } catch (hata) {
    if (!indeksEksikHatasiMi(hata)) throw hata;
    const snap = await getDocs(yedekSiparisSorgusu(subeId));
    return siparisleriTariheGoreSirala(snap.docs.map((d) => ({ id: d.id, ...d.data() } as SubeSiparisi)));
  }
}

export function aktifSubeSiparisleriniDinle(
  subeId: string,
  onGuncelle: (s: SubeSiparisi[]) => void,
  onHata?: (h: Error) => void
): () => void {
  let kapali = false;
  let aktifDurdur: () => void = () => {};
  const baglan = (yedekMod: boolean) => {
    if (kapali) return;
    aktifDurdur = onSnapshot(
      yedekMod ? yedekSiparisSorgusu(subeId) : aktifSiparisSorgusu(subeId),
      (snap) => onGuncelle(siparisleriTariheGoreSirala(snap.docs.map((d) => ({ id: d.id, ...d.data() } as SubeSiparisi)))),
      (hata) => {
        if (!yedekMod && indeksEksikHatasiMi(hata)) {
          console.warn('sube_siparisleri durum filtresi indeksi eksik, yedek sorguya geçiliyor.');
          aktifDurdur();
          baglan(true);
          return;
        }
        onHata?.(hata);
      }
    );
  };
  baglan(false);
  return () => { kapali = true; aktifDurdur(); };
}
