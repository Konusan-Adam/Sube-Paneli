import React from 'react';
import { Check, Loader2, Save } from 'lucide-react';

interface Props {
  acilisSaati: string;
  kapanisSaati: string;
  hazirlanmaSuresi: string;
  saatKaydediliyor: boolean;
  kayitBasarili: boolean;
  hataMesaji: string;
  onAcilisDegistir: (v: string) => void;
  onKapanisDegistir: (v: string) => void;
  onHazirlanmaDegistir: (v: string) => void;
  onKaydet: (e: React.FormEvent) => void;
}

export const SubeCalismaSaatFormu: React.FC<Props> = ({
  acilisSaati,
  kapanisSaati,
  hazirlanmaSuresi,
  saatKaydediliyor,
  kayitBasarili,
  hataMesaji,
  onAcilisDegistir,
  onKapanisDegistir,
  onHazirlanmaDegistir,
  onKaydet,
}) => (
  <form onSubmit={onKaydet} className="border-t border-[#3E1646] pt-3.5 flex flex-col lg:flex-row lg:items-end justify-between gap-3">
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 flex-1">
      <label className="block space-y-1">
        <span className="text-[11px] font-semibold text-[#A872B5] block">Açılış Saati</span>
        <input type="time" value={acilisSaati} onChange={(e) => onAcilisDegistir(e.target.value)} required className="w-full min-h-[44px] lg:min-h-[38px] bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold text-white tabular-nums outline-none [color-scheme:dark]" />
      </label>
      <label className="block space-y-1">
        <span className="text-[11px] font-semibold text-[#A872B5] block">Kapanış Saati</span>
        <input type="time" value={kapanisSaati} onChange={(e) => onKapanisDegistir(e.target.value)} required className="w-full min-h-[44px] lg:min-h-[38px] bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold text-white tabular-nums outline-none [color-scheme:dark]" />
      </label>
      <label className="block space-y-1 col-span-2 sm:col-span-1">
        <span className="text-[11px] font-semibold text-[#A872B5] block">Hazırlanma Süresi</span>
        <input type="text" value={hazirlanmaSuresi} onChange={(e) => onHazirlanmaDegistir(e.target.value)} placeholder="15-20 dk" maxLength={32} className="w-full min-h-[44px] lg:min-h-[38px] bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold text-white placeholder:text-stone-500 outline-none" />
      </label>
    </div>
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
      {hataMesaji && <span className="text-xs text-rose-300 font-medium">{hataMesaji}</span>}
      <button type="submit" disabled={saatKaydediliyor} className={`min-h-[44px] lg:min-h-[38px] px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border disabled:opacity-60 ${kayitBasarili ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-[#6D237A] hover:bg-[#852C94] border-[#9633A7] text-white'}`}>
        {saatKaydediliyor ? <Loader2 className="w-4 h-4 animate-spin" /> : kayitBasarili ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4 text-[#DDAF53]" />}
        <span>{saatKaydediliyor ? 'Kaydediliyor...' : kayitBasarili ? 'Saatler Kaydedildi' : 'Saatleri Kaydet'}</span>
      </button>
    </div>
  </form>
);
