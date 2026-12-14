import React from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { YemekTipi } from '@/src/veritabani/VeriTipleri';

interface Props {
  secilenYemek: YemekTipi | null;
  ozelUrunModu: boolean;
  ozelUrunAdi: string;
  ozelKategori: string;
  onOzelUrunAdiDegistir: (v: string) => void;
  onOzelKategoriDegistir: (v: string) => void;
}

export const TedarikUrunOnizlemeVeOzel: React.FC<Props> = ({
  secilenYemek,
  ozelUrunModu,
  ozelUrunAdi,
  ozelKategori,
  onOzelUrunAdiDegistir,
  onOzelKategoriDegistir,
}) => (
  <>
    {secilenYemek && (
      <div className="p-3 rounded-xl bg-[#220E29] border border-[#3E1646] flex items-center gap-3">
        {secilenYemek.gorsel_url ? (
          <img src={secilenYemek.gorsel_url} alt={secilenYemek.baslik} onError={(e) => { e.currentTarget.style.display = 'none'; }} className="w-12 h-12 rounded-lg object-cover border border-[#521E5C] shrink-0" />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-[#2A102E] border border-[#521E5C] flex items-center justify-center text-[#DDAF53] shrink-0"><UtensilsCrossed className="w-5 h-5" /></div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-white truncate">{secilenYemek.baslik}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#6D237A]/50 text-[#DDAF53] border border-[#9633A7]/50 shrink-0">{secilenYemek.kategori}</span>
          </div>
          {secilenYemek.aciklama && <p className="text-[11px] text-stone-400 line-clamp-2 mt-0.5">{secilenYemek.aciklama}</p>}
        </div>
      </div>
    )}
    {ozelUrunModu && (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#220E29] border border-[#3E1646]">
        <div>
          <label className="block text-[#CFA353] font-semibold mb-1">Şubeye Özel Ürün Adı</label>
          <input type="text" maxLength={80} value={ozelUrunAdi} onChange={(e) => onOzelUrunAdiDegistir(e.target.value)} placeholder="Örn: Haşhaşlı Bükme (Tepsi)" className="w-full min-h-[42px] bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#DDAF53]" required />
        </div>
        <div>
          <label className="block text-[#CFA353] font-semibold mb-1">Kategori</label>
          <input type="text" maxLength={40} value={ozelKategori} onChange={(e) => onOzelKategoriDegistir(e.target.value)} placeholder="Örn: Hamur İşleri" className="w-full min-h-[42px] bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#DDAF53]" />
        </div>
      </div>
    )}
  </>
);
