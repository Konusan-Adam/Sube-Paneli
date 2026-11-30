export const PENCERE_SURESI_MS = 60_000;
export const AZAMI_DENEME_SAYISI = 5;
export const KILIT_SURESI_MS = 55_000;
export const ASGARI_FORM_SURESI_MS = 1_500;
const HIZ_SINIRI_ANAHTARI = 'afyon_sube_giris_hiz_siniri_v1';

export interface HizSiniriKaydi {
  denemeZamanlari: number[];
  kilitBitisZamani: number;
}

let bellekKaydi: HizSiniriKaydi = { denemeZamanlari: [], kilitBitisZamani: 0 };

export function kaydiOku(): HizSiniriKaydi {
  const simdi = Date.now();
  let kayit: HizSiniriKaydi = bellekKaydi;
  if (typeof window !== 'undefined') {
    try {
      const ham = localStorage.getItem(HIZ_SINIRI_ANAHTARI);
      if (ham) {
        const p = JSON.parse(ham) as Partial<HizSiniriKaydi>;
        kayit = {
          denemeZamanlari: Array.isArray(p.denemeZamanlari)
            ? p.denemeZamanlari.filter((z) => typeof z === 'number' && Number.isFinite(z) && z <= simdi)
            : [],
          kilitBitisZamani: typeof p.kilitBitisZamani === 'number' && Number.isFinite(p.kilitBitisZamani) ? p.kilitBitisZamani : 0,
        };
      }
    } catch { kayit = bellekKaydi; }
  }
  bellekKaydi = {
    denemeZamanlari: kayit.denemeZamanlari.filter((z) => simdi - z < PENCERE_SURESI_MS),
    kilitBitisZamani: kayit.kilitBitisZamani > simdi ? kayit.kilitBitisZamani : 0,
  };
  return bellekKaydi;
}

export function kaydiYaz(kayit: HizSiniriKaydi): void {
  bellekKaydi = kayit;
  if (typeof window !== 'undefined') {
    try { localStorage.setItem(HIZ_SINIRI_ANAHTARI, JSON.stringify(kayit)); } catch {}
  }
}
