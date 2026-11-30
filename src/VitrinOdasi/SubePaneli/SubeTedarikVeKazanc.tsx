import React, { useState, useEffect } from 'react';
import { SubeUrunu, TedarikciHakedis, SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { tedarikciHakedisleriniCanliDinle, subeGunlukRaporHesapla } from '@/src/MalzemeCekmeceleri/Sube/subeTedarikServisi';
import { SubeKazancOzeti } from './SubeKazancOzeti';
import { SubeTedarikGirisModali } from './SubeTedarikGirisModali';
import { TedarikciHakedisListesi } from './TedarikciHakedisListesi';

interface Props {
  subeId: string;
  subeAdi: string;
  urunler: SubeUrunu[];
  siparisler: SubeSiparisi[];
  onYenile: () => void;
}

export const SubeTedarikVeKazanc: React.FC<Props> = ({ subeId, subeAdi, urunler, siparisler, onYenile }) => {
  const [hakedisler, setHakedisler] = useState<TedarikciHakedis[]>([]);
  const [modalAcik, setModalAcik] = useState<boolean>(false);
  const [yetkiHatasi, setYetkiHatasi] = useState<string>('');

  useEffect(() => {
    setYetkiHatasi('');
    if (!subeId) { setHakedisler([]); return; }
    const durdur = tedarikciHakedisleriniCanliDinle(
      subeId,
      (liste) => { setYetkiHatasi(''); setHakedisler(liste); },
      () => setYetkiHatasi('Tedarikçi hak edişleri için Firestore okuma yetkisi bulunamadı. Veritabanı kuralları (tedarikci_hakedisleri) şu an oturumsuz erişimi engelliyor.')
    );
    return () => durdur();
  }, [subeId]);

  const rapor = subeGunlukRaporHesapla(urunler, hakedisler, siparisler);

  return (
    <div className="space-y-4">
      {yetkiHatasi && <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs">{yetkiHatasi}</div>}
      <SubeKazancOzeti toplamCiro={rapor.toplamCiro} tedarikciMaliyeti={rapor.toplamTedarikciMaliyeti} netKar={rapor.netSubeKari} teslimatSayisi={rapor.toplamTeslimat} />
      <TedarikciHakedisListesi subeId={subeId} hakedisler={hakedisler} onYeniTeslimatAc={() => setModalAcik(true)} />
      <SubeTedarikGirisModali subeId={subeId} subeAdi={subeAdi} urunler={urunler} acikMi={modalAcik} onKapat={() => setModalAcik(false)} onBasarili={onYenile} />
    </div>
  );
};
