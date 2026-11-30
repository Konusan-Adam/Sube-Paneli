import { useEffect, useState } from 'react';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { mutfakYemekleriniGetir, onayliMutfaklariGetir } from './subeTedarikServisi';

export const OZEL_URUN_SECENEGI = '__sube_ozel_urun__';

export function useTedarikMutfakYemekListesi(
  acikMi: boolean,
  onVarsayilanFiyat: (fiyat: number) => void,
  onHata: (hata: string) => void
) {
  const [mutfaklar, setMutfaklar] = useState<MutfakTipi[]>([]);
  const [mutfaklarYukleniyor, setMutfaklarYukleniyor] = useState(false);
  const [secilenTedarikciId, setSecilenTedarikciId] = useState('');
  const [yemekler, setYemekler] = useState<YemekTipi[]>([]);
  const [yemeklerYukleniyor, setYemeklerYukleniyor] = useState(false);
  const [secilenYemekId, setSecilenYemekId] = useState('');

  useEffect(() => {
    if (!acikMi) return;
    let iptal = false;
    onHata('');
    setMutfaklarYukleniyor(true);
    onayliMutfaklariGetir().then(({ mutfaklar: gelen, hata }) => {
      if (iptal) return;
      setMutfaklar(gelen);
      setMutfaklarYukleniyor(false);
      if (hata) onHata(hata);
      setSecilenTedarikciId((mevcut) =>
        gelen.some((m) => (m.id || m.kimlik) === mevcut) ? mevcut : gelen[0]?.id || gelen[0]?.kimlik || ''
      );
    });
    return () => { iptal = true; };
  }, [acikMi]);

  useEffect(() => {
    if (!acikMi || !secilenTedarikciId) { setYemekler([]); setSecilenYemekId(''); return; }
    let iptal = false;
    setYemeklerYukleniyor(true);
    onHata('');
    mutfakYemekleriniGetir(secilenTedarikciId).then(({ yemekler: gelen, hata }) => {
      if (iptal) return;
      setYemekler(gelen);
      setYemeklerYukleniyor(false);
      if (hata) onHata(hata);
      if (gelen.length > 0) {
        setSecilenYemekId(gelen[0].id);
        onVarsayilanFiyat(Number(gelen[0].fiyat) || 0);
      } else {
        setSecilenYemekId(OZEL_URUN_SECENEGI);
      }
    });
    return () => { iptal = true; };
  }, [acikMi, secilenTedarikciId]);

  return { mutfaklar, mutfaklarYukleniyor, secilenTedarikciId, setSecilenTedarikciId, yemekler, yemeklerYukleniyor, secilenYemekId, setSecilenYemekId };
}
