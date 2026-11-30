import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeKaydet, subeKoleksiyonuGetir, subeKoleksiyonunuCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { firebaseHatasiniTurkcelestir, firebaseYetkiHatasiMi } from '@/src/veritabani/firebaseHataMesaji';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { anaSiparisDurumunuSenkronizeEt } from './subeSiparisSenkronServisi';
import { atomikIptalVeStokIadeCalistir, subeStokKimlikHaritasiniHazirla } from './subeSiparisIptalIslemi';

export { anaSiparisDurumunuSenkronizeEt };

function siparisleriTariheGoreSirala(liste: SubeSiparisi[]): SubeSiparisi[] {
  return [...liste].sort((a, b) => {
    const tA = a.olusturma_tarihi ? new Date(a.olusturma_tarihi).getTime() : 0;
    const tB = b.olusturma_tarihi ? new Date(b.olusturma_tarihi).getTime() : 0;
    return (Number.isFinite(tB) ? tB : 0) - (Number.isFinite(tA) ? tA : 0);
  });
}

export async function subeSiparisiOlustur(siparis: SubeSiparisi): Promise<boolean> {
  if (!siparis.sube_id || !yetkiliYazmaIzniniDogrula(siparis.sube_id).yetkili || !canliFirebaseAktifMi()) return false;
  return await belgeKaydet('sube_siparisleri', siparis.id, siparis);
}

export async function subeSiparisleriGetir(subeId: string): Promise<SubeSiparisi[]> {
  if (!canliFirebaseAktifMi() || !subeId) return [];
  const liste = await subeKoleksiyonuGetir<SubeSiparisi>('sube_siparisleri', subeId);
  return siparisleriTariheGoreSirala((liste || []).filter((s) => s.sube_id === subeId));
}

export function subeSiparisleriniCanliDinle(subeId: string, onGuncelle: (s: SubeSiparisi[]) => void, onHata?: (h: Error) => void): () => void {
  if (!canliFirebaseAktifMi() || !subeId) return () => {};
  return subeKoleksiyonunuCanliDinle<SubeSiparisi>('sube_siparisleri', subeId, (liste) => onGuncelle(siparisleriTariheGoreSirala((liste || []).filter((s) => s.sube_id === subeId))), onHata);
}

export async function subeSiparisiDurumGuncelle(siparisId: string, yeniDurum: SubeSiparisi['durum']): Promise<boolean> {
  if (!yetkiliYazmaIzniniDogrula().yetkili || !canliFirebaseAktifMi()) return false;
  const basarili = await belgeKaydet('sube_siparisleri', siparisId, { durum: yeniDurum });
  if (basarili) await anaSiparisDurumunuSenkronizeEt(siparisId, yeniDurum);
  return basarili;
}

export async function subeSiparisiIptalEtVeStokIadeEt(siparisId: string, subeId: string): Promise<{ basarili: boolean; hata?: string }> {
  const yetki = yetkiliYazmaIzniniDogrula(subeId);
  if (!yetki.yetkili) return { basarili: false, hata: yetki.hata || 'Bu işlem için yetkiniz yok.' };
  if (!canliFirebaseAktifMi() || !siparisId || !subeId) return { basarili: false, hata: 'Geçersiz sipariş veya veritabanı bağlantısı.' };
  try {
    const harita = await subeStokKimlikHaritasiniHazirla(subeId);
    try { await atomikIptalVeStokIadeCalistir(siparisId, subeId, harita, true); } catch (ilk) {
      if (firebaseYetkiHatasiMi(ilk)) await atomikIptalVeStokIadeCalistir(siparisId, subeId, harita, false);
      else throw ilk;
    }
    await anaSiparisDurumunuSenkronizeEt(siparisId, 'iptal');
    return { basarili: true };
  } catch (hata) {
    console.warn('Sipariş iptal ve stok iade hatası:', hata);
    return { basarili: false, hata: firebaseHatasiniTurkcelestir(hata, 'Sipariş iptal edilirken ve stok iade edilirken bir hata oluştu.') };
  }
}
