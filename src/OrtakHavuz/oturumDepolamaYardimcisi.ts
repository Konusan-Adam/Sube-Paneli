import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { yetkiliSubeKullanicisiMi } from '@/src/MalzemeCekmeceleri/Kullanici/kullaniciGirisServisi';
import { aktifYetkiliOturumuAyarla, aktifYetkiliOturumuTemizle } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';

export const OTURUM_ANAHTARI = 'afyon_sube_paneli_oturum';
export const SECILI_SUBE_ANAHTARI = 'afyon_sube_paneli_secili_sube';
const OTURUM_SURESI_MS = 12 * 60 * 60 * 1000;

interface KayitliOturum { kullanici?: Kullanici; sonGecerlilikMs?: number; }

export function oturumKullanicisiniTemizle(k: Kullanici): Kullanici {
  const { sifre: _s, parola: _p, guvenlik_cevabi: _c, guvenlik_sorusu: _gs, ...temiz } = k as Kullanici & { sifre?: string; parola?: string };
  return temiz;
}

export function oturumKaydet(k: Kullanici): void {
  try {
    const kayit: KayitliOturum = { kullanici: oturumKullanicisiniTemizle(k), sonGecerlilikMs: Date.now() + OTURUM_SURESI_MS };
    localStorage.setItem(OTURUM_ANAHTARI, JSON.stringify(kayit));
  } catch {}
}

export function kayitliYetkiliKullaniciOku(): Kullanici | null {
  try {
    const ham = localStorage.getItem(OTURUM_ANAHTARI);
    if (!ham) return null;
    const ayrilmis = JSON.parse(ham) as KayitliOturum | Kullanici;
    const suresiDoldu = typeof (ayrilmis as KayitliOturum).sonGecerlilikMs === 'number' && (ayrilmis as KayitliOturum).sonGecerlilikMs! < Date.now();
    const kullanici = (ayrilmis as KayitliOturum).kullanici || (ayrilmis as Kullanici);
    if (!suresiDoldu && yetkiliSubeKullanicisiMi(kullanici)) {
      const temiz = oturumKullanicisiniTemizle(kullanici);
      aktifYetkiliOturumuAyarla(temiz, '');
      return temiz;
    }
    localStorage.removeItem(OTURUM_ANAHTARI);
    aktifYetkiliOturumuTemizle();
    return null;
  } catch { aktifYetkiliOturumuTemizle(); return null; }
}

export function seciliSubeIdOku(): string {
  try { return localStorage.getItem(SECILI_SUBE_ANAHTARI) || ''; } catch { return ''; }
}

export function seciliSubeIdKaydet(subeId: string): void {
  try { localStorage.setItem(SECILI_SUBE_ANAHTARI, subeId); } catch {}
}

export function oturumDepoyuTemizle(): void {
  try { localStorage.removeItem(OTURUM_ANAHTARI); localStorage.removeItem(SECILI_SUBE_ANAHTARI); } catch {}
}
