import React, { createContext, useCallback, useContext, useState } from 'react';
import { GelAlSubesi, Kullanici } from '@/src/veritabani/VeriTipleri';
import { GirisGuvenlikKontrolu, veritabanindanKullaniciGirisYaptir, YETKISIZ_GIRIS_MESAJI, yetkiliSubeKullanicisiMi } from '@/src/MalzemeCekmeceleri/Kullanici/kullaniciGirisServisi';
import { aktifYetkiliOturumuAyarla, aktifYetkiliOturumuTemizle } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { aktifSubeyiCoz, gelAlSubeleriGetir } from '@/src/MalzemeCekmeceleri/gelAlSubeleriGetir';
import { androidOturumKapatBildir } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';
import { SECILI_SUBE_ANAHTARI, kayitliYetkiliKullaniciOku, oturumDepoyuTemizle, seciliSubeIdKaydet, seciliSubeIdOku } from './oturumDepolamaYardimcisi';
import { useOturumGuvenlikIzleyici } from './useOturumGuvenlikIzleyici';

export type GirisYaniti = { basarili: boolean; hata?: string; kalanKilitSaniyesi?: number };

interface SubeKullaniciHafizaTipi {
  aktifKullanici: Kullanici | null; yukleniyor: boolean; subeler: GelAlSubesi[]; subeYukleniyor: boolean;
  aktifSube: GelAlSubesi | null; aktifSubeId: string; yetkisizYonlendirmeMesaji: string;
  yetkisizYonlendirmeMesajiniTemizle: () => void; subeSec: (subeId: string) => void;
  subeGuncelle: (subeId: string, guncelVeri: Partial<GelAlSubesi>) => Promise<boolean>;
  girisYap: (telefon: string, sifre: string, guvenlik?: GirisGuvenlikKontrolu) => Promise<GirisYaniti>;
  cikisYap: () => void; panelDegistir: (panel: string) => void;
}

const KullaniciContext = createContext<SubeKullaniciHafizaTipi | undefined>(undefined);

export const KullaniciSaglayici: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [aktifKullanici, setAktifKullanici] = useState<Kullanici | null>(() => kayitliYetkiliKullaniciOku());
  const [secilenSubeId, setSecilenSubeId] = useState<string>(() => seciliSubeIdOku());
  const [yukleniyor, setYukleniyor] = useState(false);
  const [yetkisizYonlendirmeMesaji, setYetkisizYonlendirmeMesaji] = useState('');
  const rolYetkiliMi = yetkiliSubeKullanicisiMi(aktifKullanici);
  const { subeler, yukleniyor: subeYukleniyor, subeGuncelle } = gelAlSubeleriGetir(rolYetkiliMi);
  const aktifSube = rolYetkiliMi ? aktifSubeyiCoz(subeler, aktifKullanici?.sube_id, secilenSubeId) : null;
  const aktifSubeId = String(aktifSube?.id || aktifSube?.kimlik || '').trim();
  const cikisYap = useCallback(() => {
    setAktifKullanici(null); setSecilenSubeId(''); aktifYetkiliOturumuTemizle(); oturumDepoyuTemizle(); androidOturumKapatBildir();
  }, []);
  useOturumGuvenlikIzleyici(rolYetkiliMi, aktifKullanici, aktifSubeId, cikisYap, setYetkisizYonlendirmeMesaji);
  const yetkisizYonlendirmeMesajiniTemizle = useCallback(() => setYetkisizYonlendirmeMesaji(''), []);
  const subeSec = (id: string) => { const t = String(id || '').trim(); if (rolYetkiliMi && t) { setSecilenSubeId(t); seciliSubeIdKaydet(t); } };
  const girisYap = async (telefon: string, sifre: string, guvenlik?: GirisGuvenlikKontrolu): Promise<GirisYaniti> => {
    setYukleniyor(true);
    try {
      const sonuc = await veritabanindanKullaniciGirisYaptir(telefon, sifre, guvenlik);
      if (!sonuc.kullanici) return { basarili: false, hata: sonuc.hata || 'Telefon numarası veya şifre hatalı.', kalanKilitSaniyesi: sonuc.kalanKilitSaniyesi };
      if (!yetkiliSubeKullanicisiMi(sonuc.kullanici)) return { basarili: false, hata: YETKISIZ_GIRIS_MESAJI };
      setSecilenSubeId(''); setYetkisizYonlendirmeMesaji('');
      try { localStorage.removeItem(SECILI_SUBE_ANAHTARI); } catch {}
      aktifYetkiliOturumuAyarla(sonuc.kullanici, ''); setAktifKullanici(sonuc.kullanici);
      return { basarili: true };
    } catch { return { basarili: false, hata: 'Bağlantı sırasında bir sorun oluştu. Lütfen tekrar deneyin.' }; } finally { setYukleniyor(false); }
  };
  return <KullaniciContext.Provider value={{ aktifKullanici, yukleniyor, subeler, subeYukleniyor, aktifSube, aktifSubeId, yetkisizYonlendirmeMesaji, yetkisizYonlendirmeMesajiniTemizle, subeSec, subeGuncelle, girisYap, cikisYap, panelDegistir: () => {} }}>{children}</KullaniciContext.Provider>;
};

export const kullaniciHafizasiKullan = (): SubeKullaniciHafizaTipi => {
  const ctx = useContext(KullaniciContext);
  if (!ctx) throw new Error('kullaniciHafizasiKullan, KullaniciSaglayici içinde kullanılmalıdır');
  return ctx;
};
