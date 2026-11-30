import {
  PENCERE_SURESI_MS,
  AZAMI_DENEME_SAYISI,
  KILIT_SURESI_MS,
  ASGARI_FORM_SURESI_MS,
  kaydiOku,
  kaydiYaz,
} from './hizSiniriDeposu';

export { PENCERE_SURESI_MS, AZAMI_DENEME_SAYISI, KILIT_SURESI_MS, ASGARI_FORM_SURESI_MS };

export function girisKilitDurumunuAl(): { kilitliMi: boolean; kalanSaniye: number; kalanDeneme: number } {
  const simdi = Date.now();
  const kayit = kaydiOku();
  if (kayit.kilitBitisZamani > simdi) {
    return { kilitliMi: true, kalanSaniye: Math.max(1, Math.ceil((kayit.kilitBitisZamani - simdi) / 1000)), kalanDeneme: 0 };
  }
  return { kilitliMi: false, kalanSaniye: 0, kalanDeneme: Math.max(0, AZAMI_DENEME_SAYISI - kayit.denemeZamanlari.length) };
}

export function basarisizGirisDenemesiKaydet(): { kilitliMi: boolean; kalanSaniye: number; kalanDeneme: number } {
  const simdi = Date.now();
  const kayit = kaydiOku();
  if (kayit.kilitBitisZamani > simdi) return girisKilitDurumunuAl();

  const guncel = [...kayit.denemeZamanlari, simdi].filter((z) => simdi - z < PENCERE_SURESI_MS);
  if (guncel.length >= AZAMI_DENEME_SAYISI) {
    kaydiYaz({ denemeZamanlari: [], kilitBitisZamani: simdi + KILIT_SURESI_MS });
    return { kilitliMi: true, kalanSaniye: Math.ceil(KILIT_SURESI_MS / 1000), kalanDeneme: 0 };
  }
  kaydiYaz({ denemeZamanlari: guncel, kilitBitisZamani: 0 });
  return { kilitliMi: false, kalanSaniye: 0, kalanDeneme: Math.max(0, AZAMI_DENEME_SAYISI - guncel.length) };
}

export function girisDenemeSayaciniSifirla(): void {
  kaydiYaz({ denemeZamanlari: [], kilitBitisZamani: 0 });
}

export function botTuzagiTetiklendiMi(tuzakDegeri: string): boolean {
  return Boolean(tuzakDegeri && tuzakDegeri.trim().length > 0);
}

export function formAcilisSuresiGecerliMi(acilisZamaniMs: number): boolean {
  return Boolean(Number.isFinite(acilisZamaniMs) && acilisZamaniMs > 0 && Date.now() - acilisZamaniMs >= ASGARI_FORM_SURESI_MS);
}
