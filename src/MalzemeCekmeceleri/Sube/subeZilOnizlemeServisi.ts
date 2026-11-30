import { SeciliZilKimligi, sesSeviyesiniSinirla } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';
import { tekDalgaYedekCal } from './sirenSesMotoru';
import { zilKaynagiCoz } from './subeZilAyarServisi';

let onizlemeSesOgesi: HTMLAudioElement | null = null;

export function subeZilOnizlemeDurdur(): void {
  if (!onizlemeSesOgesi) return;
  try {
    onizlemeSesOgesi.pause();
    onizlemeSesOgesi.currentTime = 0;
  } catch {}
  onizlemeSesOgesi = null;
}

export function subeZilOnizlemeCal(
  kimlik: SeciliZilKimligi,
  sesSeviyesi: number,
  ozelSesVeriUrl?: string,
  bittiGeriCagirim?: () => void
): void {
  subeZilOnizlemeDurdur();
  const kaynak = zilKaynagiCoz(kimlik, ozelSesVeriUrl);
  try {
    const ses = new Audio(kaynak);
    ses.loop = false;
    ses.volume = sesSeviyesiniSinirla(sesSeviyesi);
    const bitir = () => {
      if (onizlemeSesOgesi === ses) onizlemeSesOgesi = null;
      bittiGeriCagirim?.();
    };
    ses.onended = bitir;
    ses.onerror = bitir;
    onizlemeSesOgesi = ses;
    ses.play().catch(() => {
      tekDalgaYedekCal(sesSeviyesi);
      bittiGeriCagirim?.();
    });
  } catch {
    tekDalgaYedekCal(sesSeviyesi);
    bittiGeriCagirim?.();
  }
}
