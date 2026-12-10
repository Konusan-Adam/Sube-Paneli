import { useEffect, useState } from 'react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { subeKoleksiyonunuCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';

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
    const temizId = subeId.trim();
    if (!canliFirebaseAktifMi()) return;

    setYukleniyor(true);
    const dinlemeDurdur = subeKoleksiyonunuCanliDinle<SubeUrunu>(
      'sube_stoklari',
      temizId,
      (guncel) => {
        if (iptal) return;
        setUrunler((guncel || []).filter((u) => u.sube_id === temizId));
        setYukleniyor(false);
      },
      (hata) => {
        console.warn('Şube stokları canlı dinleme uyarısı:', hata.message);
        if (!iptal) {
          setUrunler([]);
          setYukleniyor(false);
        }
      }
    );

    return () => {
      iptal = true;
      dinlemeDurdur();
    };
  }, [subeId, aktifMi]);

  const seciliSubeUrunleri = subeId ? urunler.filter((u) => u.sube_id === subeId) : [];
  return { urunler: seciliSubeUrunleri, tumUrunler: seciliSubeUrunleri, yukleniyor };
}
