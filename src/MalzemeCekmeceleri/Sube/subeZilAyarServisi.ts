import { HAZIR_ZIL_SESLERI, SeciliZilKimligi } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';

const ZIL_AYAR_ANAHTARI = 'afyon_sube_zil_aktif';
let sirenCaliyor = false;
const dinleyiciler = new Set<(caliyor: boolean) => void>();

export function sirenDurumunuAyarla(yeniDurum: boolean): void {
  if (sirenCaliyor === yeniDurum) return;
  sirenCaliyor = yeniDurum;
  for (const fn of dinleyiciler) {
    try {
      fn(sirenCaliyor);
    } catch {}
  }
}

export function subeSireniCaliyorMu(): boolean {
  return sirenCaliyor;
}

export function subeSirenDinle(geriCagirim: (caliyor: boolean) => void): () => void {
  dinleyiciler.add(geriCagirim);
  geriCagirim(sirenCaliyor);
  return () => {
    dinleyiciler.delete(geriCagirim);
  };
}

export function subeZilAktifMi(): boolean {
  if (typeof window === 'undefined') return true;
  return localStorage.getItem(ZIL_AYAR_ANAHTARI) !== 'kapali';
}

export function zilDurumKaydet(aktif: boolean): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ZIL_AYAR_ANAHTARI, aktif ? 'acik' : 'kapali');
}

export function zilKaynagiCoz(kimlik: SeciliZilKimligi, ozelSesVeriUrl?: string): string {
  if (kimlik === 'ozel_ses' && ozelSesVeriUrl) return ozelSesVeriUrl;
  const hazir = HAZIR_ZIL_SESLERI.find((z) => z.kimlik === kimlik);
  return hazir ? hazir.dosyaYolu : '/sesler/nukleer_siren.wav';
}
