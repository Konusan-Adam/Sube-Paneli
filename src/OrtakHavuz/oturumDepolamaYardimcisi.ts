import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { yetkiliSubeKullanicisiMi } from '@/src/MalzemeCekmeceleri/Kullanici/kullaniciGirisServisi';
import {
  aktifYetkiliOturumuAyarla,
  aktifYetkiliOturumuTemizle,
} from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';

export const OTURUM_ANAHTARI = 'afyon_sube_paneli_oturum';
export const SECILI_SUBE_ANAHTARI = 'afyon_sube_paneli_secili_sube';

export function kayitliYetkiliKullaniciOku(): Kullanici | null {
  try {
    const kayit = localStorage.getItem(OTURUM_ANAHTARI);
    if (!kayit) return null;
    const parsed = JSON.parse(kayit) as Kullanici;
    if (yetkiliSubeKullanicisiMi(parsed)) {
      aktifYetkiliOturumuAyarla(parsed, '');
      return parsed;
    }
    localStorage.removeItem(OTURUM_ANAHTARI);
    aktifYetkiliOturumuTemizle();
    return null;
  } catch {
    aktifYetkiliOturumuTemizle();
    return null;
  }
}

export function seciliSubeIdOku(): string {
  try { return localStorage.getItem(SECILI_SUBE_ANAHTARI) || ''; } catch { return ''; }
}

export function seciliSubeIdKaydet(subeId: string): void {
  try { localStorage.setItem(SECILI_SUBE_ANAHTARI, subeId); } catch {}
}

export function oturumDepoyuTemizle(): void {
  try {
    localStorage.removeItem(OTURUM_ANAHTARI);
    localStorage.removeItem(SECILI_SUBE_ANAHTARI);
  } catch {}
}
