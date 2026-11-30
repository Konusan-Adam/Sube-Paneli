import React from 'react';
import { PackagePlus, Plus } from 'lucide-react';

interface Props {
  subeId: string;
  onIlkTeslimatAc: () => void;
}

export const SubeStokBosDurum: React.FC<Props> = ({ subeId, onIlkTeslimatAc }) => (
  <div className="py-10 px-4 rounded-xl bg-[#180A1F] border border-dashed border-[#521E5C] text-center space-y-3">
    <div className="w-12 h-12 rounded-2xl bg-[#2A102E] border border-[#521E5C] flex items-center justify-center mx-auto text-[#DDAF53]">
      <PackagePlus className="w-6 h-6" />
    </div>
    <div className="space-y-1 max-w-md mx-auto">
      <p className="text-sm font-bold text-white">Bu şubenin tezgahında henüz ürün yok</p>
      <p className="text-xs text-[#A872B5]">
        Onaylı ev mutfaklarından teslim alınan yemekleri tezgah stoğuna ekleyerek satışa başlatabilirsiniz.
      </p>
    </div>
    <button
      type="button"
      disabled={!subeId}
      onClick={onIlkTeslimatAc}
      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-50 text-white text-xs font-bold border border-[#9633A7] transition-colors cursor-pointer"
    >
      <Plus className="w-4 h-4 text-[#DDAF53]" />
      <span>İlk Teslimatı / Ürünü Ekle</span>
    </button>
  </div>
);
