import React from 'react';
import { Download } from 'lucide-react';
import { KAZANC_DONEMLERI, KazancDonemi } from '@/src/MalzemeCekmeceleri/Sube/subeKazancRaporYardimcisi';

interface Props {
  seciliDonem: KazancDonemi;
  onDonemSec: (donem: KazancDonemi) => void;
  onCsvIndir: () => void;
}

export const SubeKazancDonemCubugu: React.FC<Props> = ({ seciliDonem, onDonemSec, onCsvIndir }) => (
  <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
    <div className="flex flex-wrap items-center gap-1 p-1 bg-[#180A1F] border border-[#3E1646] rounded-xl">
      {KAZANC_DONEMLERI.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => onDonemSec(d.id)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            seciliDonem === d.id ? 'bg-[#6D237A] text-white' : 'text-[#A872B5] hover:text-white'
          }`}
        >
          {d.etiket}
        </button>
      ))}
    </div>
    <button
      type="button"
      onClick={onCsvIndir}
      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#180A1F] hover:bg-[#2F1237] border border-[#521E5C] text-xs font-semibold text-stone-200 inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
    >
      <Download className="w-3.5 h-3.5 text-[#DDAF53]" />
      <span>Özeti İndir (CSV)</span>
    </button>
  </div>
);
