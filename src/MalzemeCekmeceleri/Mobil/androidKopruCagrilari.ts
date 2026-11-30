import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { AndroidSurumBilgisi } from './androidKopruTipleri';
import { androidZilAyariniSenkronizeEt, kopruyuAl } from './androidZilAyarDeposu';

export function yerliAndroidOrtamindaMi(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(kopruyuAl()) || window.location.hostname === 'appassets.androidplatform.net';
}

export function androidOturumBildir(
  kullanici: Pick<Kullanici, 'id' | 'kimlik' | 'ad_soyad' | 'rol' | 'sube_id'>,
  firebaseBelirtec = '',
  gercekSubeId = ''
): void {
  const kopru = kopruyuAl();
  const subeId = String(gercekSubeId || kullanici.sube_id || '').trim();
  if (!kopru?.oturumAyarla || !subeId) return;
  try {
    kopru.oturumAyarla(String(kullanici.id || kullanici.kimlik || ''), String(kullanici.ad_soyad || ''), String(kullanici.rol || ''), subeId, firebaseBelirtec);
    androidZilAyariniSenkronizeEt();
  } catch {}
}

export function androidOturumKapatBildir(): void {
  try { kopruyuAl()?.oturumKapat?.(); } catch {}
}

export function androidZilCal(baslik: string, detay: string, kesintisiz = true, sureSn = 0): void {
  try { kopruyuAl()?.zilCal?.(baslik, detay, kesintisiz, sureSn); } catch {}
}

export function androidZilSustur(): void {
  try { kopruyuAl()?.zilSustur?.(); } catch {}
}

export function androidPilOptimizasyonuIste(): string {
  const kopru = kopruyuAl();
  if (!kopru?.pilOptimizasyonuIste) return 'web_ortami';
  try { return kopru.pilOptimizasyonuIste(); } catch { return 'hata'; }
}

export function androidSurumBilgisiAl(): AndroidSurumBilgisi | null {
  const kopru = kopruyuAl();
  if (!kopru?.uygulamaSurumu) return null;
  try {
    const p = JSON.parse(kopru.uygulamaSurumu()) as Partial<AndroidSurumBilgisi>;
    return {
      surumKodu: Number(p.surumKodu) || 1,
      surumAdi: String(p.surumAdi || '1.0.0'),
      paketAdi: String(p.paketAdi || 'com.afyonevlezzetleri.sube'),
      native: Boolean(p.native),
    };
  } catch { return null; }
}

export function androidApkGuncelle(indirmeUrl: string): string {
  const kopru = kopruyuAl();
  if (!kopru?.apkGuncelleIndirVeKur) return 'desteklenmiyor';
  try { return kopru.apkGuncelleIndirVeKur(indirmeUrl); } catch { return 'hata'; }
}
