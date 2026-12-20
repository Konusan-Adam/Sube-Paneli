import React from 'react';
import { LogOut, Store } from 'lucide-react';
import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';
import { SubeSecimKutusu } from './SubeSecimKutusu';
import { SubeZilButonu } from './SubeZilButonu';

interface Props {
  subeler: GelAlSubesi[]; aktifSubeId: string; gosterilenSubeAdi: string; yoneticiAdi?: string;
  mobilLogoSrc: string; bildirimZili?: React.ReactNode; onLogoHatasi: () => void; onSubeSec: (id: string) => void; onCikisYap: () => void;
}

export const SubeMasaustuUstCubuk: React.FC<Props> = ({
  subeler, aktifSubeId, gosterilenSubeAdi, yoneticiAdi, mobilLogoSrc, bildirimZili, onLogoHatasi, onSubeSec, onCikisYap,
}) => (
  <header className="hidden lg:flex bg-[#220E29] border-b border-[#3E1646] px-6 py-3 items-center justify-between gap-3 shadow-lg">
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-10 h-10 rounded-xl bg-[#180A1F] border border-[#DDAF53]/60 overflow-hidden flex items-center justify-center text-[#DDAF53] shadow-md shrink-0">
        {mobilLogoSrc ? (
          <img src={mobilLogoSrc} alt={gosterilenSubeAdi} onError={onLogoHatasi} className="w-full h-full object-cover" />
        ) : (
          <Store className="w-5 h-5 text-[#DDAF53]" />
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h1 className="font-bold text-sm text-white truncate">{gosterilenSubeAdi}</h1>
          {aktifSubeId && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#180A1F] border border-[#521E5C] text-[#DDAF53] font-mono">
              {aktifSubeId}
            </span>
          )}
        </div>
        <p className="text-xs text-[#A872B5] truncate">
          Şube Müdürü: <strong className="text-white">{yoneticiAdi}</strong>
        </p>
      </div>
    </div>
    <div className="flex items-center gap-2.5 shrink-0">
      {subeler.length > 1 && <SubeSecimKutusu subeler={subeler} aktifSubeId={aktifSubeId} onSubeSec={onSubeSec} />}
      {bildirimZili}
      <SubeZilButonu />
      <button type="button" onClick={onCikisYap} className="px-3 py-2 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-200 text-xs font-bold border border-rose-500/50 transition-colors cursor-pointer flex items-center gap-1" title="Güvenli Çıkış Yap">
        <LogOut className="w-3.5 h-3.5" />
        <span>Çıkış</span>
      </button>
    </div>
  </header>
);
