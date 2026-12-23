import { useEffect, useMemo, useState } from 'react';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { akilliPollingBaslat } from '@/src/veritabani/mariaDbDinlemeServisi';
import { koleksiyonGetir } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { SistemBildirimiHam } from '@/src/veritabani/sistemBildirimTipleri';
import { mutfaginYemekleriniGetir, tumMutfaklariCanliDinle } from './mutfaklarVeYemeklerServisi';
import { MutfakStokUyariHaritasi, mutfakStokUyarilariniCoz } from './subeStokUyariServisi';

const SAYFA_BASINA_MUTFAK = 12;

export function useMutfaklarVeYemekler(aktifMi = true) {
  const [mutfaklar, setMutfaklar] = useState<MutfakTipi[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState('');
  const [aramaMetni, setAramaMetni] = useState('');
  const [sayfa, setSayfa] = useState(1);
  const [acikMutfakId, setAcikMutfakId] = useState<string | null>(null);
  const [yemekOnbellegi, setYemekOnbellegi] = useState<Record<string, YemekTipi[]>>({});
  const [yuklenenMutfakId, setYuklenenMutfakId] = useState<string | null>(null);
  const [yemekHatasi, setYemekHatasi] = useState<Record<string, string>>({});
  const [uyariHaritasi, setUyariHaritasi] = useState<MutfakStokUyariHaritasi>({
    mutfakUyarilari: {}, yemekUyarilari: {},
  });

  useEffect(() => {
    if (!aktifMi) return;
    setYukleniyor(true); setHata('');
    const mutfakDurdur = tumMutfaklariCanliDinle(
      (liste) => { setMutfaklar(liste); setYukleniyor(false); },
      (mesaj) => { setHata(mesaj); setYukleniyor(false); }
    );
    const uyariDurdur = akilliPollingBaslat('sistem_bildirimleri', async () => {
      try {
        const liste = await koleksiyonGetir<SistemBildirimiHam & { yemek_id?: string }>('sistem_bildirimleri');
        setUyariHaritasi(mutfakStokUyarilariniCoz(liste));
      } catch {}
    }, 12000, false);
    return () => { mutfakDurdur?.(); uyariDurdur(); };
  }, [aktifMi]);

  const arama = aramaMetni.trim().toLocaleLowerCase('tr');
  const filtrelenmis = useMemo(
    () => !arama ? mutfaklar : mutfaklar.filter((m) => [m.ad, m.ilce, m.mahalle].some((a) => (a || '').toLocaleLowerCase('tr').includes(arama))),
    [mutfaklar, arama]
  );

  useEffect(() => { setSayfa(1); }, [arama]);
  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmis.length / SAYFA_BASINA_MUTFAK));
  const guvenliSayfa = Math.min(sayfa, toplamSayfa);
  const sayfaMutfaklari = useMemo(
    () => filtrelenmis.slice((guvenliSayfa - 1) * SAYFA_BASINA_MUTFAK, guvenliSayfa * SAYFA_BASINA_MUTFAK),
    [filtrelenmis, guvenliSayfa]
  );

  const mutfakAcKapat = async (mutfak: MutfakTipi) => {
    const mId = mutfak.id || mutfak.kimlik || '';
    if (!mId) return;
    if (acikMutfakId === mId) return setAcikMutfakId(null);
    setAcikMutfakId(mId);
    if (yemekOnbellegi[mId] || yuklenenMutfakId === mId) return;
    setYuklenenMutfakId(mId);
    const { yemekler, hata: yHata } = await mutfaginYemekleriniGetir([mId, mutfak.kimlik || '']);
    setYemekOnbellegi((prev) => ({ ...prev, [mId]: yemekler }));
    if (yHata) setYemekHatasi((prev) => ({ ...prev, [mId]: yHata }));
    setYuklenenMutfakId((cur) => (cur === mId ? null : cur));
  };

  return {
    sayfaMutfaklari, toplamMutfak: filtrelenmis.length, yukleniyor, hata, aramaMetni, setAramaMetni,
    sayfa: guvenliSayfa, toplamSayfa, setSayfa, acikMutfakId, yemekOnbellegi, yuklenenMutfakId, yemekHatasi,
    mutfakUyarilari: uyariHaritasi.mutfakUyarilari,
    yemekUyarilari: uyariHaritasi.yemekUyarilari,
    mutfakAcKapat,
  };
}
