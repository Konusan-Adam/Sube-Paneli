import React from 'react';
import { SubeDegerlendirmeOzeti } from '@/src/veritabani/subeDegerlendirmeTipleri';

interface Props {
  ozet: SubeDegerlendirmeOzeti;
}

function puanYazisi(puan: number | null): string {
  return puan === null ? '—' : `${puan.toFixed(1)} / 5`;
}

export const SubeDegerlendirmeOzetiKarti: React.FC<Props> = ({ ozet }) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 bg-[#180A1F] border border-[#3E1646] rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#3E1646]">
    <div className="p-4 flex flex-col justify-between gap-1">
      <span className="text-xs font-medium text-[#A872B5]">Ortalama Lezzet Puanı</span>
      <div className="text-2xl font-bold text-[#DDAF53] tabular-nums">{puanYazisi(ozet.ortalamaLezzet)}</div>
      <span className="text-[11px] text-stone-400 tabular-nums">{ozet.lezzetPuanSayisi} lezzet değerlendirmesi</span>
    </div>
    <div className="p-4 flex flex-col justify-between gap-1">
      <span className="text-xs font-medium text-[#A872B5]">Ortalama Hijyen Puanı</span>
      <div className="text-2xl font-bold text-emerald-300 tabular-nums">{puanYazisi(ozet.ortalamaHijyen)}</div>
      <span className="text-[11px] text-stone-400 tabular-nums">{ozet.hijyenPuanSayisi} hijyen değerlendirmesi</span>
    </div>
    <div className="p-4 flex flex-col justify-between gap-1">
      <span className="text-xs font-medium text-[#A872B5]">Onaylı Yorum Toplamı</span>
      <div className="text-2xl font-bold text-white tabular-nums">{ozet.toplamSayi}</div>
      <span className="text-[11px] text-stone-400">Yalnızca onaylanmış şube kayıtları</span>
    </div>
  </div>
);
