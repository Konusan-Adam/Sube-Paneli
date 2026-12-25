import React from 'react';
import { DollarSign, TrendingUp, Users, CheckCircle2 } from 'lucide-react';

interface Props {
  toplamCiro: number;
  tedarikciMaliyeti: number;
  netKar: number;
  teslimatSayisi: number;
  donemEtiketi?: string;
  gelAlSayisi?: number;
  kuryeSayisi?: number;
}

export const SubeKazancOzeti: React.FC<Props> = ({
  toplamCiro,
  tedarikciMaliyeti,
  netKar,
  teslimatSayisi,
  donemEtiketi = 'Seçili Dönem',
  gelAlSayisi,
  kuryeSayisi,
}) => {
  const kanalOzeti =
    gelAlSayisi !== undefined && kuryeSayisi !== undefined
      ? `${gelAlSayisi} Gel-Al · ${kuryeSayisi} Kurye`
      : `${donemEtiketi} teslimatı`;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3">
      <div className="bg-[#180A1F] border border-[#3E1646] rounded-xl p-3 sm:p-3.5 space-y-1">
        <div className="flex items-center justify-between text-stone-400 text-[11px] sm:text-xs">
          <span>Toplam Ciro</span>
          <TrendingUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
        </div>
        <div className="text-lg sm:text-xl font-bold text-white tabular-nums">{toplamCiro} ₺</div>
        <div className="text-[9px] sm:text-[10px] text-emerald-400 font-medium truncate tabular-nums">{donemEtiketi} · {teslimatSayisi} Teslim</div>
      </div>

      <div className="bg-[#180A1F] border border-[#3E1646] rounded-xl p-3 sm:p-3.5 space-y-1">
        <div className="flex items-center justify-between text-stone-400 text-[11px] sm:text-xs">
          <span>Tedarikçi Payı</span>
          <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-purple-400" />
        </div>
        <div className="text-lg sm:text-xl font-bold text-purple-300 tabular-nums">{tedarikciMaliyeti} ₺</div>
        <div className="text-[9px] sm:text-[10px] text-stone-400 font-medium truncate">Ev mutfağı / üretici hakkı</div>
      </div>

      <div className="bg-[#180A1F] border border-amber-500/40 bg-amber-950/15 rounded-xl p-3 sm:p-3.5 space-y-1">
        <div className="flex items-center justify-between text-stone-400 text-[11px] sm:text-xs">
          <span className="text-[#DDAF53] font-bold">Şube Net Kârı</span>
          <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#DDAF53]" />
        </div>
        <div className="text-lg sm:text-xl font-bold text-[#DDAF53] tabular-nums">{netKar} ₺</div>
        <div className="text-[9px] sm:text-[10px] text-[#A872B5] font-medium truncate">Tedarikçi maliyeti düşülmüş</div>
      </div>

      <div className="bg-[#180A1F] border border-[#3E1646] rounded-xl p-3 sm:p-3.5 space-y-1">
        <div className="flex items-center justify-between text-stone-400 text-[11px] sm:text-xs">
          <span>Tamamlanan</span>
          <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-sky-400" />
        </div>
        <div className="text-lg sm:text-xl font-bold text-sky-300 tabular-nums">{teslimatSayisi} Adet</div>
        <div className="text-[9px] sm:text-[10px] text-stone-400 font-medium truncate tabular-nums">{kanalOzeti}</div>
      </div>
    </div>
  );
};
