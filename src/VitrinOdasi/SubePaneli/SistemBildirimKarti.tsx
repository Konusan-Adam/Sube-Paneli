import React from 'react';
import { AlertTriangle, ArrowRight, Check, Info } from 'lucide-react';
import { SistemBildirimi } from '@/src/veritabani/sistemBildirimTipleri';
import { siparisListesineOdakGerekliMi } from '@/src/MalzemeCekmeceleri/Sube/sistemBildirimYardimcisi';

interface Props {
  bildirim: SistemBildirimi;
  onTikla: (bildirim: SistemBildirimi) => void;
  onOkunduIsaretle: (bildirimId: string) => void;
}

export const SistemBildirimKarti: React.FC<Props> = ({ bildirim, onTikla, onOkunduIsaretle }) => {
  const siparisYonlendirmesiVar = siparisListesineOdakGerekliMi(bildirim.tiklamaEylemi);
  const ikonSinifi = bildirim.oncelik === 'acil' ? 'text-rose-400 bg-rose-500/15' : bildirim.oncelik === 'uyari' ? 'text-amber-300 bg-amber-500/15' : 'text-[#DDAF53] bg-[#DDAF53]/15';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onTikla(bildirim)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTikla(bildirim); } }}
      className={`p-3 rounded-xl border transition-all cursor-pointer text-left ${bildirim.okunduMu ? 'bg-[#180A1F]/70 border-[#3E1646] opacity-80 hover:opacity-100' : 'bg-[#2A102E] border-[#DDAF53]/50 shadow-md hover:border-[#DDAF53]'}`}
    >
      <div className="flex items-start gap-2.5">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${ikonSinifi}`}>
          {bildirim.oncelik === 'bilgi' ? <Info className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-white truncate flex items-center gap-1.5">
              {!bildirim.okunduMu && <span className="w-2 h-2 rounded-full bg-[#DDAF53] shrink-0" />}
              <span className="truncate">{bildirim.baslik}</span>
            </h4>
            {bildirim.tarihMetni && <span className="text-[10px] text-[#A872B5] shrink-0 tabular-nums">{bildirim.tarihMetni}</span>}
          </div>
          {bildirim.mesaj && <p className="text-[11px] text-stone-300 mt-1 leading-relaxed whitespace-pre-line">{bildirim.mesaj}</p>}
          {(siparisYonlendirmesiVar || !bildirim.okunduMu) && (
            <div className="mt-2 flex items-center justify-between gap-2">
              {siparisYonlendirmesiVar ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#DDAF53]">
                  <span>Şube Siparişlerine Git</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              ) : <span />}
              {!bildirim.okunduMu && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onOkunduIsaretle(bildirim.id); }}
                  className="px-2 py-1 rounded-lg bg-[#180A1F] hover:bg-[#3E1646] border border-[#521E5C] text-[10px] font-semibold text-[#DDAF53] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Okundu</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
