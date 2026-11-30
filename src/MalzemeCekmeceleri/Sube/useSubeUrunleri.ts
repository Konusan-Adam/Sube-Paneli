import { useEffect, useState } from 'react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  subeKoleksiyonuGetir,
  subeKoleksiyonunuCanliDinle,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';

export function useSubeUrunleri(subeId?: string | null, aktifMi: boolean = true) {
  const [urunler, setUrunler] = useState<SubeUrunu[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(false);

  useEffect(() => {
    if (!aktifMi || !subeId) {
      setUrunler([]);
      setYukleniyor(false);
      return;
    }
    let iptal = false;
    let dinlemeDurdur: (() => void) | undefined;
    const temizId = subeId.trim();

    const veriGetir = async () => {
      if (!canliFirebaseAktifMi()) return;
      setYukleniyor(true);
      try {
        const fbUrunler = await subeKoleksiyonuGetir<SubeUrunu>('sube_stoklari', temizId);
        if (iptal) return;
        setUrunler(fbUrunler.filter((u) => u.sube_id === temizId));
        dinlemeDurdur = subeKoleksiyonunuCanliDinle<SubeUrunu>(
          'sube_stoklari',
          temizId,
          (guncel) => !iptal && setUrunler((guncel || []).filter((u) => u.sube_id === temizId)),
          (hata) => console.warn('Şube stokları canlı dinleme yetki uyarısı:', hata.message)
        );
      } catch (err) {
        console.warn('Şube stokları çekilirken hata oluştu:', err);
        if (!iptal) setUrunler([]);
      } finally {
        if (!iptal) setYukleniyor(false);
      }
    };
    veriGetir();
    return () => {
      iptal = true;
      dinlemeDurdur?.();
    };
  }, [subeId, aktifMi]);

  const seciliSubeUrunleri = subeId ? urunler.filter((u) => u.sube_id === subeId) : [];
  return { urunler: seciliSubeUrunleri, tumUrunler: seciliSubeUrunleri, yukleniyor };
}
