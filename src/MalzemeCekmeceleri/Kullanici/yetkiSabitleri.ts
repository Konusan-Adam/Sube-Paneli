import { Kullanici } from '@/src/veritabani/VeriTipleri';

export const YETKILI_SUBE_ROLLERI = ['sube_muduru', 'sube_admin', 'sube_yoneticisi', 'admin'] as const;
export const YETKISIZ_ROLLER = new Set([
  'super_admin', 'yonetici', 'musteri', 'mutfak', 'ev_mutfagi', 'ticari_restoran', 'kurye', 'asci',
]);
export const YETKISIZ_GIRIS_MESAJI =
  'Yetkisiz giriş denemesi. Yalnızca Süper Admin tarafından onaylı şube yöneticisi hesapları giriş yapabilir.';
export const KORUMALI_SUBE_KOLEKSIYONLARI = new Set([
  'sube_stoklari', 'sube_siparisleri', 'tedarikci_hakedisleri', 'gel_al_subeleri', 'patron_bildirimleri', 'hukuki_onay_kayitlari',
]);

export function subeMuduruRoluGecerliMi(rol: string | undefined | null): boolean {
  if (!rol) return false;
  const temizRol = rol.trim();
  if (YETKISIZ_ROLLER.has(temizRol)) return false;
  return (YETKILI_SUBE_ROLLERI as readonly string[]).includes(temizRol);
}

export function kullaniciOnayliMi(k: Partial<Kullanici> | null | undefined): boolean {
  if (!k || k.onayli_mi === false || k.aktif_mi === false || k.askida_mi === true) return false;
  const durum = String(k.onay_durumu || '').trim().toLowerCase();
  return durum !== 'beklemede' && durum !== 'reddedildi' && durum !== 'askida' && durum !== 'pasif';
}

export function yetkiliSubeKullanicisiMi(k: Kullanici | null | undefined): k is Kullanici {
  return Boolean(k && subeMuduruRoluGecerliMi(k.rol) && kullaniciOnayliMi(k));
}

export function korumaliKoleksiyonMu(koleksiyonAdi: string): boolean {
  return KORUMALI_SUBE_KOLEKSIYONLARI.has(koleksiyonAdi);
}
