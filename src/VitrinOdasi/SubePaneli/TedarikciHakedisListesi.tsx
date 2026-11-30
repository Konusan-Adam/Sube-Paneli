import React from 'react';
import { Users, Plus } from 'lucide-react';
import { TedarikciHakedis } from '@/src/veritabani/SubeTipleri';
import { TedarikciHakedisKarti } from './TedarikciHakedisKarti';

interface Props {
  subeId: string;
  hakedisler: TedarikciHakedis[];
  onYeniTeslimatAc: () => void;
}

export const TedarikciHakedisListesi: React.FC<Props> = ({ subeId, hakedisler, onYeniTeslimatAc }) => (
  <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4">
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#3E1646] pb-3">
      <div className="flex items-center gap-2">
        <Users className="w-5 h-5 text-[#DDAF53]" />
        <div>
          <h3 className="font-bold text-sm sm:text-base text-white">Tedarikçi &amp; Ev Mutfağı Hak Edişleri</h3>
          <p className="text-[10px] sm:text-[11px] text-[#A872B5]">Süper Admin (Patron) onay havuzuyla senkronize çalışır</p>
        </div>
      </div>
      <button
        type="button"
        disabled={!subeId}
        onClick={onYeniTeslimatAc}
        className="w-full sm:w-auto px-3.5 py-2 bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md border border-[#9633A7]"
      >
        <Plus className="w-4 h-4" /> Yeni Teslimat Girişi
      </button>
    </div>

    {hakedisler.length === 0 ? (
      <div className="py-10 text-center text-stone-400 bg-[#180A1F] rounded-xl border border-[#3E1646] space-y-2">
        <Users className="w-8 h-8 mx-auto text-[#521E5C]" />
        <p className="text-xs">Henüz tedarikçi teslimatı kaydedilmemiş.</p>
        <p className="text-[10px] text-stone-500">&quot;Yeni Teslimat Girişi&quot; butonuyla ev hanımlarından gelen taze ürünleri ekleyebilirsiniz.</p>
      </div>
    ) : (
      <div className="space-y-2.5">
        {hakedisler.map((h) => (
          <TedarikciHakedisKarti key={h.id} hakedis={h} />
        ))}
      </div>
    )}
  </div>
);
