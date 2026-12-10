import React, { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { useSubeSiparisKontrol } from '@/src/MalzemeCekmeceleri/Sube/useSubeSiparisKontrol';
import { bosSiparisMesaji } from '@/src/MalzemeCekmeceleri/Sube/subeSiparisYardimcisi';
import { SubeSiparisDurumSekmeleri } from './SubeSiparisDurumSekmeleri';
import { SubeSiparisKarti } from './SubeSiparisKarti';

interface Props { subeId: string; siparisler?: SubeSiparisi[]; }

export const SubeSiparisYonetimi: React.FC<Props> = ({ subeId, siparisler: disSiparisler }) => {
  const [seciliDurum, setSeciliDurum] = useState('tumu');
  const { siparisler, yetkiHatasi, islemHatasi, iptalOnayId, setIptalOnayId, islemdeId, durumGuncelle, siparisiIptalEt } =
    useSubeSiparisKontrol(subeId, disSiparisler);

  const filtrelenmis = siparisler.filter((s) => seciliDurum === 'tumu' || s.durum === seciliDurum);
  const hazirlaniyorSayisi = siparisler.filter((s) => s.durum === 'hazirlaniyor').length;

  return (
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4">
      {yetkiHatasi && <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs">{yetkiHatasi}</div>}
      {islemHatasi && <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-medium">{islemHatasi}</div>}
      {hazirlaniyorSayisi > 0 && (
        <div className="p-3 bg-amber-500/15 border border-amber-500/40 rounded-xl flex items-center justify-between text-amber-200 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
            <span className="font-bold tabular-nums">Dikkat: {hazirlaniyorSayisi} şube siparişi paketlenmeyi bekliyor!</span>
          </div>
          <span className="text-[10px] text-amber-300 font-semibold hidden sm:inline">Tezgahı Kontrol Edin</span>
        </div>
      )}
      <SubeSiparisDurumSekmeleri siparisler={siparisler} seciliDurum={seciliDurum} onDurumSec={setSeciliDurum} />
      {filtrelenmis.length === 0 ? (
        <div className="py-12 px-4 text-center text-stone-400 bg-[#180A1F] rounded-xl border border-[#3E1646]">
          <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-[#DDAF53]/60 mb-2" />
          <p className="text-xs sm:text-sm font-medium">{bosSiparisMesaji(seciliDurum)}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtrelenmis.map((siparis) => (
            <SubeSiparisKarti key={siparis.id} siparis={siparis} islemde={islemdeId === siparis.id} iptalOnayAcik={iptalOnayId === siparis.id} onIptalOnayDegistir={setIptalOnayId} onDurumGuncelle={durumGuncelle} onIptalEt={siparisiIptalEt} />
          ))}
        </div>
      )}
    </div>
  );
};
