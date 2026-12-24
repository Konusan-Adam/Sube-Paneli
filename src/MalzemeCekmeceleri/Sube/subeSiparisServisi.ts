import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { belgeGetir, belgeKaydet, mariaDbSubeStokIslem } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { phpApiSiparisOlusturAtomik } from '@/src/veritabani/phpApiSiparisVeFcmServisi';
import { AlanHatasi, veritabaniHatasiniTurkcelestir } from '@/src/veritabani/veritabaniHataMesaji';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { anaSiparisDurumunuSenkronizeEt, durumMetinleriniBelirle } from './subeSiparisSenkronServisi';
import { atomikSubeSiparisiIptalEt, subeStokKimlikHaritasiniHazirla } from './subeSiparisIptalIslemi';
import { tamamlananSiparisiMariaDbArsivle } from './siparisArsivServisi';
import { aktifSubeSiparisleriniDinle, aktifSubeSiparisleriniGetir } from './subeSiparisSorguYardimcisi';

export { anaSiparisDurumunuSenkronizeEt };

export async function subeSiparisiOlustur(s: SubeSiparisi): Promise<boolean> {
  if (!s.sube_id || !yetkiliYazmaIzniniDogrula(s.sube_id).yetkili) return false;
  return phpApiSiparisOlusturAtomik(s as unknown as Record<string, unknown>);
}

export async function subeSiparisleriGetir(subeId: string): Promise<SubeSiparisi[]> {
  if (!subeId) return [];
  return aktifSubeSiparisleriniGetir(subeId);
}

export function subeSiparisleriniCanliDinle(subeId: string, onGuncelle: (s: SubeSiparisi[]) => void, onHata?: (h: Error) => void): () => void {
  if (!subeId) return () => {};
  return aktifSubeSiparisleriniDinle(subeId, onGuncelle, onHata);
}

export async function subeSiparisiDurumGuncelle(
  id: string,
  yeniDurum: SubeSiparisi['durum'],
  bilinenSiparis?: SubeSiparisi,
  kuryeId?: string
): Promise<boolean> {
  if (!yetkiliYazmaIzniniDogrula(bilinenSiparis?.sube_id).yetkili) return false;
  const simdi = new Date().toISOString();
  const { asama, durumAciklamasi } = durumMetinleriniBelirle(yeniDurum);
  const guncelKuryeId = String(kuryeId || bilinenSiparis?.kurye_id || '').trim();
  const subeId = String(bilinenSiparis?.sube_id || '').trim();
  const veri: Record<string, unknown> = {
    id, durum: yeniDurum, asama, durum_aciklamasi: durumAciklamasi, guncellenme_tarihi: simdi,
    ...(subeId ? { sube_id: subeId } : {}),
    ...(guncelKuryeId ? { kurye_id: guncelKuryeId } : {}),
    ...(yeniDurum === 'teslim_edildi' ? { teslim_tarihi: simdi } : {}),
    ...(yeniDurum === 'iptal' ? { iptal_tarihi: simdi } : {}),
  };
  if (yeniDurum === 'teslim_edildi' || yeniDurum === 'iptal') {
    const arsivGirdisi = bilinenSiparis ? { ...bilinenSiparis, ...(veri as Partial<SubeSiparisi>) } : undefined;
    if (!(await tamamlananSiparisiMariaDbArsivle(id, yeniDurum, arsivGirdisi))) return false;
  }
  const ok = await belgeKaydet('sube_siparisleri', id, veri);
  if (ok) await anaSiparisDurumunuSenkronizeEt(id, yeniDurum, guncelKuryeId);
  return ok;
}

export async function subeSiparisiIptalEtVeStokIadeEt(id: string, subeId: string, bilinenSiparis?: SubeSiparisi): Promise<{ basarili: boolean; hata?: string }> {
  const yetki = yetkiliYazmaIzniniDogrula(subeId);
  if (!yetki.yetkili) return { basarili: false, hata: yetki.hata || 'Bu işlem için yetkiniz yok.' };
  if (!id || !subeId) return { basarili: false, hata: 'Geçersiz parametre.' };
  try {
    const mevcut = bilinenSiparis || await belgeGetir<SubeSiparisi>('sube_siparisleri', id);
    if (!mevcut || mevcut.sube_id !== subeId) throw new AlanHatasi(mevcut ? 'Bu siparişe müdahale yetkiniz yok.' : 'Sipariş belgesi bulunamadı.');
    if (mevcut.durum === 'teslim_edildi' || mevcut.durum === 'iptal') throw new AlanHatasi(mevcut.durum === 'iptal' ? 'Bu sipariş zaten iptal edilmiş.' : 'Teslim edilmiş sipariş iptal edilemez.');
    const iptalZamani = new Date().toISOString();
    if (!(await tamamlananSiparisiMariaDbArsivle(id, 'iptal', { ...mevcut, durum: 'iptal', asama: 'iptal', iptal_tarihi: iptalZamani, guncellenme_tarihi: iptalZamani }))) {
      return { basarili: false, hata: 'Sipariş arşive kaydedilemedi.' };
    }
    const harita = await subeStokKimlikHaritasiniHazirla(subeId);
    const sonuc = await atomikSubeSiparisiIptalEt(id, subeId, harita, true);
    if (sonuc.iadeKalemleri.length > 0) await mariaDbSubeStokIslem('sube_stok_iade', sonuc.iadeKalemleri);
    await anaSiparisDurumunuSenkronizeEt(id, 'iptal', mevcut.kurye_id);
    return { basarili: true };
  } catch (hata) {
    return { basarili: false, hata: veritabaniHatasiniTurkcelestir(hata, 'Sipariş iptal edilirken hata oluştu.') };
  }
}
