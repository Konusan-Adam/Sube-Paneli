import React from 'react';
import { BatteryCharging, Volume2 } from 'lucide-react';
import { androidZilCal, yerliAndroidOrtamindaMi } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';

interface Props {
  sesSeviyesi: number;
  pilBilgisi: string;
  onSesSeviyesiDegistir: (yeni: number) => void;
  onPilMuafiyetiIste: () => void;
}

export const ZilSesVePilAyarlari: React.FC<Props> = ({
  sesSeviyesi,
  pilBilgisi,
  onSesSeviyesiDegistir,
  onPilMuafiyetiIste,
}) => (
  <>
    <div className="p-3.5 rounded-xl bg-[#180A1F] border border-[#3E1646] space-y-2">
      <div className="flex items-center justify-between text-xs font-bold">
        <span className="flex items-center gap-1.5 text-white"><Volume2 className="w-4 h-4 text-[#DDAF53]" /><span>Alarm Ses Seviyesi</span></span>
        <span className="text-[#DDAF53] tabular-nums">%{Math.round(sesSeviyesi * 100)}</span>
      </div>
      <input type="range" min={20} max={100} step={5} value={Math.round(sesSeviyesi * 100)} onChange={(e) => onSesSeviyesiDegistir(Number(e.target.value) / 100)} className="w-full accent-[#DDAF53] cursor-pointer" />
    </div>
    {yerliAndroidOrtamindaMi() && (
      <div className="p-3.5 rounded-xl bg-[#180A1F] border border-[#521E5C] space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => androidZilCal('Afyon Şube Test Alarmı', 'Arka plan siren ve titreşim testi çalışıyor.', false, 5)} className="flex-1 min-w-[160px] px-3 py-2.5 rounded-xl bg-[#2A102E] hover:bg-[#3E1646] border border-[#521E5C] text-[#DDAF53] text-xs font-bold cursor-pointer">
            Native Alarm Testi (5 sn)
          </button>
          <button type="button" onClick={onPilMuafiyetiIste} className="flex-1 min-w-[160px] px-3 py-2.5 rounded-xl bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer">
            <BatteryCharging className="w-4 h-4" /><span>Pil Muafiyeti Ver</span>
          </button>
        </div>
        {pilBilgisi && <p className="text-[11px] text-emerald-300">{pilBilgisi}</p>}
      </div>
    )}
  </>
);
