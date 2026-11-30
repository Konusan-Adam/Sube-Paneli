import { Kullanici } from '@/src/veritabani/VeriTipleri';
import {
  YETKILI_SUBE_ROLLERI,
  YETKISIZ_ROLLER,
  YETKISIZ_GIRIS_MESAJI,
  KORUMALI_SUBE_KOLEKSIYONLARI,
  subeMuduruRoluGecerliMi,
  kullaniciOnayliMi,
  yetkiliSubeKullanicisiMi,
  korumaliKoleksiyonMu,
} from './yetkiSabitleri';

export {
  YETKILI_SUBE_ROLLERI,
  YETKISIZ_ROLLER,
  YETKISIZ_GIRIS_MESAJI,
  KORUMALI_SUBE_KOLEKSIYONLARI,
  subeMuduruRoluGecerliMi,
  kullaniciOnayliMi,
  yetkiliSubeKullanicisiMi,
  korumaliKoleksiyonMu,
};

interface AktifOturumDurumu {
  kullanici: Kullanici | null;
  aktifSubeId: string;
}

let aktifOturum: AktifOturumDurumu = { kullanici: null, aktifSubeId: '' };

export function aktifYetkiliOturumuAyarla(kullanici: Kullanici | null, aktifSubeId: string = ''): void {
  aktifOturum = yetkiliSubeKullanicisiMi(kullanici)
    ? { kullanici, aktifSubeId: String(aktifSubeId || '').trim() }
    : { kullanici: null, aktifSubeId: '' };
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
    return { yetkili: false, hata: 'Bu işlem için onaylı şube yöneticisi oturumu açmanız gerekiyor.' };
  }
  const temizHedef = String(hedefSubeId || '').trim();
  if (temizHedef && aktifOturum.aktifSubeId && temizHedef !== aktifOturum.aktifSubeId) {
    return { yetkili: false, hata: 'Yalnızca aktif olarak yönettiğiniz şube üzerinde işlem yapabilirsiniz.' };
  }
  return { yetkili: true, kullanici: aktifOturum.kullanici };
}
