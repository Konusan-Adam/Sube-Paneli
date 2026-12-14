import React, { useEffect, useState } from 'react';
import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';
import { SubeAyarGuncellemesi, calismaSaatleriGecerliMi, hazirlanmaSuresiGecerliMi, saatiNormallestir, subeSaatleriniCoze } from '@/src/MalzemeCekmeceleri/Sube/subeSaatYardimcisi';
import { SubeBilgiUstSatir } from './SubeBilgiUstSatir';
import { SubeCalismaSaatFormu } from './SubeCalismaSaatFormu';

export type { SubeAyarGuncellemesi };
interface Props {
  sube: GelAlSubesi; onCanliYayinToggle?: () => void;
  onKapakGuncelle?: (yeniUrl: string) => Promise<void> | void;
  onDurumDegistir?: (acikMi: boolean) => Promise<boolean | void> | void;
  onSaatleriKaydet?: (ayarlar: SubeAyarGuncellemesi) => Promise<boolean | void> | void;
}

export const SubeBilgiKarti: React.FC<Props> = ({ sube, onCanliYayinToggle, onKapakGuncelle, onDurumDegistir, onSaatleriKaydet }) => {
  const subeAcikMi = sube.acik_mi !== false;
  const bas = subeSaatleriniCoze(sube);
  const [acilisSaati, setAcilisSaati] = useState(bas.acilis);
  const [kapanisSaati, setKapanisSaati] = useState(bas.kapanis);
  const [hazirlanmaSuresi, setHazirlanmaSuresi] = useState(sube.hazirlanma_suresi || '15-20 dk');
  const [durumKaydediliyor, setDurumKaydediliyor] = useState(false);
  const [saatKaydediliyor, setSaatKaydediliyor] = useState(false);
  const [kayitBasarili, setKayitBasarili] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');

  useEffect(() => {
    const guncel = subeSaatleriniCoze(sube);
    setAcilisSaati(guncel.acilis); setKapanisSaati(guncel.kapanis);
    if (sube.hazirlanma_suresi !== undefined) setHazirlanmaSuresi(sube.hazirlanma_suresi || '15-20 dk');
  }, [sube.acilis_saati, sube.kapanis_saati, sube.calisma_saatleri, sube.hazirlanma_suresi]);

  const durumDegistir = async () => {
    if (!onDurumDegistir || durumKaydediliyor) return;
    setDurumKaydediliyor(true); setHataMesaji('');
    try { await onDurumDegistir(!subeAcikMi); } catch { setHataMesaji('Şube durumu güncellenemedi.'); } finally { setDurumKaydediliyor(false); }
  };

  const saatleriKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaatleriKaydet || saatKaydediliyor) return;
    setHataMesaji(''); setKayitBasarili(false);
    const acilis = saatiNormallestir(acilisSaati, ''), kapanis = saatiNormallestir(kapanisSaati, ''), haz = hazirlanmaSuresi.trim();
    if (!acilis || !kapanis) return setHataMesaji('Geçerli bir açılış ve kapanış saati seçin.');
    if (!calismaSaatleriGecerliMi(acilis, kapanis)) return setHataMesaji('Kapanış saati açılış saatinden sonra olmalıdır.');
    if (!hazirlanmaSuresiGecerliMi(haz)) return setHataMesaji('Hazırlanma süresini rakam içerecek şekilde girin (ör. 15-20 dk).');
    setSaatKaydediliyor(true);
    try {
      const sonuc = await onSaatleriKaydet({ acik_mi: subeAcikMi, acilis_saati: acilis, kapanis_saati: kapanis, calisma_saatleri: `${acilis} - ${kapanis}`, ...(haz ? { hazirlanma_suresi: haz } : {}) });
      if (sonuc === false) setHataMesaji('Saatler kaydedilemedi. Lütfen tekrar deneyin.');
      else { setKayitBasarili(true); setTimeout(() => setKayitBasarili(false), 2500); }
    } catch { setHataMesaji('Saatler kaydedilirken bir hata oluştu.'); } finally { setSaatKaydediliyor(false); }
  };

  return (
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4">
      <SubeBilgiUstSatir sube={sube} subeAcikMi={subeAcikMi} acilisSaati={acilisSaati} kapanisSaati={kapanisSaati} durumKaydediliyor={durumKaydediliyor} onDurumDegistir={onDurumDegistir ? durumDegistir : undefined} onCanliYayinToggle={onCanliYayinToggle} onKapakGuncelle={onKapakGuncelle} />
      {onSaatleriKaydet && <SubeCalismaSaatFormu acilisSaati={acilisSaati} kapanisSaati={kapanisSaati} hazirlanmaSuresi={hazirlanmaSuresi} saatKaydediliyor={saatKaydediliyor} kayitBasarili={kayitBasarili} hataMesaji={hataMesaji} onAcilisDegistir={setAcilisSaati} onKapanisDegistir={setKapanisSaati} onHazirlanmaDegistir={setHazirlanmaSuresi} onKaydet={saatleriKaydet} />}
    </div>
  );
};
