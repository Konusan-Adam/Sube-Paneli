import { androidZilSustur, sesSeviyesiniSinirla, zilAyarlariniOku } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';
import { sesDalgaDurdur, sesMotorunuAl, tekDalgaYedekCal } from './sirenSesMotoru';
import { sirenDurumunuAyarla, subeSirenDinle, subeSireniCaliyorMu, subeZilAktifMi, zilDurumKaydet, zilKaynagiCoz } from './subeZilAyarServisi';
import { subeZilOnizlemeCal, subeZilOnizlemeDurdur } from './subeZilOnizlemeServisi';

let sirenAraligi: ReturnType<typeof setInterval> | null = null;
let aktifSesOgesi: HTMLAudioElement | null = null;

if (typeof window !== 'undefined') {
  const kilidiAc = () => { sesMotorunuAl(); };
  window.addEventListener('click', kilidiAc, { once: true });
  window.addEventListener('touchstart', kilidiAc, { once: true });
  window.addEventListener('afyon-android-sustur', () => subeSireniniDurdur());
}

export function subeZilAyariniDegistir(aktif: boolean): void {
  zilDurumKaydet(aktif);
  if (!aktif) subeSireniniDurdur();
}

function yedekDonguBaslat(sesSeviyesi: number): void {
  tekDalgaYedekCal(sesSeviyesi);
  if (!sirenAraligi) {
    sirenAraligi = setInterval(() => {
      if (!subeZilAktifMi()) return subeSireniniDurdur();
      tekDalgaYedekCal(sesSeviyesi);
    }, 2200);
  }
}

export function subeSireniniBaslat(): void {
  if (!subeZilAktifMi() || subeSireniCaliyorMu()) return;
  sirenDurumunuAyarla(true);
  const ayar = zilAyarlariniOku();
  const sesSeviyesi = sesSeviyesiniSinirla(ayar.sesSeviyesi);
  try {
    const ses = new Audio(zilKaynagiCoz(ayar.seciliKimlik, ayar.ozelSesVeriUrl));
    ses.loop = true;
    ses.volume = sesSeviyesi;
    aktifSesOgesi = ses;
    ses.play().catch(() => { aktifSesOgesi = null; yedekDonguBaslat(sesSeviyesi); });
  } catch { yedekDonguBaslat(sesSeviyesi); }
}

export function subeSireniniDurdur(): void {
  androidZilSustur();
  if (sirenAraligi) { clearInterval(sirenAraligi); sirenAraligi = null; }
  if (aktifSesOgesi) {
    try { aktifSesOgesi.pause(); aktifSesOgesi.currentTime = 0; } catch {}
    aktifSesOgesi = null;
  }
  sesDalgaDurdur();
  sirenDurumunuAyarla(false);
}

export const subeSiparisZiliCal = (): void => subeSireniniBaslat();
export { subeSireniCaliyorMu, subeSirenDinle, subeZilAktifMi, subeZilOnizlemeCal, subeZilOnizlemeDurdur };
