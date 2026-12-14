import React, { useState } from 'react';
import { AlertTriangle, Minus, Package, Plus } from 'lucide-react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';

interface Props { urun: SubeUrunu; islemde: boolean; onStokDegistir: (urun: SubeUrunu, miktar: number) => void; }

export const SubeStokUrunKarti: React.FC<Props> = ({ urun, islemde, onStokDegistir }) => {
  const [gorselHatali, setGorselHatali] = useState(false);
  const kritikStok = urun.stok_adedi <= 5;
  return (
    <div className={`bg-[#180A1F] border rounded-xl p-4 flex flex-col justify-between gap-3 transition-all ${kritikStok ? 'border-amber-500/60 bg-amber-950/20' : 'border-[#3E1646]'}`}>
      <div className="flex items-start gap-3">
        {urun.gorsel_url && !gorselHatali ? (
          <img src={urun.gorsel_url} alt={urun.ad} onError={() => setGorselHatali(true)} className="w-14 h-14 rounded-lg object-cover shrink-0 border border-[#521E5C]" />
        ) : (
          <div className="w-14 h-14 rounded-lg bg-[#2A102E] flex items-center justify-center text-stone-400 shrink-0"><Package className="w-6 h-6" /></div>
        )}
        <div className="flex-1 min-w-0">
          <span className="text-[10px] text-[#A872B5] font-medium uppercase tracking-wider">{urun.kategori}</span>
          <h4 className="font-bold text-sm text-white truncate">{urun.ad}</h4>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[#DDAF53] font-bold text-xs tabular-nums">{urun.fiyat} ₺</span>
            {kritikStok && (
              <span className="text-[10px] text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1 tabular-nums">
                <AlertTriangle className="w-3 h-3" /> Son {urun.stok_adedi} Adet!
              </span>
            )}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-[#2A102E]">
        <div className="text-xs text-stone-300">Stok: <strong className="text-white text-sm tabular-nums">{urun.stok_adedi}</strong> adet</div>
        <div className="flex items-center gap-2 lg:gap-1">
          <button type="button" disabled={islemde || urun.stok_adedi <= 0} onClick={() => onStokDegistir(urun, -1)} className="w-11 h-11 lg:w-8 lg:h-8 rounded-xl lg:rounded-lg bg-[#2A102E] hover:bg-[#4D1857] text-white flex items-center justify-center transition-colors cursor-pointer border border-[#521E5C] disabled:opacity-40" aria-label={`${urun.ad} stok azalt`}>
            <Minus className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
          </button>
          <button type="button" disabled={islemde} onClick={() => onStokDegistir(urun, 1)} className="w-11 h-11 lg:w-8 lg:h-8 rounded-xl lg:rounded-lg bg-[#2A102E] hover:bg-[#4D1857] text-white flex items-center justify-center transition-colors cursor-pointer border border-[#521E5C] disabled:opacity-40" aria-label={`${urun.ad} stok artır`}>
            <Plus className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
