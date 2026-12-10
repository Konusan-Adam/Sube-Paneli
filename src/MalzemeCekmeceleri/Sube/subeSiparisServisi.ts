import { collection, getDocs, limit, onSnapshot, query, where } from 'firebase/firestore';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { firebaseHatasiniTurkcelestir, firebaseYetkiHatasiMi } from '@/src/veritabani/firebaseHataMesaji';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { anaSiparisDurumunuSenkronizeEt } from './subeSiparisSenkronServisi';
import { atomikIptalVeStokIadeCalistir, subeStokKimlikHaritasiniHazirla } from './subeSiparisIptalIslemi';

export { anaSiparisDurumunuSenkronizeEt };

function sirala(liste: SubeSiparisi[]): SubeSiparisi[] {
  return [...liste].sort((a, b) => (new Date(b.olusturma_tarihi || 0).getTime() || 0) - (new Date(a.olusturma_tarihi || 0).getTime() || 0));
}

export async function subeSiparisiOlustur(s: SubeSiparisi): Promise<boolean> {
  if (!s.sube_id || !yetkiliYazmaIzniniDogrula(s.sube_id).yetkili || !canliFirebaseAktifMi()) return false;
  return await belgeKaydet('sube_siparisleri', s.id, s);
}

export async function subeSiparisleriGetir(subeId: string): Promise<SubeSiparisi[]> {
  if (!canliFirebaseAktifMi() || !subeId) return [];
  const snap = await getDocs(query(collection(firebaseVeritabani, 'sube_siparisleri'), where('sube_id', '==', subeId), limit(100)));
  return sirala(snap.docs.map((d) => ({ id: d.id, ...d.data() } as SubeSiparisi)));
}

export function subeSiparisleriniCanliDinle(subeId: string, onGuncelle: (s: SubeSiparisi[]) => void, onHata?: (h: Error) => void): () => void {
  if (!canliFirebaseAktifMi() || !subeId) return () => {};
  const q = query(collection(firebaseVeritabani, 'sube_siparisleri'), where('sube_id', '==', subeId), limit(100));
  return onSnapshot(q, (snap) => onGuncelle(sirala(snap.docs.map((d) => ({ id: d.id, ...d.data() } as SubeSiparisi)))), onHata);
}

export async function subeSiparisiDurumGuncelle(id: string, yeniDurum: SubeSiparisi['durum']): Promise<boolean> {
  if (!yetkiliYazmaIzniniDogrula().yetkili || !canliFirebaseAktifMi()) return false;
  const ok = await belgeKaydet('sube_siparisleri', id, { durum: yeniDurum });
  if (ok) await anaSiparisDurumunuSenkronizeEt(id, yeniDurum);
  return ok;
}

export async function subeSiparisiIptalEtVeStokIadeEt(id: string, subeId: string): Promise<{ basarili: boolean; hata?: string }> {
  const yetki = yetkiliYazmaIzniniDogrula(subeId);
  if (!yetki.yetkili) return { basarili: false, hata: yetki.hata || 'Bu işlem için yetkiniz yok.' };
  if (!canliFirebaseAktifMi() || !id || !subeId) return { basarili: false, hata: 'Geçersiz parametre.' };
  try {
    const harita = await subeStokKimlikHaritasiniHazirla(subeId);
    try { await atomikIptalVeStokIadeCalistir(id, subeId, harita, true); } catch (ilk) {
      if (firebaseYetkiHatasiMi(ilk)) await atomikIptalVeStokIadeCalistir(id, subeId, harita, false);
      else throw ilk;
    }
    await anaSiparisDurumunuSenkronizeEt(id, 'iptal');
    return { basarili: true };
  } catch (hata) {
    return { basarili: false, hata: firebaseHatasiniTurkcelestir(hata, 'Sipariş iptal edilirken hata oluştu.') };
  }
}
