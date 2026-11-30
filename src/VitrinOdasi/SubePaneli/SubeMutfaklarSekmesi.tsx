import React from 'react';
import { ChefHat, Loader2, Search, UtensilsCrossed } from 'lucide-react';
import { useMutfaklarVeYemekler } from '@/src/MalzemeCekmeceleri/Sube/useMutfaklarVeYemekler';
import { MutfakYemekIzgaraKarti } from './MutfakYemekIzgaraKarti';
import { SubeMutfakKartListesi } from './SubeMutfakKartListesi';

export const SubeMutfaklarSekmesi: React.FC = () => {
  const {
    filtrelenmisMutfaklar, filtrelenmisYemekler, mutfakBilgiHaritasi, yemekSayisiHaritasi,
    yukleniyor, hata, seciliMutfakId, setSeciliMutfakId, aramaMetni, setAramaMetni, toplamYemek,
  } = useMutfaklarVeYemekler(true);

  const seciliMutfakAdi = seciliMutfakId === 'tumu'
    ? 'Tüm Mutfakların Yemekleri'
    : mutfakBilgiHaritasi.get(seciliMutfakId)?.ad || 'Mutfak Yemekleri';

  return (
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3E1646] pb-3">
        <div className="flex items-center gap-2">
          <ChefHat className="w-5 h-5 text-[#DDAF53]" />
          <h3 className="font-bold text-sm sm:text-base text-white">Mutfaklar ve Ekledikleri Yemekler</h3>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-[#A872B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="text" value={aramaMetni} onChange={(e) => setAramaMetni(e.target.value)} placeholder="Mutfak veya yemek ara..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#180A1F] border border-[#521E5C] text-xs text-white placeholder-[#A872B5]/70 focus:outline-none focus:border-[#DDAF53]" />
        </div>
      </div>
      {hata && <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-medium">{hata}</div>}
      {yukleniyor ? (
        <div className="py-12 flex items-center justify-center gap-2 text-xs text-[#A872B5]">
          <Loader2 className="w-5 h-5 animate-spin text-[#DDAF53]" /><span>Mutfaklar ve yemekler yükleniyor...</span>
        </div>
      ) : (
        <>
          <SubeMutfakKartListesi mutfaklar={filtrelenmisMutfaklar} seciliMutfakId={seciliMutfakId} yemekSayisiHaritasi={yemekSayisiHaritasi} toplamYemek={toplamYemek} onMutfakSec={setSeciliMutfakId} />
          <div className="flex items-center justify-between pt-2 border-t border-[#3E1646]">
            <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
              <UtensilsCrossed className="w-4 h-4 text-[#DDAF53]" /><span>{seciliMutfakAdi}</span>
            </h4>
            <span className="text-[11px] text-[#A872B5] tabular-nums">{filtrelenmisYemekler.length} yemek</span>
          </div>
          {filtrelenmisYemekler.length === 0 ? (
            <div className="py-10 text-center text-xs text-stone-400">Seçili kriterlere uygun yemek bulunamadı.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtrelenmisYemekler.map((y) => (
                <MutfakYemekIzgaraKarti key={y.id} yemek={y} mutfakAdi={mutfakBilgiHaritasi.get(y.mutfak_id)?.ad || 'Kayıtlı Mutfak'} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};
