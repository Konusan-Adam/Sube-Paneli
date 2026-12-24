import { useState, useEffect } from 'react';
import { GelAlSubesi } from '@/src/veritabani/VeriTipleri';
import { koleksiyonuCanliDinle, belgeKaydet } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { aktifSubeyiCoz, subeKaydiniNormallestir } from './subeCozumleyici';

export { aktifSubeyiCoz };

export function gelAlSubeleriGetir(aktifMi: boolean = true) {
  const [subeler, setSubeler] = useState<GelAlSubesi[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);
  const [okumaHatasi, setOkumaHatasi] = useState<string>('');

  useEffect(() => {
    if (!aktifMi) { setSubeler([]); setYukleniyor(false); setOkumaHatasi(''); return; }
    let iptal = false;
    setYukleniyor(true); setOkumaHatasi('');
    const durdur = koleksiyonuCanliDinle<GelAlSubesi>(
      'gel_al_subeleri',
      (gelen) => {
        if (iptal) return;
        const liste = (gelen || []).map(subeKaydiniNormallestir).filter((s) => Boolean(s.id)).sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
        setSubeler(liste); setYukleniyor(false); setOkumaHatasi('');
      },
      (hata) => { console.warn('Şubeler MariaDB dinleme uyarısı:', hata.message); if (!iptal) { setSubeler([]); setYukleniyor(false); setOkumaHatasi('Şube listesi sunucudan alınamadı.'); } }
    );
    return () => { iptal = true; durdur(); };
  }, [aktifMi]);

  const subeGuncelle = async (subeId: string, guncelVeri: Partial<GelAlSubesi>): Promise<boolean> => {
    const temizId = String(subeId || '').trim();
    const yetki = yetkiliYazmaIzniniDogrula(temizId);
    if (!yetki.yetkili || !temizId) return false;
    const mevcutSube = subeler.find((s) => s.id === temizId || s.kimlik === temizId);
    if (!mevcutSube) return false;
    const hamEposta = guncelVeri.eposta !== undefined ? guncelVeri.eposta : mevcutSube.eposta;
    const temizEposta = String(hamEposta || '').trim();
    const kayitVerisi: Partial<GelAlSubesi> = {
      ...guncelVeri,
      ...(guncelVeri.eposta !== undefined || temizEposta ? { eposta: temizEposta } : {}),
    };
    const basarili = await belgeKaydet('gel_al_subeleri', temizId, kayitVerisi);
    if (basarili) {
      setSubeler((eski) => eski.map((s) => (s.id === temizId || s.kimlik === temizId ? { ...s, ...kayitVerisi } : s)));
      return true;
    }
    return false;
  };

  return { subeler, yukleniyor, okumaHatasi, subeGuncelle };
}
