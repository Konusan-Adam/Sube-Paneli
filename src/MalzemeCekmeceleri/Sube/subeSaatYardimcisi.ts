import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';

export interface SubeAyarGuncellemesi {
  acik_mi: boolean;
  acilis_saati: string;
  kapanis_saati: string;
  calisma_saatleri: string;
  hazirlanma_suresi?: string;
  telefon?: string;
  eposta?: string;
  youtube_canli_yayin_linki?: string;
}

export function saatiNormallestir(deger: string | undefined, varsayilan: string): string {
  if (!deger) return varsayilan;
  const eslesme = deger.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!eslesme) return varsayilan;
  const saat = Number(eslesme[1]);
  const dakika = Number(eslesme[2]);
  if (saat < 0 || saat > 23 || dakika < 0 || dakika > 59) return varsayilan;
  return `${String(saat).padStart(2, '0')}:${String(dakika).padStart(2, '0')}`;
}

export function subeSaatleriniCoze(sube: GelAlSubesi): { acilis: string; kapanis: string } {
  if (sube.acilis_saati && sube.kapanis_saati) {
    return {
      acilis: saatiNormallestir(sube.acilis_saati, '09:00'),
      kapanis: saatiNormallestir(sube.kapanis_saati, '22:00'),
    };
  }
  const metin = sube.calisma_saatleri || '';
  const eslesme = metin.match(/(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/);
  return {
    acilis: saatiNormallestir(sube.acilis_saati || eslesme?.[1], '09:00'),
    kapanis: saatiNormallestir(sube.kapanis_saati || eslesme?.[2], '22:00'),
  };
}

export function calismaSaatleriGecerliMi(acilis: string, kapanis: string): boolean {
  const [as, ad] = acilis.split(':').map(Number);
  const [ks, kd] = kapanis.split(':').map(Number);
  return as * 60 + ad < ks * 60 + kd;
}

export function hazirlanmaSuresiGecerliMi(deger: string): boolean {
  const temiz = deger.trim();
  if (!temiz) return true;
  return temiz.length <= 32 && /\d/.test(temiz);
}

export function subeEpostaGecerliMi(deger: string): boolean {
  const temiz = deger.trim();
  if (!temiz) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(temiz);
}

export function canliYayinLinkiGecerliMi(deger: string): boolean {
  const temiz = deger.trim();
  if (!temiz) return true;
  return /^https?:\/\/.+/i.test(temiz);
}
