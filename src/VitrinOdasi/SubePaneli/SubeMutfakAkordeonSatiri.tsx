import React, { useState } from 'react';
import { AlertTriangle, ChefHat, ChevronDown, ChevronUp, Loader2, MapPin } from 'lucide-react';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { gorselUrlGuvenliYap } from '@/src/MalzemeCekmeceleri/sunucuGorselYukleyici';
import { mutfakOnayliBelgeSayisi, mutfakYasalOnayliMi } from '@/src/MalzemeCekmeceleri/Sube/mutfakYasalOnayYardimcisi';
import { MutfakYemekIzgaraKarti } from './MutfakYemekIzgaraKarti';

interface Props {
  mutfak: MutfakTipi; acikMi: boolean; yukleniyorMu: boolean;
  yemekler?: YemekTipi[]; hata?: string; uyariMesaji?: string;
  yemekUyarilari?: Record<string, string>; onAcKapat: (mutfak: MutfakTipi) => void;
}

export const SubeMutfakAkordeonSatiri: React.FC<Props> = ({ mutfak, acikMi, yukleniyorMu, yemekler, hata, uyariMesaji, yemekUyarilari, onAcKapat }) => {
  const [gorselHatali, setGorselHatali] = useState(false);
  const gorsel = gorselUrlGuvenliYap(mutfak.gorsel_url);
  const onayliMi = mutfakYasalOnayliMi(mutfak);
  const onayliBelgeSayisi = mutfakOnayliBelgeSayisi(mutfak);
  const konum = [mutfak.mahalle, mutfak.ilce].filter(Boolean).join(', ') || mutfak.adres || 'Afyonkarahisar';
  const mutfakId = mutfak.id || mutfak.kimlik || '';
  return (
    <div className={`rounded-xl border transition-colors ${uyariMesaji ? 'border-amber-500/70 bg-amber-950/10' : acikMi ? 'bg-[#1D0B24] border-[#DDAF53]/80' : 'bg-[#180A1F] border-[#3E1646] hover:border-[#6D237A]'}`}>
      <button type="button" onClick={() => onAcKapat(mutfak)} className="w-full min-h-[56px] p-3 flex items-center justify-between gap-3 text-left cursor-pointer">
        <div className="flex items-center gap-3 min-w-0">
          {gorsel && !gorselHatali ? <img src={gorsel} alt={mutfak.ad} onError={() => setGorselHatali(true)} className="w-11 h-11 rounded-lg object-cover border border-[#521E5C] shrink-0" /> : <div className="w-11 h-11 rounded-lg bg-[#2A102E] border border-[#521E5C] flex items-center justify-center shrink-0"><ChefHat className="w-5 h-5 text-[#DDAF53]" /></div>}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-white truncate">{mutfak.ad}</h4>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${onayliMi ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300' : 'bg-amber-950/60 border-amber-500/40 text-amber-300'}`}>{onayliMi ? 'Onaylı' : `Beklemede (${onayliBelgeSayisi}/3)`}</span>
              {uyariMesaji && (
                <span className="text-[10px] text-amber-200 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/50 flex items-center gap-1 animate-pulse font-extrabold shrink-0">
                  <AlertTriangle className="w-3 h-3 text-amber-400" /> Şube Stok Girişi Yapıldı
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-400 flex items-center gap-1 mt-0.5 truncate"><MapPin className="w-3 h-3 text-[#DDAF53] shrink-0" /><span className="truncate">{konum}</span></p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {yemekler !== undefined && <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#2A102E] border border-[#521E5C] text-[#DDAF53] tabular-nums">{yemekler.length} yemek</span>}
          {acikMi ? <ChevronUp className="w-4 h-4 text-[#DDAF53]" /> : <ChevronDown className="w-4 h-4 text-[#A872B5]" />}
        </div>
      </button>
      {acikMi && (
        <div className="px-3 pb-3.5 pt-2 border-t border-[#3E1646]/80 space-y-3">
          {uyariMesaji && (
            <div className="p-3 bg-amber-500/15 border border-amber-500/40 rounded-xl text-amber-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
              <span className="font-bold">{uyariMesaji}</span>
            </div>
          )}
          {yukleniyorMu ? (
            <div className="py-6 flex items-center justify-center gap-2 text-xs text-[#A872B5]"><Loader2 className="w-4 h-4 animate-spin text-[#DDAF53]" /><span>Mutfağın yemekleri yükleniyor...</span></div>
          ) : hata ? (
            <div className="p-2.5 rounded-lg bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs">{hata}</div>
          ) : !yemekler?.length ? (
            <p className="py-5 text-center text-xs text-stone-400">Bu mutfağa ait kayıtlı yemek bulunmuyor.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {yemekler.map((y) => {
                const yemekUyarisi =
                  yemekUyarilari?.[`${mutfakId}__${y.id}`] ||
                  (mutfak.kimlik ? yemekUyarilari?.[`${mutfak.kimlik}__${y.id}`] : undefined);
                return <MutfakYemekIzgaraKarti key={y.id} yemek={y} mutfakAdi={mutfak.ad} uyariMesaji={yemekUyarisi} />;
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
