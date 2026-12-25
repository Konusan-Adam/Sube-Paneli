import React from 'react';
import { MessageSquareQuote, RefreshCw, Search } from 'lucide-react';
import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';
import { DegerlendirmeFiltresi } from '@/src/veritabani/subeDegerlendirmeTipleri';
import { useSubeDegerlendirmeleri } from '@/src/MalzemeCekmeceleri/Sube/useSubeDegerlendirmeleri';
import { SubeDegerlendirmeOzetiKarti } from './SubeDegerlendirmeOzetiKarti';
import { SubeDegerlendirmeKarti } from './SubeDegerlendirmeKarti';

interface Props {
  subeId: string;
  sube: GelAlSubesi | null;
}

const FILTRE_SECENEKLERI: Array<{ id: DegerlendirmeFiltresi; etiket: string }> = [
  { id: 'tumu', etiket: 'Tümü' },
  { id: 'yuksek', etiket: '4+ Puan' },
  { id: 'dusuk', etiket: '4 Altı' },
];

export const SubeDegerlendirmelerSekmesi: React.FC<Props> = ({ subeId, sube }) => {
  const d = useSubeDegerlendirmeleri(Boolean(subeId), sube, subeId);

  return (
    <section className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-4 sm:p-5 text-white shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3E1646] pb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <MessageSquareQuote className="w-5 h-5 text-[#DDAF53] shrink-0" />
          <div className="min-w-0">
            <h3 className="font-bold text-sm sm:text-base text-white">Şube Yorum ve Değerlendirmeleri</h3>
            <p className="text-[11px] text-[#A872B5]">Yalnızca bu şubeye ait onaylanmış lezzet ve hijyen değerlendirmeleri</p>
          </div>
        </div>
        <button type="button" onClick={() => void d.yenile()} disabled={d.yukleniyor || !subeId} className="min-h-[40px] px-4 py-2 rounded-xl bg-[#180A1F] hover:bg-[#2F1237] border border-[#521E5C] text-xs font-semibold text-stone-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0">
          <RefreshCw className={`w-3.5 h-3.5 text-[#DDAF53] ${d.yukleniyor ? 'animate-spin' : ''}`} />
          <span>Yenile</span>
        </button>
      </div>

      <SubeDegerlendirmeOzetiKarti ozet={d.ozet} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#A872B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input type="text" value={d.arama} onChange={(e) => d.setArama(e.target.value)} placeholder="Müşteri, sipariş no veya yorum ara..." className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#180A1F] border border-[#521E5C] text-xs text-white placeholder-[#A872B5]/70 focus:outline-none focus:border-[#DDAF53]" />
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#180A1F] border border-[#3E1646] rounded-xl w-fit">
          {FILTRE_SECENEKLERI.map((secenek) => (
            <button key={secenek.id} type="button" onClick={() => d.setFiltre(secenek.id)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${d.filtre === secenek.id ? 'bg-[#6D237A] text-white' : 'text-[#A872B5] hover:text-white'}`}>
              {secenek.etiket}
            </button>
          ))}
        </div>
      </div>

      {d.hata && <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-medium">{d.hata}</div>}

      {d.yukleniyor && d.degerlendirmeler.length === 0 ? (
        <div className="space-y-3" aria-busy="true">
          {[1, 2, 3].map((n) => <div key={n} className="h-24 rounded-xl bg-[#180A1F] border border-[#3E1646] animate-pulse" />)}
        </div>
      ) : d.filtrelenmis.length === 0 ? (
        <div className="py-10 text-center text-xs text-stone-400">
          {d.degerlendirmeler.length === 0 ? 'Bu şube için onaylanmış müşteri değerlendirmesi henüz bulunmuyor.' : 'Arama veya puan filtresine uygun değerlendirme bulunamadı.'}
        </div>
      ) : (
        <div className="space-y-3">{d.filtrelenmis.map((kayit) => <SubeDegerlendirmeKarti key={kayit.id} kayit={kayit} onYanitKaydet={d.yanitKaydet} />)}</div>
      )}
    </section>
  );
};
