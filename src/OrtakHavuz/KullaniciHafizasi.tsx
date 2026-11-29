import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { GelAlSubesi, Kullanici } from '@/src/veritabani/VeriTipleri';
import {
  GirisGuvenlikKontrolu,
  veritabanindanKullaniciGirisYaptir,
  YETKISIZ_GIRIS_MESAJI,
  yetkiliSubeKullanicisiMi,
} from '@/src/MalzemeCekmeceleri/Kullanici/kullaniciGirisServisi';
import {
  aktifYetkiliOturumuAyarla,
  aktifYetkiliOturumuTemizle,
} from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import {
  aktifSubeyiCoz,
  gelAlSubeleriGetir,
} from '@/src/MalzemeCekmeceleri/gelAlSubeleriGetir';
import { auth, canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeyiCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import {
  androidOturumBildir,
  androidOturumKapatBildir,
  androidZilAyariniSenkronizeEt,
} from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';

export type GirisYaniti = {
  basarili: boolean;
  hata?: string;
  kalanKilitSaniyesi?: number;
};

interface SubeKullaniciHafizaTipi {
  aktifKullanici: Kullanici | null;
  yukleniyor: boolean;
  subeler: GelAlSubesi[];
  subeYukleniyor: boolean;
  aktifSube: GelAlSubesi | null;
  aktifSubeId: string;
  yetkisizYonlendirmeMesaji: string;
  yetkisizYonlendirmeMesajiniTemizle: () => void;
  subeSec: (subeId: string) => void;
  subeGuncelle: (subeId: string, guncelVeri: Partial<GelAlSubesi>) => Promise<boolean>;
  girisYap: (
    telefon: string,
    sifre: string,
    guvenlik?: GirisGuvenlikKontrolu
  ) => Promise<GirisYaniti>;
  cikisYap: () => void;
  panelDegistir: (panel: string) => void;
}

const OTURUM_ANAHTARI = 'afyon_sube_paneli_oturum';
const SECILI_SUBE_ANAHTARI = 'afyon_sube_paneli_secili_sube';
const KullaniciContext = createContext<SubeKullaniciHafizaTipi | undefined>(undefined);

export const KullaniciSaglayici: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [aktifKullanici, setAktifKullanici] = useState<Kullanici | null>(() => {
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
  });
  const [secilenSubeId, setSecilenSubeId] = useState<string>(() => {
    try {
      return localStorage.getItem(SECILI_SUBE_ANAHTARI) || '';
    } catch {
      return '';
    }
  });
  const [yukleniyor, setYukleniyor] = useState<boolean>(false);
  const [yetkisizYonlendirmeMesaji, setYetkisizYonlendirmeMesaji] = useState<string>('');

  const rolYetkiliMi = yetkiliSubeKullanicisiMi(aktifKullanici);
  const { subeler, yukleniyor: subeYukleniyor, subeGuncelle } = gelAlSubeleriGetir(rolYetkiliMi);

  const aktifSube = rolYetkiliMi
    ? aktifSubeyiCoz(subeler, aktifKullanici?.sube_id, secilenSubeId)
    : null;
  const aktifSubeId = String(aktifSube?.id || aktifSube?.kimlik || '').trim();

  const cikisYap = useCallback(() => {
    setAktifKullanici(null);
    setSecilenSubeId('');
    aktifYetkiliOturumuTemizle();
    try {
      localStorage.removeItem(OTURUM_ANAHTARI);
      localStorage.removeItem(SECILI_SUBE_ANAHTARI);
    } catch {
      // Depolama hatası akışı kesmesin
    }
    androidOturumKapatBildir();
  }, []);

  // Oturum açmamış veya yetkisiz kullanıcıların doğrudan URL (/stoklar, /siparisler, /tedarik vb.) ile
  // yönetim yollarına erişmesini engelle ve giriş ekranına yönlendir
  useEffect(() => {
    if (typeof window === 'undefined' || rolYetkiliMi) return;
    const yol = window.location.pathname || '/';
    const hash = window.location.hash || '';
    if ((yol !== '/' && yol !== '/index.html') || Boolean(hash)) {
      try {
        window.history.replaceState(null, '', '/');
      } catch {
        // Ortam history güncellemesini kısıtlarsa sessizce devam et
      }
      setYetkisizYonlendirmeMesaji(
        'Yönetim ekranlarına doğrudan URL ile erişmek için onaylı şube yöneticisi oturumu açmalısınız.'
      );
    }
  }, [rolYetkiliMi]);

  // Yetkili oturum ve çözülen gerçek şube bilgisini bellek içi yazma koruyucusuna ve Android köprüsüne senkronize et
  useEffect(() => {
    let iptal = false;
    if (rolYetkiliMi && aktifKullanici) {
      aktifYetkiliOturumuAyarla(aktifKullanici, aktifSubeId);
      try {
        localStorage.setItem(OTURUM_ANAHTARI, JSON.stringify(aktifKullanici));
      } catch {
        // Depolama hatası akışı kesmesin
      }
      if (!aktifSubeId) {
        return () => {
          iptal = true;
        };
      }
      const belirteciAlVeBildir = async () => {
        let belirtec = '';
        try {
          if (auth.currentUser) {
            belirtec = await auth.currentUser.getIdToken();
          }
        } catch {
          belirtec = '';
        }
        if (!iptal) {
          androidOturumBildir(aktifKullanici, belirtec, aktifSubeId);
          androidZilAyariniSenkronizeEt();
        }
      };
      void belirteciAlVeBildir();
    } else {
      aktifYetkiliOturumuTemizle();
      try {
        localStorage.removeItem(OTURUM_ANAHTARI);
      } catch {
        // Depolama hatası akışı kesmesin
      }
      androidOturumKapatBildir();
    }
    return () => {
      iptal = true;
    };
  }, [rolYetkiliMi, aktifKullanici, aktifSubeId]);

  // Aktif kullanıcının Firestore kaydını canlı doğrula: Süper Admin askıya alır, onayını kaldırır
  // veya localStorage elle sahte kayıtla değiştirilirse anında oturumu sonlandır
  const aktifKullaniciBelgeId = String(aktifKullanici?.id || aktifKullanici?.kimlik || '').trim();
  useEffect(() => {
    if (!rolYetkiliMi || !aktifKullaniciBelgeId || !canliFirebaseAktifMi()) return;

    const durdur = belgeyiCanliDinle<Kullanici>(
      'kullanicilar',
      aktifKullaniciBelgeId,
      (guncelKullanici) => {
        if (!guncelKullanici || !yetkiliSubeKullanicisiMi(guncelKullanici)) {
          setYetkisizYonlendirmeMesaji(
            'Hesap yetkiniz kaldırıldığı veya askıya alındığı için oturumunuz güvenli şekilde kapatıldı.'
          );
          cikisYap();
        }
      },
      () => {
        // İzin hatası durumunda çevrimdışı oturum hatası fırlatma
      }
    );

    return () => durdur();
  }, [rolYetkiliMi, aktifKullaniciBelgeId, cikisYap]);

  const subeSec = (yeniSubeId: string) => {
    if (!rolYetkiliMi) return;
    const temizId = String(yeniSubeId || '').trim();
    if (!temizId) return;
    setSecilenSubeId(temizId);
    try {
      localStorage.setItem(SECILI_SUBE_ANAHTARI, temizId);
    } catch {
      // Depolama hatası akışı kesmesin
    }
  };

  const girisYap = async (
    telefon: string,
    sifre: string,
    guvenlik?: GirisGuvenlikKontrolu
  ): Promise<GirisYaniti> => {
    setYukleniyor(true);
    try {
      const sonuc = await veritabanindanKullaniciGirisYaptir(telefon, sifre, guvenlik);
      if (!sonuc.kullanici) {
        return {
          basarili: false,
          hata: sonuc.hata || 'Telefon numarası veya şifre hatalı.',
          kalanKilitSaniyesi: sonuc.kalanKilitSaniyesi,
        };
      }

      if (!yetkiliSubeKullanicisiMi(sonuc.kullanici)) {
        return { basarili: false, hata: YETKISIZ_GIRIS_MESAJI };
      }

      setSecilenSubeId('');
      setYetkisizYonlendirmeMesaji('');
      try {
        localStorage.removeItem(SECILI_SUBE_ANAHTARI);
      } catch {
        // Depolama hatası akışı kesmesin
      }
      aktifYetkiliOturumuAyarla(sonuc.kullanici, '');
      setAktifKullanici(sonuc.kullanici);
      return { basarili: true };
    } catch {
      return { basarili: false, hata: 'Bağlantı sırasında bir sorun oluştu. Lütfen tekrar deneyin.' };
    } finally {
      setYukleniyor(false);
    }
  };

  const yetkisizYonlendirmeMesajiniTemizle = useCallback(() => {
    setYetkisizYonlendirmeMesaji('');
  }, []);

  const panelDegistir = (_panel: string) => {};

  return (
    <KullaniciContext.Provider
      value={{
        aktifKullanici,
        yukleniyor,
        subeler,
        subeYukleniyor,
        aktifSube,
        aktifSubeId,
        yetkisizYonlendirmeMesaji,
        yetkisizYonlendirmeMesajiniTemizle,
        subeSec,
        subeGuncelle,
        girisYap,
        cikisYap,
        panelDegistir,
      }}
    >
      {children}
    </KullaniciContext.Provider>
  );
};

export const kullaniciHafizasiKullan = (): SubeKullaniciHafizaTipi => {
  const ctx = useContext(KullaniciContext);
  if (!ctx) {
    throw new Error('kullaniciHafizasiKullan, KullaniciSaglayici içinde kullanılmalıdır');
  }
  return ctx;
};


