import { useEffect, useMemo, useState } from 'react';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { tumMutfaklariCanliDinle, tumYemekleriCanliDinle } from './mutfaklarVeYemeklerServisi';

export function useMutfaklarVeYemekler(aktifMi = true) {
  const [mutfaklar, setMutfaklar] = useState<MutfakTipi[]>([]);
  const [yemekler, setYemekler] = useState<YemekTipi[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState('');
  const [seciliMutfakId, setSeciliMutfakId] = useState('tumu');
  const [aramaMetni, setAramaMetni] = useState('');

  useEffect(() => {
    if (!aktifMi) return;
    setYukleniyor(true); setHata('');
    let mOk = false; let yOk = false;
    const bitir = () => { if (mOk && yOk) setYukleniyor(false); };
    const u1 = tumMutfaklariCanliDinle((l) => { setMutfaklar(l); mOk = true; bitir(); }, (e) => { setHata(e); mOk = true; bitir(); });
    const u2 = tumYemekleriCanliDinle((l) => { setYemekler(l); yOk = true; bitir(); }, (e) => { setHata(e); yOk = true; bitir(); });
    return () => { u1(); u2(); };
  }, [aktifMi]);

  const mutfakBilgiHaritasi = useMemo(() => {
    const map = new Map<string, MutfakTipi>();
    mutfaklar.forEach((m) => { if (m.id) map.set(m.id, m); if (m.kimlik) map.set(m.kimlik, m); });
    return map;
  }, [mutfaklar]);

  const yemekSayisiHaritasi = useMemo(() => {
    const sayac = new Map<string, number>();
    yemekler.forEach((y) => sayac.set(y.mutfak_id, (sayac.get(y.mutfak_id) || 0) + 1));
    return sayac;
  }, [yemekler]);

  const arama = aramaMetni.trim().toLocaleLowerCase('tr');
  const filtrelenmisMutfaklar = useMemo(
    () => !arama ? mutfaklar : mutfaklar.filter((m) => (m.ad || '').toLocaleLowerCase('tr').includes(arama) || (m.ilce || '').toLocaleLowerCase('tr').includes(arama)),
    [mutfaklar, arama]
  );

  const filtrelenmisYemekler = useMemo(() => yemekler.filter((y) => {
    if (seciliMutfakId !== 'tumu') {
      const s = mutfakBilgiHaritasi.get(seciliMutfakId);
      if (y.mutfak_id !== seciliMutfakId && y.mutfak_id !== s?.kimlik && y.mutfak_id !== s?.id) return false;
    }
    if (!arama) return true;
    const mAd = (mutfakBilgiHaritasi.get(y.mutfak_id)?.ad || '').toLocaleLowerCase('tr');
    return y.baslik.toLocaleLowerCase('tr').includes(arama) || y.kategori.toLocaleLowerCase('tr').includes(arama) || mAd.includes(arama);
  }), [yemekler, seciliMutfakId, arama, mutfakBilgiHaritasi]);

  return {
    mutfaklar, filtrelenmisMutfaklar, filtrelenmisYemekler, mutfakBilgiHaritasi, yemekSayisiHaritasi,
    yukleniyor, hata, seciliMutfakId, setSeciliMutfakId, aramaMetni, setAramaMetni, toplamYemek: yemekler.length,
  };
}
