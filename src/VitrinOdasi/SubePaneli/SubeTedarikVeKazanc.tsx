import React, { useState, useEffect } from 'react';
import { SubeUrunu, TedarikciHakedis, SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { tedarikciHakedisleriniCanliDinle } from '@/src/MalzemeCekmeceleri/Sube/subeTedarikServisi';
import { donemlikKazancHesapla, KAZANC_DONEMLERI, KazancDonemi, kazancRaporuCsvIndir } from '@/src/MalzemeCekmeceleri/Sube/subeKazancRaporYardimcisi';
import { SubeKazancDonemCubugu } from './SubeKazancDonemCubugu';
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
  const [donem, setDonem] = useState<KazancDonemi>('bugun');

  useEffect(() => {
    setYetkiHatasi('');
    if (!subeId) { setHakedisler([]); return; }
    const durdur = tedarikciHakedisleriniCanliDinle(
      subeId,
      (liste) => { setYetkiHatasi(''); setHakedisler(liste); },
      () => setYetkiHatasi('Tedarikçi hak edişleri şu an okunamıyor. Lütfen sunucu bağlantınızı kontrol edin.')
    );
    return () => durdur();
  }, [subeId]);

  const donemEtiketi = KAZANC_DONEMLERI.find((d) => d.id === donem)?.etiket || 'Tümü';
  const rapor = donemlikKazancHesapla(hakedisler, siparisler, donem);

  return (
    <div className="space-y-4">
      {yetkiHatasi && <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs">{yetkiHatasi}</div>}
      <SubeKazancDonemCubugu seciliDonem={donem} onDonemSec={setDonem} onCsvIndir={() => kazancRaporuCsvIndir(subeAdi, donemEtiketi, rapor)} />
      <SubeKazancOzeti
        toplamCiro={rapor.toplamCiro}
        tedarikciMaliyeti={rapor.toplamTedarikciMaliyeti}
        netKar={rapor.netSubeKari}
        teslimatSayisi={rapor.toplamTeslimat}
        donemEtiketi={donemEtiketi}
        gelAlSayisi={rapor.gelAlSayisi}
        kuryeSayisi={rapor.kuryeSayisi}
      />
      <TedarikciHakedisListesi subeId={subeId} hakedisler={hakedisler} onYeniTeslimatAc={() => setModalAcik(true)} />
      <SubeTedarikGirisModali subeId={subeId} subeAdi={subeAdi} urunler={urunler} acikMi={modalAcik} onKapat={() => setModalAcik(false)} onBasarili={onYenile} />
    </div>
  );
};
