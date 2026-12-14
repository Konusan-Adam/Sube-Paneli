import React, { useState } from 'react';
import { ChefHat, UtensilsCrossed } from 'lucide-react';
import { YemekTipi } from '@/src/veritabani/VeriTipleri';
import { gorselUrlGuvenliYap } from '@/src/MalzemeCekmeceleri/sunucuGorselYukleyici';

interface Props { yemek: YemekTipi; mutfakAdi: string; }

export const MutfakYemekIzgaraKarti: React.FC<Props> = ({ yemek, mutfakAdi }) => {
  const [gorselHatali, setGorselHatali] = useState(false);
  const gorsel = gorselUrlGuvenliYap(yemek.gorsel_url);
  const tukendi = yemek.tukendi_mi === true || yemek.stokta_var_mi === false;

  return (
    <div className="bg-[#180A1F] border border-[#3E1646] rounded-xl overflow-hidden flex flex-col justify-between transition-all hover:border-[#6D237A]">
      <div>
        <div className="h-36 bg-[#2A102E] relative overflow-hidden flex items-center justify-center border-b border-[#3E1646]">
          {gorsel && !gorselHatali ? (
            <img src={gorsel} alt={yemek.baslik} onError={() => setGorselHatali(true)} className="w-full h-full object-cover" />
          ) : (
            <UtensilsCrossed className="w-8 h-8 text-[#A872B5]/60" />
          )}
          <span className="absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#180A1F]/85 border border-[#521E5C] text-[#DDAF53]">
            {yemek.kategori}
          </span>
          {tukendi && (
            <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-950/90 border border-rose-500/50 text-rose-200">
              Tükendi
            </span>
          )}
        </div>
        <div className="p-3.5 space-y-1.5">
          <p className="text-[11px] text-[#A872B5] font-medium flex items-center gap-1 truncate">
            <ChefHat className="w-3.5 h-3.5 text-[#DDAF53] shrink-0" />
            <span className="truncate">{mutfakAdi}</span>
          </p>
          <h4 className="font-bold text-sm text-white line-clamp-1">{yemek.baslik}</h4>
          {yemek.aciklama && (
            <p className="text-[11px] text-stone-400 line-clamp-2 min-h-[2rem]">{yemek.aciklama}</p>
          )}
        </div>
      </div>
      <div className="px-3.5 py-2.5 border-t border-[#2A102E] flex items-center justify-between gap-2">
        <span className="text-[#DDAF53] font-extrabold text-sm tabular-nums">
          {yemek.fiyat} ₺{yemek.birim ? ` / ${yemek.birim}` : ''}
        </span>
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
          tukendi ? 'bg-rose-950/60 border-rose-500/40 text-rose-300' : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
        }`}>
          {tukendi ? 'Pasif' : 'Mevcut'}
        </span>
      </div>
    </div>
  );
};
