import { useEffect, useRef, useState } from 'react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { subeSiparisleriniCanliDinle } from './subeSiparisServisi';
import { subeSirenDinle, subeSireniniBaslat, subeSireniniDurdur } from './subeZilServisi';

export function useSubeSiparisSiren(subeHazirMi: boolean, aktifSubeId: string) {
  const [siparisler, setSiparisler] = useState<SubeSiparisi[]>([]);
  const [sirenCaliyor, setSirenCaliyor] = useState(false);
  const [siparisOkumaHatasi, setSiparisOkumaHatasi] = useState('');
  const oncekiSayiRef = useRef<number | null>(null);

  useEffect(() => {
    const durdur = subeSirenDinle((caliyor) => setSirenCaliyor(caliyor));
    return () => durdur();
  }, []);

  useEffect(() => {
    if (!subeHazirMi || !aktifSubeId) {
      setSiparisler([]); setSiparisOkumaHatasi('');
      oncekiSayiRef.current = null; subeSireniniDurdur();
      return;
    }
    oncekiSayiRef.current = null;
    setSiparisOkumaHatasi('');
    const durdur = subeSiparisleriniCanliDinle(
      aktifSubeId,
      (liste) => {
        setSiparisOkumaHatasi('');
        if (oncekiSayiRef.current !== null && liste.length > oncekiSayiRef.current) subeSireniniBaslat();
        oncekiSayiRef.current = liste.length;
        setSiparisler(liste);
      },
      (hata) => {
        console.warn('Şube siparişleri canlı dinleme hatası:', hata.message);
        setSiparisOkumaHatasi('Canlı sipariş akışı okunamadı. Bağlantı veya yetkinizi kontrol edin.');
      }
    );
    return () => { durdur(); oncekiSayiRef.current = null; subeSireniniDurdur(); };
  }, [subeHazirMi, aktifSubeId]);

  const aktifSiparisSayisi = siparisler.filter((s) => s.durum !== 'teslim_edildi' && s.durum !== 'iptal').length;
  return { siparisler, sirenCaliyor, aktifSiparisSayisi, siparisOkumaHatasi };
}
