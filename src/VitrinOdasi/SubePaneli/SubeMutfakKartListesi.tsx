import React from 'react';
import { ChefHat, MapPin } from 'lucide-react';
import { MutfakTipi } from '@/src/veritabani/VeriTipleri';
import { gorselUrlGuvenliYap } from '@/src/MalzemeCekmeceleri/sunucuGorselYukleyici';

interface Props {
  mutfaklar: MutfakTipi[]; seciliMutfakId: string; yemekSayisiHaritasi: Map<string, number>;
  toplamYemek: number; onMutfakSec: (id: string) => void;
}

export const SubeMutfakKartListesi: React.FC<Props> = ({
  mutfaklar, seciliMutfakId, yemekSayisiHaritasi, toplamYemek, onMutfakSec,
}) => {
  const kartSinifi = (secili: boolean) =>
    `p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
      secili ? 'bg-[#6D237A]/50 border-[#DDAF53] shadow-md' : 'bg-[#180A1F] border-[#3E1646] hover:border-[#6D237A]'
    }`;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <button type="button" onClick={() => onMutfakSec('tumu')} className={kartSinifi(seciliMutfakId === 'tumu')}>
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#2A102E] border border-[#521E5C] flex items-center justify-center shrink-0">
            <ChefHat className="w-5 h-5 text-[#DDAF53]" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">Tüm Mutfaklar</p>
            <p className="text-[11px] text-[#A872B5] tabular-nums">{mutfaklar.length} mutfak</p>
          </div>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#180A1F] border border-[#521E5C] text-[#DDAF53] tabular-nums">{toplamYemek}</span>
      </button>
      {mutfaklar.map((m) => {
        const mId = m.id || m.kimlik || '';
        const sayi = (yemekSayisiHaritasi.get(mId) || 0) + (m.kimlik && m.kimlik !== mId ? yemekSayisiHaritasi.get(m.kimlik) || 0 : 0);
        const secili = seciliMutfakId === mId;
        const gorsel = gorselUrlGuvenliYap(m.gorsel_url);
        return (
          <button key={mId} type="button" onClick={() => onMutfakSec(secili ? 'tumu' : mId)} className={kartSinifi(secili)}>
            <div className="flex items-center gap-2.5 min-w-0">
              {gorsel ? (
                <img src={gorsel} alt={m.ad} className="w-10 h-10 rounded-lg object-cover border border-[#521E5C] shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-[#2A102E] border border-[#521E5C] flex items-center justify-center shrink-0"><ChefHat className="w-4 h-4 text-[#DDAF53]" /></div>
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">{m.ad}</p>
                <p className="text-[10px] text-stone-400 truncate flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#DDAF53] shrink-0" />
                  <span>{m.ilce || m.mahalle || (m.onayli_mi === false ? 'Onay Bekliyor' : 'Onaylı Mutfak')}</span>
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#2A102E] border border-[#521E5C] text-[#DDAF53] tabular-nums shrink-0">{sayi}</span>
          </button>
        );
      })}
    </div>
  );
};
