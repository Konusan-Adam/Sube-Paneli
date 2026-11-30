import { useState, useEffect } from 'react';
import { GelAlSubesi } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { koleksiyonuCanliDinle, belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { aktifSubeyiCoz, subeKaydiniNormallestir } from './subeCozumleyici';

export { aktifSubeyiCoz };

export function gelAlSubeleriGetir(aktifMi: boolean = true) {
  const [subeler, setSubeler] = useState<GelAlSubesi[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);

  useEffect(() => {
    if (!aktifMi || !canliFirebaseAktifMi()) { setSubeler([]); setYukleniyor(false); return; }
    let iptal = false;
    setYukleniyor(true);
    const durdur = koleksiyonuCanliDinle<GelAlSubesi>(
      'gel_al_subeleri',
      (gelen) => {
        if (iptal) return;
        const liste = (gelen || []).map(subeKaydiniNormallestir).filter((s) => Boolean(s.id)).sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
        setSubeler(liste); setYukleniyor(false);
      },
      (hata) => { console.warn('Şubeler canlı dinleme uyarısı:', hata.message); if (!iptal) { setSubeler([]); setYukleniyor(false); } }
    );
    return () => { iptal = true; durdur(); };
  }, [aktifMi]);

  const subeEkle = async (_yeniSube: Omit<GelAlSubesi, 'id' | 'kimlik'>): Promise<boolean> => false;
  const subeSil = async (_subeId: string): Promise<boolean> => false;

  const subeGuncelle = async (subeId: string, guncelVeri: Partial<GelAlSubesi>): Promise<boolean> => {
    const temizId = String(subeId || '').trim();
    const yetki = yetkiliYazmaIzniniDogrula(temizId);
    if (!yetki.yetkili || !temizId || !canliFirebaseAktifMi()) return false;
    if (!subeler.some((s) => s.id === temizId || s.kimlik === temizId)) return false;
    const basarili = await belgeKaydet('gel_al_subeleri', temizId, guncelVeri);
    if (basarili) {
      setSubeler((eski) => eski.map((s) => (s.id === temizId || s.kimlik === temizId ? { ...s, ...guncelVeri } : s)));
      return true;
    }
    return false;
  };

  return { subeler, yukleniyor, subeEkle, subeGuncelle, subeSil };
}
