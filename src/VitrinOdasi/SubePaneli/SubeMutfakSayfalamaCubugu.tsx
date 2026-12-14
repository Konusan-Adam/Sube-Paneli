import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  sayfa: number;
  toplamSayfa: number;
  toplamMutfak: number;
  onSayfaDegistir: (yeniSayfa: number) => void;
}

export const SubeMutfakSayfalamaCubugu: React.FC<Props> = ({
  sayfa, toplamSayfa, toplamMutfak, onSayfaDegistir,
}) => {
  if (toplamSayfa <= 1) return null;
  const buton = 'min-h-[44px] lg:min-h-[34px] px-3 py-1.5 rounded-xl bg-[#180A1F] border border-[#521E5C] text-xs font-bold text-white hover:border-[#DDAF53] disabled:opacity-40 cursor-pointer flex items-center gap-1';

  return (
    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#3E1646]">
      <span className="text-[11px] text-[#A872B5] tabular-nums">Toplam {toplamMutfak} mutfak</span>
      <div className="flex items-center gap-2">
        <button type="button" disabled={sayfa <= 1} onClick={() => onSayfaDegistir(sayfa - 1)} className={buton}>
          <ChevronLeft className="w-3.5 h-3.5" /><span>Önceki</span>
        </button>
        <span className="text-xs font-bold text-[#DDAF53] tabular-nums px-1.5">{sayfa} / {toplamSayfa}</span>
        <button type="button" disabled={sayfa >= toplamSayfa} onClick={() => onSayfaDegistir(sayfa + 1)} className={buton}>
          <span>Sonraki</span><ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
