import { useEffect, useRef, useState } from 'react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { subeSiparisleriniCanliDinle } from './subeSiparisServisi';
import { subeSirenDinle, subeSireniniBaslat, subeSireniniDurdur } from './subeZilServisi';

export function useSubeSiparisSiren(subeHazirMi: boolean, aktifSubeId: string) {
  const [siparisler, setSiparisler] = useState<SubeSiparisi[]>([]);
  const [sirenCaliyor, setSirenCaliyor] = useState(false);
  const oncekiSayiRef = useRef<number | null>(null);

  useEffect(() => {
    const durdur = subeSirenDinle((caliyor) => setSirenCaliyor(caliyor));
    return () => durdur();
  }, []);

  useEffect(() => {
    if (!subeHazirMi || !aktifSubeId) {
      setSiparisler([]);
      oncekiSayiRef.current = null;
      subeSireniniDurdur();
      return;
    }
    oncekiSayiRef.current = null;
    const durdur = subeSiparisleriniCanliDinle(
      aktifSubeId,
      (liste) => {
        if (oncekiSayiRef.current !== null && liste.length > oncekiSayiRef.current) {
          subeSireniniBaslat();
        }
        oncekiSayiRef.current = liste.length;
        setSiparisler(liste);
      },
      (hata) => console.warn('Şube siparişleri canlı dinleme yetki uyarısı:', hata.message)
    );
    return () => {
      durdur();
      oncekiSayiRef.current = null;
      subeSireniniDurdur();
    };
  }, [subeHazirMi, aktifSubeId]);

  const aktifSiparisSayisi = siparisler.filter(
    (s) => s.durum !== 'teslim_edildi' && s.durum !== 'iptal'
  ).length;

  return { siparisler, sirenCaliyor, aktifSiparisSayisi };
}
