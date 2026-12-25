import { useCallback, useEffect, useMemo, useState } from 'react';
import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';
import { DegerlendirmeFiltresi, SubeDegerlendirme } from '@/src/veritabani/subeDegerlendirmeTipleri';
import { akilliPollingBaslat } from '@/src/veritabani/mariaDbDinlemeServisi';
import { veritabaniHatasiniTurkcelestir } from '@/src/veritabani/veritabaniHataMesaji';
import { subeDegerlendirmeleriniGetir, subeDegerlendirmeYanitiKaydet } from './subeDegerlendirmeServisi';
import { degerlendirmeOzetiHesapla } from './subeDegerlendirmeYardimcisi';

const YOKLAMA_ARALIK_MS = 30000;

export function useSubeDegerlendirmeleri(aktifMi: boolean, aktifSube: GelAlSubesi | null, aktifSubeId: string) {
  const [degerlendirmeler, setDegerlendirmeler] = useState<SubeDegerlendirme[]>([]);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState('');
  const [arama, setArama] = useState('');
  const [filtre, setFiltre] = useState<DegerlendirmeFiltresi>('tumu');

  const subeKimlikleri = useMemo(
    () => Array.from(new Set([aktifSube?.id, aktifSube?.kimlik, aktifSubeId].map((x) => String(x || '').trim()).filter(Boolean))),
    [aktifSube?.id, aktifSube?.kimlik, aktifSubeId]
  );

  const yukle = useCallback(async () => {
    if (!aktifMi || subeKimlikleri.length === 0) return;
    try {
      setHata('');
      setDegerlendirmeler(await subeDegerlendirmeleriniGetir(subeKimlikleri));
    } catch (err) {
      setHata(veritabaniHatasiniTurkcelestir(err, 'Şube değerlendirmeleri alınamadı.'));
    } finally {
      setYukleniyor(false);
    }
  }, [aktifMi, subeKimlikleri]);

  useEffect(() => {
    if (!aktifMi || subeKimlikleri.length === 0) { setDegerlendirmeler([]); return; }
    setYukleniyor(true);
    return akilliPollingBaslat('degerlendirmeler', yukle, YOKLAMA_ARALIK_MS, false);
  }, [aktifMi, subeKimlikleri, yukle]);

  const ozet = useMemo(() => degerlendirmeOzetiHesapla(degerlendirmeler), [degerlendirmeler]);
  const filtrelenmis = useMemo(() => {
    const q = arama.trim().toLowerCase();
    return degerlendirmeler.filter((d) => {
      const anaPuan = d.lezzet_puani ?? d.hijyen_puani ?? d.puan ?? 5;
      if (filtre === 'yuksek' && anaPuan < 4) return false;
      if (filtre === 'dusuk' && anaPuan >= 4) return false;
      if (!q) return true;
      return d.musteri_adi.toLowerCase().includes(q) || d.yorum.toLowerCase().includes(q) || d.siparis_kodu.toLowerCase().includes(q);
    });
  }, [degerlendirmeler, arama, filtre]);

  const yanitKaydet = useCallback(async (kayit: SubeDegerlendirme, yanit: string) => {
    const hedefSubeId = kayit.sube_id || aktifSubeId;
    const sonuc = await subeDegerlendirmeYanitiKaydet(kayit.id, hedefSubeId, yanit);
    if (sonuc.basarili) {
      const temizYanit = yanit.trim().slice(0, 400);
      setDegerlendirmeler((onceki) => onceki.map((d) => (d.id === kayit.id ? { ...d, yanit: temizYanit } : d)));
    }
    return sonuc;
  }, [aktifSubeId]);

  return { degerlendirmeler, filtrelenmis, ozet, yukleniyor, hata, arama, setArama, filtre, setFiltre, yenile: yukle, yanitKaydet };
}
