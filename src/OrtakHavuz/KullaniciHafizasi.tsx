import React, { createContext, useContext, useState, useEffect } from 'react';
import { GelAlSubesi, Kullanici } from '@/src/veritabani/VeriTipleri';
import {
  subeMuduruRoluGecerliMi,
  veritabanindanKullaniciGirisYaptir,
  YETKISIZ_GIRIS_MESAJI,
} from '@/src/MalzemeCekmeceleri/Kullanici/kullaniciGirisServisi';
import {
  aktifSubeyiCoz,
  gelAlSubeleriGetir,
} from '@/src/MalzemeCekmeceleri/gelAlSubeleriGetir';
import { auth } from '@/src/veritabani/FirebaseIstemcisi';
import {
  androidOturumBildir,
  androidOturumKapatBildir,
  androidZilAyariniSenkronizeEt,
} from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';

export type GirisYaniti = { basarili: boolean; hata?: string };

interface SubeKullaniciHafizaTipi {
  aktifKullanici: Kullanici | null;
  yukleniyor: boolean;
  subeler: GelAlSubesi[];
  subeYukleniyor: boolean;
  aktifSube: GelAlSubesi | null;
  aktifSubeId: string;
  subeSec: (subeId: string) => void;
  subeGuncelle: (subeId: string, guncelVeri: Partial<GelAlSubesi>) => Promise<boolean>;
  girisYap: (telefon: string, sifre: string) => Promise<GirisYaniti>;
  cikisYap: () => void;
  panelDegistir: (panel: string) => void;
}

const OTURUM_ANAHTARI = 'afyon_sube_paneli_oturum';
const SECILI_SUBE_ANAHTARI = 'afyon_sube_paneli_secili_sube';
const KullaniciContext = createContext<SubeKullaniciHafizaTipi | undefined>(undefined);

function gecerliSubeMuduruOturumuMu(k: Kullanici | null | undefined): k is Kullanici {
  if (!k) return false;
  return subeMuduruRoluGecerliMi(k.rol);
}

export const KullaniciSaglayici: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [aktifKullanici, setAktifKullanici] = useState<Kullanici | null>(() => {
    try {
      const kayit = localStorage.getItem(OTURUM_ANAHTARI);
      if (!kayit) return null;
      const parsed = JSON.parse(kayit) as Kullanici;
      if (gecerliSubeMuduruOturumuMu(parsed)) {
        return parsed;
      }
      localStorage.removeItem(OTURUM_ANAHTARI);
      return null;
    } catch {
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

  const rolYetkiliMi = gecerliSubeMuduruOturumuMu(aktifKullanici);
  const { subeler, yukleniyor: subeYukleniyor, subeGuncelle } = gelAlSubeleriGetir(rolYetkiliMi);

  const aktifSube = rolYetkiliMi
    ? aktifSubeyiCoz(subeler, aktifKullanici?.sube_id, secilenSubeId)
    : null;
  const aktifSubeId = String(aktifSube?.id || aktifSube?.kimlik || '').trim();

  useEffect(() => {
    let iptal = false;
    if (rolYetkiliMi && aktifKullanici) {
      localStorage.setItem(OTURUM_ANAHTARI, JSON.stringify(aktifKullanici));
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
      localStorage.removeItem(OTURUM_ANAHTARI);
      androidOturumKapatBildir();
    }
    return () => {
      iptal = true;
    };
  }, [rolYetkiliMi, aktifKullanici, aktifSubeId]);

  const subeSec = (yeniSubeId: string) => {
    const temizId = String(yeniSubeId || '').trim();
    if (!temizId) return;
    setSecilenSubeId(temizId);
    try {
      localStorage.setItem(SECILI_SUBE_ANAHTARI, temizId);
    } catch {
      // Depolama hatası akışı kesmesin
    }
  };

  const girisYap = async (telefon: string, sifre: string): Promise<GirisYaniti> => {
    setYukleniyor(true);
    try {
      const sonuc = await veritabanindanKullaniciGirisYaptir(telefon, sifre);
      if (!sonuc.kullanici) {
        return { basarili: false, hata: sonuc.hata || 'Telefon numarası veya şifre hatalı.' };
      }

      if (!gecerliSubeMuduruOturumuMu(sonuc.kullanici)) {
        return { basarili: false, hata: YETKISIZ_GIRIS_MESAJI };
      }

      setSecilenSubeId('');
      try {
        localStorage.removeItem(SECILI_SUBE_ANAHTARI);
      } catch {
        // Depolama hatası akışı kesmesin
      }
      setAktifKullanici(sonuc.kullanici);
      return { basarili: true };
    } catch {
      return { basarili: false, hata: 'Bağlantı sırasında bir sorun oluştu. Lütfen tekrar deneyin.' };
    } finally {
      setYukleniyor(false);
    }
  };

  const cikisYap = () => {
    setAktifKullanici(null);
    setSecilenSubeId('');
    try {
      localStorage.removeItem(OTURUM_ANAHTARI);
      localStorage.removeItem(SECILI_SUBE_ANAHTARI);
    } catch {
      // Depolama hatası akışı kesmesin
    }
    androidOturumKapatBildir();
  };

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

