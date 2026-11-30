import React from 'react';
import { VolumeX } from 'lucide-react';
import { subeSireniniDurdur } from '@/src/MalzemeCekmeceleri/Sube/subeZilServisi';

interface Props {
  tamGenislik?: boolean;
}

export const SubeZilSirenSusturCubugu: React.FC<Props> = ({ tamGenislik = false }) => (
  <div
    className={`flex items-center gap-1.5 bg-rose-950/90 border-2 border-rose-500 rounded-xl animate-pulse shadow-lg shadow-rose-950/70 ${
      tamGenislik ? 'p-1.5 w-full' : 'p-0.5 sm:p-1 shrink-0'
    }`}
  >
    <button
      type="button"
      onClick={() => subeSireniniDurdur()}
      className={`rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md ${
        tamGenislik ? 'w-full min-h-[44px] px-3 py-2' : 'px-2.5 py-1.5'
      }`}
      title="Çalan Sireni Anında Sustur"
    >
      <VolumeX className="w-4 h-4 text-white animate-bounce" />
      <span>Sireni Sustur</span>
    </button>
  </div>
);
