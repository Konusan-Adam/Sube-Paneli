import { useCallback, useEffect, useMemo, useState } from 'react';
import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';
import { SistemBildirimi } from '@/src/veritabani/sistemBildirimTipleri';
import { akilliPollingBaslat } from '@/src/veritabani/mariaDbDinlemeServisi';
import { sistemBildirimiOkunduKaydet, sistemBildirimleriniGetir } from './sistemBildirimServisi';

const YOKLAMA_ARALIK_MS = 15000;

export function useSistemBildirimleri(aktifMi: boolean, aktifSube: GelAlSubesi | null, aktifSubeId: string) {
  const [hamListe, setHamListe] = useState<SistemBildirimi[]>([]);
  const [optimistikOkunanlar, setOptimistikOkunanlar] = useState<Set<string>>(() => new Set());
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState('');

  const subeKimlikleri = useMemo(
    () => Array.from(new Set([aktifSube?.id, aktifSube?.kimlik, aktifSubeId].map((x) => String(x || '').trim()).filter(Boolean))),
    [aktifSube?.id, aktifSube?.kimlik, aktifSubeId]
  );
  const anaSubeId = aktifSubeId || subeKimlikleri[0] || '';

  const yukle = useCallback(async () => {
    if (!aktifMi || subeKimlikleri.length === 0) return;
    try {
      setHata('');
      const liste = await sistemBildirimleriniGetir(subeKimlikleri);
      setHamListe(liste);
    } catch {
      setHata('Sistem bildirimleri şu an alınamadı.');
    } finally {
      setYukleniyor(false);
    }
  }, [aktifMi, subeKimlikleri]);

  useEffect(() => {
    if (!aktifMi || subeKimlikleri.length === 0) { setHamListe([]); return; }
    setYukleniyor(true);
    return akilliPollingBaslat('sistem_bildirimleri', yukle, YOKLAMA_ARALIK_MS, false);
  }, [aktifMi, subeKimlikleri, yukle]);

  const bildirimler = useMemo(
    () => hamListe.map((b) => (optimistikOkunanlar.has(b.id) ? { ...b, okunduMu: true } : b)),
    [hamListe, optimistikOkunanlar]
  );

  const okunduIsaretle = useCallback(async (bildirimId: string) => {
    if (!bildirimId || !anaSubeId) return;
    setOptimistikOkunanlar((onceki) => new Set(onceki).add(bildirimId));
    await sistemBildirimiOkunduKaydet(bildirimId, anaSubeId).catch(() => false);
  }, [anaSubeId]);

  const tumunuOkunduIsaretle = useCallback(async () => {
    if (!anaSubeId) return;
    const okunmamislar = bildirimler.filter((b) => !b.okunduMu);
    if (okunmamislar.length === 0) return;
    setOptimistikOkunanlar((onceki) => {
      const yeni = new Set(onceki);
      okunmamislar.forEach((b) => yeni.add(b.id));
      return yeni;
    });
    await Promise.all(okunmamislar.map((b) => sistemBildirimiOkunduKaydet(b.id, anaSubeId).catch(() => false)));
  }, [anaSubeId, bildirimler]);

  return {
    bildirimler,
    okunmamisSayisi: bildirimler.filter((b) => !b.okunduMu).length,
    yukleniyor,
    hata,
    okunduIsaretle,
    tumunuOkunduIsaretle,
    yenile: yukle,
  };
}
