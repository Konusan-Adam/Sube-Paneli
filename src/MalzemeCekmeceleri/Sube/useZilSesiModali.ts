import React, { useEffect, useState } from 'react';
import {
  SeciliZilKimligi,
  ZilSesiAyarlari,
  androidPilOptimizasyonuIste,
  androidZilSustur,
  sesSeviyesiniSinirla,
  zilAyarlariniKaydetVeSenkronizeEt,
  zilAyarlariniOku,
} from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';
import { subeZilOnizlemeCal, subeZilOnizlemeDurdur } from './subeZilServisi';
import { ozelZilDosyasiOku } from './ozelSesYukleyici';

export function useZilSesiModali(acik: boolean) {
  const [ayarlar, setAyarlar] = useState<ZilSesiAyarlari>(() => zilAyarlariniOku());
  const [calinanOnizleme, setCalinanOnizleme] = useState<SeciliZilKimligi | null>(null);
  const [hataMesaji, setHataMesaji] = useState('');
  const [pilBilgisi, setPilBilgisi] = useState('');

  useEffect(() => {
    if (acik) { setAyarlar(zilAyarlariniOku()); setHataMesaji(''); setPilBilgisi(''); }
    else { subeZilOnizlemeDurdur(); setCalinanOnizleme(null); }
    return () => { subeZilOnizlemeDurdur(); };
  }, [acik]);

  const guncelAyarla = (yeni: ZilSesiAyarlari, ozelDegisti = false) => {
    setAyarlar(yeni);
    zilAyarlariniKaydetVeSenkronizeEt(yeni, ozelDegisti);
  };
  const melodiSec = (kimlik: SeciliZilKimligi) => { setHataMesaji(''); guncelAyarla({ ...ayarlar, seciliKimlik: kimlik }); };
  const sesSeviyesiDegistir = (v: number) => guncelAyarla({ ...ayarlar, sesSeviyesi: sesSeviyesiniSinirla(v) });
  const onizlemeDegistir = (kimlik: SeciliZilKimligi) => {
    if (calinanOnizleme === kimlik) { subeZilOnizlemeDurdur(); androidZilSustur(); setCalinanOnizleme(null); return; }
    setCalinanOnizleme(kimlik);
    subeZilOnizlemeCal(kimlik, ayarlar.sesSeviyesi, kimlik === 'ozel_ses' ? ayarlar.ozelSesVeriUrl : undefined, () =>
      setCalinanOnizleme((a) => (a === kimlik ? null : a))
    );
  };
  const ozelSesSecildi = (olay: React.ChangeEvent<HTMLInputElement>) => {
    const dosya = olay.target.files?.[0];
    olay.target.value = '';
    if (dosya) ozelZilDosyasiOku(dosya, (ad, veri) => { setHataMesaji(''); guncelAyarla({ ...ayarlar, seciliKimlik: 'ozel_ses', ozelSesAdi: ad, ozelSesVeriUrl: veri }, true); }, setHataMesaji);
  };
  const ozelSesiKaldir = () => {
    subeZilOnizlemeDurdur(); setCalinanOnizleme(null);
    guncelAyarla({ ...ayarlar, seciliKimlik: ayarlar.seciliKimlik === 'ozel_ses' ? 'nukleer_siren' : ayarlar.seciliKimlik, ozelSesAdi: '', ozelSesVeriUrl: '' }, true);
  };
  const pilMuafiyetiIste = () => {
    const sonuc = androidPilOptimizasyonuIste();
    setPilBilgisi(sonuc === 'zaten_muaf' ? 'Pil optimizasyonu muafiyeti zaten aktif.' : sonuc === 'istek_acildi' ? 'Lütfen açılan Android penceresinde "İzin Ver" seçeneğini onaylayın.' : 'Bu ayar yalnızca Android uygulaması içinde kullanılabilir.');
  };

  return { ayarlar, calinanOnizleme, hataMesaji, pilBilgisi, melodiSec, sesSeviyesiDegistir, onizlemeDegistir, ozelSesSecildi, ozelSesiKaldir, pilMuafiyetiIste };
}
