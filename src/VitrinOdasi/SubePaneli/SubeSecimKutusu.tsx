import React from 'react';
import { Store } from 'lucide-react';
import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';

interface Props {
  subeler: GelAlSubesi[];
  aktifSubeId: string;
  onSubeSec: (subeId: string) => void;
  mobilMi?: boolean;
}

export const SubeSecimKutusu: React.FC<Props> = ({
  subeler,
  aktifSubeId,
  onSubeSec,
  mobilMi = false,
}) => (
  <div className={mobilMi ? '' : 'flex items-center gap-2 bg-[#180A1F] border border-[#521E5C] rounded-xl px-2.5 py-1.5'}>
    {!mobilMi && <Store className="w-3.5 h-3.5 text-[#DDAF53] shrink-0" />}
    <select
      aria-label={mobilMi ? 'Aktif şube seçimi' : 'Aktif şubeyi değiştir'}
      value={aktifSubeId}
      onChange={(e) => onSubeSec(e.target.value)}
      className={
        mobilMi
          ? 'bg-[#2A102E] border border-[#521E5C] rounded-lg px-2 py-0.5 text-xs font-bold text-white max-w-[175px] truncate focus:outline-none focus:border-[#DDAF53]'
          : 'bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer'
      }
    >
      {subeler.map((s) => {
        const sId = s.id || s.kimlik || '';
        return (
          <option key={sId} value={sId} className="bg-[#220E29] text-white">
            {s.ad} {!mobilMi && s.ilce ? `(${s.ilce})` : ''}
          </option>
        );
      })}
    </select>
  </div>
);
