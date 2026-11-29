import { Kullanici } from '@/src/veritabani/VeriTipleri';

export const YETKILI_SUBE_ROLLERI = [
  'sube_muduru',
  'sube_admin',
  'sube_yoneticisi',
  'admin',
] as const;

export const YETKISIZ_ROLLER = new Set([
  'super_admin',
  'yonetici',
  'musteri',
  'mutfak',
  'ev_mutfagi',
  'ticari_restoran',
  'kurye',
  'asci',
]);

export const YETKISIZ_GIRIS_MESAJI =
  'Yetkisiz giriş denemesi. Yalnızca Süper Admin tarafından onaylı şube yöneticisi hesapları giriş yapabilir.';

export const KORUMALI_SUBE_KOLEKSIYONLARI = new Set([
  'sube_stoklari',
  'sube_siparisleri',
  'tedarikci_hakedisleri',
  'gel_al_subeleri',
  'patron_bildirimleri',
  'hukuki_onay_kayitlari',
]);

export function subeMuduruRoluGecerliMi(rol: string | undefined | null): boolean {
  if (!rol) return false;
  const temizRol = rol.trim();
  if (YETKISIZ_ROLLER.has(temizRol)) return false;
  return (YETKILI_SUBE_ROLLERI as readonly string[]).includes(temizRol);
}

export function kullaniciOnayliMi(k: Partial<Kullanici> | null | undefined): boolean {
  if (!k) return false;
  if (k.onayli_mi === false) return false;
  if (k.aktif_mi === false) return false;
  if (k.askida_mi === true) return false;
  const durum = String(k.onay_durumu || '').trim().toLowerCase();
  if (durum === 'beklemede' || durum === 'reddedildi' || durum === 'askida' || durum === 'pasif') {
    return false;
  }
  return true;
}

export function yetkiliSubeKullanicisiMi(k: Kullanici | null | undefined): k is Kullanici {
  if (!k) return false;
  if (!subeMuduruRoluGecerliMi(k.rol)) return false;
  if (!kullaniciOnayliMi(k)) return false;
  return true;
}

interface AktifOturumDurumu {
  kullanici: Kullanici | null;
  aktifSubeId: string;
}

let aktifOturum: AktifOturumDurumu = {
  kullanici: null,
  aktifSubeId: '',
};

export function aktifYetkiliOturumuAyarla(
  kullanici: Kullanici | null,
  aktifSubeId: string = ''
): void {
  if (!yetkiliSubeKullanicisiMi(kullanici)) {
    aktifOturum = { kullanici: null, aktifSubeId: '' };
    return;
  }
  aktifOturum = {
    kullanici,
    aktifSubeId: String(aktifSubeId || '').trim(),
  };
}

export function aktifYetkiliOturumuTemizle(): void {
  aktifOturum = { kullanici: null, aktifSubeId: '' };
}

export function aktifYetkiliOturumuGetir(): AktifOturumDurumu {
  return aktifOturum;
}

export function yetkiliYazmaIzniniDogrula(hedefSubeId?: string): {
  yetkili: boolean;
  hata?: string;
  kullanici?: Kullanici;
} {
  if (!yetkiliSubeKullanicisiMi(aktifOturum.kullanici)) {
    return {
      yetkili: false,
      hata: 'Bu işlem için onaylı şube yöneticisi oturumu açmanız gerekiyor.',
    };
  }

  const temizHedefSube = String(hedefSubeId || '').trim();
  if (temizHedefSube && aktifOturum.aktifSubeId && temizHedefSube !== aktifOturum.aktifSubeId) {
    return {
      yetkili: false,
      hata: 'Yalnızca aktif olarak yönettiğiniz şube üzerinde işlem yapabilirsiniz.',
    };
  }

  return {
    yetkili: true,
    kullanici: aktifOturum.kullanici,
  };
}

export function korumaliKoleksiyonMu(koleksiyonAdi: string): boolean {
  return KORUMALI_SUBE_KOLEKSIYONLARI.has(koleksiyonAdi);
}
