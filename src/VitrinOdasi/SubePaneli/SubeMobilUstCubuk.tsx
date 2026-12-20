import React from 'react';
import { Power, Store } from 'lucide-react';
import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';
import { SubeSecimKutusu } from './SubeSecimKutusu';

interface Props {
  subeler: GelAlSubesi[]; aktifSubeId: string; gosterilenSubeAdi: string; mobilAltBaslik: string;
  mobilLogoSrc: string; subeAcikMi: boolean; durumGuncelleniyor: boolean; bildirimZili?: React.ReactNode;
  onLogoHatasi: () => void; onSubeSec: (id: string) => void; onAcikKapaliToggle: () => void;
}

export const SubeMobilUstCubuk: React.FC<Props> = ({
  subeler, aktifSubeId, gosterilenSubeAdi, mobilAltBaslik, mobilLogoSrc,
  subeAcikMi, durumGuncelleniyor, bildirimZili, onLogoHatasi, onSubeSec, onAcikKapaliToggle,
}) => (
  <header className="lg:hidden sticky top-0 z-30 h-14 bg-[#180A1F]/95 backdrop-blur-md border-b border-[#3E1646] px-3.5 flex items-center justify-between gap-2.5 shadow-md">
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-10 h-10 rounded-full border border-[#DDAF53]/60 bg-[#220E29] overflow-hidden flex items-center justify-center shrink-0">
        {mobilLogoSrc ? (
          <img src={mobilLogoSrc} alt={gosterilenSubeAdi} onError={onLogoHatasi} className="w-full h-full object-cover" />
        ) : (
          <Store className="w-5 h-5 text-[#DDAF53]" />
        )}
      </div>
      <div className="min-w-0">
        {subeler.length > 1 ? (
          <SubeSecimKutusu subeler={subeler} aktifSubeId={aktifSubeId} onSubeSec={onSubeSec} mobilMi />
        ) : (
          <h1 className="font-bold text-sm text-white truncate leading-tight">{gosterilenSubeAdi}</h1>
        )}
        <p className="text-[11px] text-[#A872B5] truncate leading-tight mt-0.5">{mobilAltBaslik}</p>
      </div>
    </div>
    <div className="flex items-center gap-2 shrink-0">
      {bildirimZili}
      <button
        type="button"
        onClick={onAcikKapaliToggle}
        disabled={durumGuncelleniyor || !aktifSubeId}
        className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer disabled:opacity-60 ${subeAcikMi ? 'bg-emerald-950/70 border-emerald-500/80 text-emerald-300' : 'bg-rose-950/70 border-rose-500/80 text-rose-300'}`}
        title={subeAcikMi ? 'Şubeyi kapatmak için dokun' : 'Şubeyi açmak için dokun'}
      >
        <Power className="w-3.5 h-3.5" />
        <span>{subeAcikMi ? 'Şube Açık' : 'Şube Kapalı'}</span>
      </button>
    </div>
  </header>
);
