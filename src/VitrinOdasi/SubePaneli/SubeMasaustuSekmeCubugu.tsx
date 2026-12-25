import React from 'react';
import { ChefHat, MessageSquareQuote, Package, ShoppingBag, TrendingUp } from 'lucide-react';

export type PanelSekmesi = 'siparisler' | 'stoklar' | 'mutfaklar' | 'degerlendirmeler' | 'tedarik_kazanc' | 'subem';

interface Props {
  masaustuSekmesi: PanelSekmesi;
  toplamSiparis: number;
  onSekmeSec: (sekme: PanelSekmesi) => void;
}

export const SubeMasaustuSekmeCubugu: React.FC<Props> = ({
  masaustuSekmesi,
  toplamSiparis,
  onSekmeSec,
}) => {
  const butonSinifi = (aktif: boolean) =>
    `px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer text-center whitespace-nowrap shrink-0 ${
      aktif ? 'bg-[#6D237A] text-white shadow-md border border-[#9633A7]' : 'text-[#A872B5] hover:text-white'
    }`;

  return (
    <div className="hidden lg:flex items-center gap-2 p-1.5 bg-[#220E29] border border-[#521E5C] rounded-2xl w-fit">
      <button type="button" onClick={() => onSekmeSec('tedarik_kazanc')} className={butonSinifi(masaustuSekmesi === 'tedarik_kazanc')}>
        <TrendingUp className="w-4 h-4 text-[#DDAF53]" />
        <span>Kazanç &amp; Tedarik</span>
      </button>
      <button type="button" onClick={() => onSekmeSec('stoklar')} className={butonSinifi(masaustuSekmesi === 'stoklar')}>
        <Package className="w-4 h-4 text-[#DDAF53]" />
        <span>Tezgah Stokları</span>
      </button>
      <button type="button" onClick={() => onSekmeSec('mutfaklar')} className={butonSinifi(masaustuSekmesi === 'mutfaklar')}>
        <ChefHat className="w-4 h-4 text-[#DDAF53]" />
        <span>Mutfaklar</span>
      </button>
      <button type="button" onClick={() => onSekmeSec('degerlendirmeler')} className={butonSinifi(masaustuSekmesi === 'degerlendirmeler')}>
        <MessageSquareQuote className="w-4 h-4 text-[#DDAF53]" />
        <span>Yorumlar</span>
      </button>
      <button type="button" onClick={() => onSekmeSec('siparisler')} className={butonSinifi(masaustuSekmesi === 'siparisler')}>
        <ShoppingBag className="w-4 h-4 text-[#DDAF53]" />
        <span>Siparişler {toplamSiparis > 0 && `(${toplamSiparis})`}</span>
      </button>
    </div>
  );
};
