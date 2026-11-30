import React from 'react';
import { Check, Play, Square } from 'lucide-react';
import { HAZIR_ZIL_SESLERI, SeciliZilKimligi } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';

interface Props {
  seciliKimlik: SeciliZilKimligi;
  calinanOnizleme: SeciliZilKimligi | null;
  onMelodiSec: (kimlik: SeciliZilKimligi) => void;
  onOnizlemeDegistir: (kimlik: SeciliZilKimligi) => void;
}

export const ZilHazirMelodiListesi: React.FC<Props> = ({
  seciliKimlik,
  calinanOnizleme,
  onMelodiSec,
  onOnizlemeDegistir,
}) => (
  <div className="space-y-2">
    <p className="text-xs font-bold text-[#DDAF53] uppercase tracking-wider">Hazır Alarm Zil Sesleri</p>
    <div className="space-y-2">
      {HAZIR_ZIL_SESLERI.map((zil) => {
        const secili = seciliKimlik === zil.kimlik;
        const caliyor = calinanOnizleme === zil.kimlik;
        return (
          <div key={zil.kimlik} className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 transition-colors ${secili ? 'bg-[#6D237A]/35 border-[#DDAF53]' : 'bg-[#180A1F] border-[#3E1646] hover:border-[#6D237A]'}`}>
            <button type="button" onClick={() => onMelodiSec(zil.kimlik)} className="flex-1 text-left flex items-center gap-3 min-w-0 cursor-pointer">
              <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${secili ? 'bg-[#DDAF53] border-[#DDAF53] text-[#180A1F]' : 'border-[#A872B5]/50'}`}>
                {secili && <Check className="w-3.5 h-3.5 stroke-[3]" />}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{zil.ad}</p>
                <p className="text-[11px] text-[#A872B5] truncate">{zil.aciklama}</p>
              </div>
            </button>
            <button type="button" onClick={() => onOnizlemeDegistir(zil.kimlik)} className={`px-3 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer ${caliyor ? 'bg-rose-600 text-white' : 'bg-[#2A102E] hover:bg-[#3E1646] text-[#DDAF53] border border-[#521E5C]'}`}>
              {caliyor ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{caliyor ? 'Durdur' : 'Dinle'}</span>
            </button>
          </div>
        );
      })}
    </div>
  </div>
);
