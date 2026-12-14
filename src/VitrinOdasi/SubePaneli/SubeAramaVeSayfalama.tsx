import React from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

interface AramaProps { deger: string; yerTutucu: string; onDegistir: (yeni: string) => void; }

export const SubeAramaKutusu: React.FC<AramaProps> = ({ deger, yerTutucu, onDegistir }) => (
  <div className="relative">
    <Search className="w-4 h-4 text-[#A872B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    <input
      type="search"
      value={deger}
      onChange={(e) => onDegistir(e.target.value)}
      placeholder={yerTutucu}
      className="w-full min-h-[44px] lg:min-h-[38px] bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] rounded-xl pl-9 pr-10 py-2 text-xs sm:text-sm text-white placeholder:text-stone-500 focus:outline-none"
    />
    {deger && (
      <button type="button" onClick={() => onDegistir('')} className="w-10 h-10 flex items-center justify-center absolute right-0.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer" aria-label="Aramayı temizle">
        <X className="w-4 h-4" />
      </button>
    )}
  </div>
);

interface SayfaProps { sayfa: number; toplamSayfa: number; toplamKayit: number; etiket: string; onSayfaDegistir: (s: number) => void; }

export const SubeSayfalamaCubugu: React.FC<SayfaProps> = ({ sayfa, toplamSayfa, toplamKayit, etiket, onSayfaDegistir }) => {
  if (toplamSayfa <= 1) return null;
  const btn = 'min-h-[44px] lg:min-h-[34px] px-3 py-1.5 rounded-xl bg-[#180A1F] border border-[#521E5C] text-xs font-bold text-white hover:border-[#DDAF53] disabled:opacity-40 cursor-pointer flex items-center gap-1';
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#3E1646]">
      <span className="text-[11px] text-[#A872B5] tabular-nums">Toplam {toplamKayit} {etiket}</span>
      <div className="flex items-center gap-2">
        <button type="button" disabled={sayfa <= 1} onClick={() => onSayfaDegistir(sayfa - 1)} className={btn}><ChevronLeft className="w-4 h-4" /><span>Önceki</span></button>
        <span className="text-xs font-bold text-[#DDAF53] tabular-nums px-1.5">{sayfa} / {toplamSayfa}</span>
        <button type="button" disabled={sayfa >= toplamSayfa} onClick={() => onSayfaDegistir(sayfa + 1)} className={btn}><span>Sonraki</span><ChevronRight className="w-4 h-4" /></button>
      </div>
    </div>
  );
};
