import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';

interface Props {
  siparisler: SubeSiparisi[];
  seciliDurum: string;
  onDurumSec: (durum: string) => void;
}

export const SubeSiparisDurumSekmeleri: React.FC<Props> = ({ siparisler, seciliDurum, onDurumSec }) => {
  const sekmeler = [
    { id: 'tumu', etiket: 'Tümü', sayi: siparisler.length },
    { id: 'hazirlaniyor', etiket: 'Hazırlanıyor', sayi: siparisler.filter((s) => s.durum === 'hazirlaniyor').length },
    { id: 'teslime_hazir', etiket: 'Teslime Hazır', sayi: siparisler.filter((s) => s.durum === 'teslime_hazir').length },
    { id: 'teslim_edildi', etiket: 'Teslim Edildi', sayi: siparisler.filter((s) => s.durum === 'teslim_edildi').length },
  ];

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#3E1646] pb-3">
      <div className="flex items-center gap-2">
        <ShoppingBag className="w-5 h-5 text-[#DDAF53]" />
        <h3 className="font-bold text-sm sm:text-base text-white">Şube Canlı Sipariş Havuzu</h3>
      </div>
      <div className="grid grid-cols-4 sm:flex items-center gap-1 bg-[#180A1F] p-1 rounded-xl border border-[#3E1646] w-full sm:w-auto">
        {sekmeler.map((sekme) => (
          <button
            key={sekme.id}
            type="button"
            onClick={() => onDurumSec(sekme.id)}
            className={`min-h-[42px] sm:min-h-0 px-1.5 sm:px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 text-[10px] sm:text-xs leading-tight text-center ${
              seciliDurum === sekme.id ? 'bg-[#6D237A] text-white font-bold' : 'text-[#A872B5] hover:text-white'
            }`}
          >
            <span className="truncate max-w-full">{sekme.etiket}</span>
            <span className={`min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] font-extrabold tabular-nums inline-flex items-center justify-center ${
              sekme.sayi > 0 ? 'bg-[#DDAF53] text-[#180A1F] shadow-sm' : seciliDurum === sekme.id ? 'bg-[#3E1646] text-stone-300' : 'bg-[#2A1333] text-stone-400'
            }`}>
              {sekme.sayi}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
