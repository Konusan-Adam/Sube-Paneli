import { useCallback, useEffect, useState } from 'react';
import { SistemDurumu, VARSAYILAN_BAKIM_DURUMU } from '@/src/veritabani/sistemDurumTipleri';
import { sistemDurumuCanliDinle, sistemDurumuGetir } from './sistemDurumServisi';
import { gereksizTarayiciHatasiMi, sistemHatasiBildir } from './sistemHataBildirimServisi';

export interface KritikHataBilgisi {
  hataKodu: string;
  mesaj: string;
}

export function useSistemDurumu() {
  const [durum, setDurum] = useState<SistemDurumu>(VARSAYILAN_BAKIM_DURUMU);
  const [kontrolEdiliyor, setKontrolEdiliyor] = useState(false);
  const [kritikHata, setKritikHata] = useState<KritikHataBilgisi | null>(null);

  useEffect(() => {
    const durdur = sistemDurumuCanliDinle(setDurum);
    return () => durdur();
  }, []);

  useEffect(() => {
    const hataDinle = (event: ErrorEvent) => {
      if (event.target && event.target !== window) return;
      const mesaj = event.error?.message || event.message || '';
      if (gereksizTarayiciHatasiMi(mesaj)) return;
      const kaynak = event.filename
        ? `${event.filename}:${event.lineno || 0}:${event.colno || 0}`
        : 'window.error';
      void sistemHatasiBildir({ hataKodu: 'WINDOW_ERROR', mesaj, kaynak });
      setKritikHata({ hataKodu: 'WINDOW_ERROR', mesaj });
    };

    const redDinle = (event: PromiseRejectionEvent) => {
      const neden = event.reason;
      const mesaj = neden instanceof Error ? neden.message : String(neden || '');
      if (gereksizTarayiciHatasiMi(mesaj)) return;
      void sistemHatasiBildir({ hataKodu: 'UNHANDLED_REJECTION', mesaj, kaynak: 'window.unhandledrejection' });
    };

    window.addEventListener('error', hataDinle);
    window.addEventListener('unhandledrejection', redDinle);
    return () => {
      window.removeEventListener('error', hataDinle);
      window.removeEventListener('unhandledrejection', redDinle);
    };
  }, []);

  const durumuYenidenKontrolEt = useCallback(async () => {
    setKontrolEdiliyor(true);
    try {
      const guncel = await sistemDurumuGetir();
      setDurum(guncel);
      if (!guncel.bakimModuAktif && kritikHata) {
        window.location.reload();
      }
    } catch {
      if (kritikHata) window.location.reload();
    } finally {
      setKontrolEdiliyor(false);
    }
  }, [kritikHata]);

  return { durum, kritikHata, kontrolEdiliyor, durumuYenidenKontrolEt };
}
