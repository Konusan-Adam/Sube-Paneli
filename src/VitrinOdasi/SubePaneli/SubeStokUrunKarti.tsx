import React, { useState } from 'react';
import { AlertTriangle, Check, Minus, Package, Pencil, Plus, X } from 'lucide-react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';

interface Props {
  urun: SubeUrunu;
  islemde: boolean;
  onStokDegistir: (urun: SubeUrunu, miktar: number) => void;
  onDetayGuncelle?: (urun: SubeUrunu, yeniFiyat: number, hazirMi: boolean) => Promise<boolean>;
}

export const SubeStokUrunKarti: React.FC<Props> = ({ urun, islemde, onStokDegistir, onDetayGuncelle }) => {
  const [gorselHatali, setGorselHatali] = useState(false);
  const [duzenleAcik, setDuzenleAcik] = useState(false);
  const [fiyatTaslak, setFiyatTaslak] = useState(String(urun.fiyat));
  const [hazirTaslak, setHazirTaslak] = useState(urun.hazir_mi !== false);
  const tukendi = urun.stok_adedi <= 0;
  const kritikStok = !tukendi && urun.stok_adedi < 5;

  const detayKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onDetayGuncelle) return;
    const ok = await onDetayGuncelle(urun, Number(fiyatTaslak), hazirTaslak);
    if (ok) setDuzenleAcik(false);
  };

  return (
    <div className={`bg-[#180A1F] border rounded-xl p-4 flex flex-col justify-between gap-3 transition-all ${tukendi ? 'border-rose-500/50 bg-rose-950/15' : kritikStok ? 'border-amber-500/60 bg-amber-950/20 shadow-lg shadow-amber-950/30' : 'border-[#3E1646]'}`}>
      <div className="flex items-start gap-3">
        {urun.gorsel_url && !gorselHatali ? (
          <img src={urun.gorsel_url} alt={urun.ad} onError={() => setGorselHatali(true)} className="w-14 h-14 rounded-lg object-cover shrink-0 border border-[#521E5C]" />
        ) : (
          <div className="w-14 h-14 rounded-lg bg-[#2A102E] flex items-center justify-center text-stone-400 shrink-0"><Package className="w-6 h-6" /></div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-[#A872B5] font-medium uppercase tracking-wider truncate">{urun.kategori}</span>
            {urun.hazir_mi === false && <span className="text-[10px] text-stone-400 font-semibold whitespace-nowrap">Pasif</span>}
          </div>
          <h4 className="font-bold text-sm text-white truncate">{urun.ad}</h4>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className="text-[#DDAF53] font-bold text-xs tabular-nums">{urun.fiyat} ₺</span>
            {tukendi ? (
              <span className="text-[10px] text-rose-200 bg-rose-500/25 px-2.5 py-0.5 rounded-full border border-rose-500/50 font-bold">Tükendi</span>
            ) : kritikStok ? (
              <span className="text-[10px] text-amber-300 bg-amber-500/25 px-2.5 py-0.5 rounded-full border border-amber-500/60 flex items-center gap-1 tabular-nums animate-pulse font-extrabold shadow-sm">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Son {urun.stok_adedi} Adet Stokta
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {duzenleAcik && (
        <form onSubmit={detayKaydet} className="pt-2 border-t border-[#2A102E] flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="flex items-center gap-1.5">
            <span className="text-stone-400">₺</span>
            <input type="number" step="0.5" min="1" max="50000" value={fiyatTaslak} onChange={(e) => setFiyatTaslak(e.target.value)} className="w-20 bg-[#220E29] border border-[#521E5C] focus:border-[#DDAF53] rounded-lg px-2 py-1 text-xs font-semibold text-white tabular-nums outline-none" />
          </label>
          <label className="inline-flex items-center gap-1.5 text-stone-300 cursor-pointer">
            <input type="checkbox" checked={hazirTaslak} onChange={(e) => setHazirTaslak(e.target.checked)} className="accent-[#DDAF53]" />
            <span>Satışta</span>
          </label>
          <div className="flex items-center gap-1">
            <button type="submit" disabled={islemde} className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center cursor-pointer disabled:opacity-40" aria-label="Kaydet"><Check className="w-3.5 h-3.5" /></button>
            <button type="button" onClick={() => setDuzenleAcik(false)} className="w-8 h-8 rounded-lg bg-[#2A102E] text-stone-300 flex items-center justify-center border border-[#521E5C] cursor-pointer" aria-label="Vazgeç"><X className="w-3.5 h-3.5" /></button>
          </div>
        </form>
      )}
      <div className="flex items-center justify-between pt-2 border-t border-[#2A102E]">
        <div className="text-xs text-stone-300">Stok: <strong className="text-white text-sm tabular-nums">{urun.stok_adedi}</strong> adet</div>
        <div className="flex items-center gap-2 lg:gap-1">
          {onDetayGuncelle && (
            <button type="button" disabled={islemde} onClick={() => { setFiyatTaslak(String(urun.fiyat)); setHazirTaslak(urun.hazir_mi !== false); setDuzenleAcik((v) => !v); }} className="w-11 h-11 lg:w-8 lg:h-8 rounded-xl lg:rounded-lg bg-[#2A102E] hover:bg-[#4D1857] text-[#DDAF53] flex items-center justify-center transition-colors cursor-pointer border border-[#521E5C] disabled:opacity-40" aria-label={`${urun.ad} fiyat düzenle`}>
              <Pencil className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
            </button>
          )}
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
