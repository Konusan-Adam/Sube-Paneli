import React from 'react';
import { ChefHat, Loader2, Search } from 'lucide-react';
import { useMutfaklarVeYemekler } from '@/src/MalzemeCekmeceleri/Sube/useMutfaklarVeYemekler';
import { SubeMutfakAkordeonSatiri } from './SubeMutfakAkordeonSatiri';
import { SubeMutfakSayfalamaCubugu } from './SubeMutfakSayfalamaCubugu';

export const SubeMutfaklarSekmesi: React.FC = () => {
  const {
    sayfaMutfaklari, toplamMutfak, yukleniyor, hata, aramaMetni, setAramaMetni,
    sayfa, toplamSayfa, setSayfa, acikMutfakId, yemekOnbellegi, yuklenenMutfakId, yemekHatasi, mutfakUyarilari, yemekUyarilari, mutfakAcKapat,
  } = useMutfaklarVeYemekler(true);

  return (
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3E1646] pb-3">
        <div className="flex items-center gap-2">
          <ChefHat className="w-5 h-5 text-[#DDAF53]" />
          <div>
            <h3 className="font-bold text-sm sm:text-base text-white">Mutfaklar ve Menüleri</h3>
            <p className="text-[11px] text-[#A872B5]">Yemeklerini görmek istediğiniz mutfağa dokunun ({toplamMutfak} mutfak)</p>
          </div>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#A872B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="text" value={aramaMetni} onChange={(e) => setAramaMetni(e.target.value)} placeholder="Mutfak adı, ilçe veya mahalle..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#180A1F] border border-[#521E5C] text-xs text-white placeholder-[#A872B5]/70 focus:outline-none focus:border-[#DDAF53]" />
        </div>
      </div>
      {hata && <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-medium">{hata}</div>}
      {yukleniyor ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#A872B5]">
          <Loader2 className="w-5 h-5 animate-spin text-[#DDAF53]" /><span>Mutfak listesi yükleniyor...</span>
        </div>
      ) : sayfaMutfaklari.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-400">Aramaya uygun mutfak bulunamadı.</div>
      ) : (
        <div className="space-y-2.5">
          {sayfaMutfaklari.map((m) => {
            const mId = m.id || m.kimlik || '';
            const uyari = mutfakUyarilari[mId] || (m.kimlik ? mutfakUyarilari[m.kimlik] : undefined);
            return (
              <SubeMutfakAkordeonSatiri
                key={mId} mutfak={m} acikMi={acikMutfakId === mId} yukleniyorMu={yuklenenMutfakId === mId}
                yemekler={yemekOnbellegi[mId]} hata={yemekHatasi[mId]} uyariMesaji={uyari} yemekUyarilari={yemekUyarilari} onAcKapat={mutfakAcKapat}
              />
            );
          })}
        </div>
      )}
      <SubeMutfakSayfalamaCubugu sayfa={sayfa} toplamSayfa={toplamSayfa} toplamMutfak={toplamMutfak} onSayfaDegistir={setSayfa} />
    </div>
  );
};
