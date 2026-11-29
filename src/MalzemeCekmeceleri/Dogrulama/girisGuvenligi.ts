/**
 * Şube Paneli Giriş Güvenliği Yardımcıları
 * - Görünmez bot tuzağı (Honeypot) doğrulaması
 * - Form açılış süresi kontrolü (en az 1.5 saniye insan etkileşimi)
 * - Hız sınırı / bekleme kilidi (1 dakikada 5 deneme sonrası 55 saniye kilit)
 */

export const PENCERE_SURESI_MS = 60_000;
export const AZAMI_DENEME_SAYISI = 5;
export const KILIT_SURESI_MS = 55_000; // 45-60 saniye aralığında güvenli kilit süresi
export const ASGARI_FORM_SURESI_MS = 1_500;

const HIZ_SINIRI_ANAHTARI = 'afyon_sube_giris_hiz_siniri_v1';

interface HizSiniriKaydi {
  denemeZamanlari: number[];
  kilitBitisZamani: number;
}

let bellekKaydi: HizSiniriKaydi = {
  denemeZamanlari: [],
  kilitBitisZamani: 0,
};

function kaydiOku(): HizSiniriKaydi {
  const simdi = Date.now();
  let kayit: HizSiniriKaydi = bellekKaydi;

  if (typeof window !== 'undefined') {
    try {
      const ham = localStorage.getItem(HIZ_SINIRI_ANAHTARI);
      if (ham) {
        const ayristirilmis = JSON.parse(ham) as Partial<HizSiniriKaydi>;
        const zamanlar = Array.isArray(ayristirilmis.denemeZamanlari)
          ? ayristirilmis.denemeZamanlari.filter(
              (z) => typeof z === 'number' && Number.isFinite(z) && z <= simdi
            )
          : [];
        const kilit =
          typeof ayristirilmis.kilitBitisZamani === 'number' &&
          Number.isFinite(ayristirilmis.kilitBitisZamani)
            ? ayristirilmis.kilitBitisZamani
            : 0;
        kayit = { denemeZamanlari: zamanlar, kilitBitisZamani: kilit };
      }
    } catch {
      kayit = bellekKaydi;
    }
  }

  const aktifPencere = kayit.denemeZamanlari.filter((z) => simdi - z < PENCERE_SURESI_MS);
  const guncelKilit = kayit.kilitBitisZamani > simdi ? kayit.kilitBitisZamani : 0;

  bellekKaydi = {
    denemeZamanlari: aktifPencere,
    kilitBitisZamani: guncelKilit,
  };
  return bellekKaydi;
}

function kaydiYaz(kayit: HizSiniriKaydi): void {
  bellekKaydi = kayit;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(HIZ_SINIRI_ANAHTARI, JSON.stringify(kayit));
    } catch {
      // Depolama hatası bellek içi kilidi engellemesin
    }
  }
}

export function girisKilitDurumunuAl(): {
  kilitliMi: boolean;
  kalanSaniye: number;
  kalanDeneme: number;
} {
  const simdi = Date.now();
  const kayit = kaydiOku();

  if (kayit.kilitBitisZamani > simdi) {
    const kalanSaniye = Math.max(1, Math.ceil((kayit.kilitBitisZamani - simdi) / 1000));
    return {
      kilitliMi: true,
      kalanSaniye,
      kalanDeneme: 0,
    };
  }

  return {
    kilitliMi: false,
    kalanSaniye: 0,
    kalanDeneme: Math.max(0, AZAMI_DENEME_SAYISI - kayit.denemeZamanlari.length),
  };
}

export function basarisizGirisDenemesiKaydet(): {
  kilitliMi: boolean;
  kalanSaniye: number;
  kalanDeneme: number;
} {
  const simdi = Date.now();
  const kayit = kaydiOku();

  if (kayit.kilitBitisZamani > simdi) {
    return girisKilitDurumunuAl();
  }

  const guncelDenemeler = [...kayit.denemeZamanlari, simdi].filter(
    (z) => simdi - z < PENCERE_SURESI_MS
  );

  if (guncelDenemeler.length >= AZAMI_DENEME_SAYISI) {
    const yeniKayit: HizSiniriKaydi = {
      denemeZamanlari: [],
      kilitBitisZamani: simdi + KILIT_SURESI_MS,
    };
    kaydiYaz(yeniKayit);
    return {
      kilitliMi: true,
      kalanSaniye: Math.ceil(KILIT_SURESI_MS / 1000),
      kalanDeneme: 0,
    };
  }

  kaydiYaz({
    denemeZamanlari: guncelDenemeler,
    kilitBitisZamani: 0,
  });

  return {
    kilitliMi: false,
    kalanSaniye: 0,
    kalanDeneme: Math.max(0, AZAMI_DENEME_SAYISI - guncelDenemeler.length),
  };
}

export function girisDenemeSayaciniSifirla(): void {
  kaydiYaz({ denemeZamanlari: [], kilitBitisZamani: 0 });
}

export function botTuzagiTetiklendiMi(tuzakDegeri: string): boolean {
  return Boolean(tuzakDegeri && tuzakDegeri.trim().length > 0);
}

export function formAcilisSuresiGecerliMi(acilisZamaniMs: number): boolean {
  if (!Number.isFinite(acilisZamaniMs) || acilisZamaniMs <= 0) return false;
  return Date.now() - acilisZamaniMs >= ASGARI_FORM_SURESI_MS;
}
