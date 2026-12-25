import React from 'react';
import { ChefHat, MessageSquareQuote, Package, ShoppingBag, Store, Wallet } from 'lucide-react';
import { PanelSekmesi } from './SubeMasaustuSekmeCubugu';

interface Props {
  aktifSekme: PanelSekmesi;
  altMenuGorunur: boolean;
  aktifSiparisSayisi: number;
  onSekmeSec: (sekme: PanelSekmesi) => void;
}

export const SubeMobilAltMenu: React.FC<Props> = ({
  aktifSekme, altMenuGorunur, aktifSiparisSayisi, onSekmeSec,
}) => {
  const sinif = (sekme: PanelSekmesi) =>
    `min-h-[52px] px-0.5 py-1.5 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
      aktifSekme === sekme ? 'bg-[#6D237A] text-white shadow-md shadow-[#6D237A]/30' : 'text-[#A872B5] hover:text-white'
    }`;

  return (
    <nav
      aria-label="Şube mobil gezinme"
      aria-hidden={!altMenuGorunur}
      className={`lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#220E29]/95 backdrop-blur-md border-t border-[#3E1646] px-1 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.45)] transition-transform duration-300 ease-out ${
        altMenuGorunur ? 'translate-y-0' : 'translate-y-full pointer-events-none'
      }`}
    >
      <div className="grid grid-cols-6 gap-0.5 max-w-2xl mx-auto">
        <button type="button" onClick={() => onSekmeSec('siparisler')} className={sinif('siparisler')}>
          <div className="relative inline-flex items-center justify-center">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
            {aktifSiparisSayisi > 0 && (
              <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DDAF53] border border-[#180A1F]/50 text-[#180A1F] text-[9px] font-extrabold tabular-nums flex items-center justify-center shadow-sm">
                {aktifSiparisSayisi}
              </span>
            )}
          </div>
          <span className="text-[9.5px] font-bold tracking-tight leading-none whitespace-nowrap">Siparişler</span>
        </button>
        <button type="button" onClick={() => onSekmeSec('stoklar')} className={sinif('stoklar')}>
          <Package className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9.5px] font-bold tracking-tight leading-none whitespace-nowrap">Stoklar</span>
        </button>
        <button type="button" onClick={() => onSekmeSec('mutfaklar')} className={sinif('mutfaklar')}>
          <ChefHat className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9.5px] font-bold tracking-tight leading-none whitespace-nowrap">Mutfaklar</span>
        </button>
        <button type="button" onClick={() => onSekmeSec('degerlendirmeler')} className={sinif('degerlendirmeler')}>
          <MessageSquareQuote className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9.5px] font-bold tracking-tight leading-none whitespace-nowrap">Yorumlar</span>
        </button>
        <button type="button" onClick={() => onSekmeSec('tedarik_kazanc')} className={sinif('tedarik_kazanc')}>
          <Wallet className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9.5px] font-bold tracking-tight leading-none whitespace-nowrap">Kazanç</span>
        </button>
        <button type="button" onClick={() => onSekmeSec('subem')} className={sinif('subem')}>
          <Store className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="text-[9.5px] font-bold tracking-tight leading-none whitespace-nowrap">Şubem</span>
        </button>
      </div>
    </nav>
  );
};
