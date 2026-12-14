import React from 'react';
import { AlertCircle, PackageCheck, Plus, X } from 'lucide-react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { useSubeTedarikModali } from '@/src/MalzemeCekmeceleri/Sube/useSubeTedarikModali';
import { TedarikMutfakVeUrunSecici } from './TedarikMutfakVeUrunSecici';
import { TedarikUrunOnizlemeVeOzel } from './TedarikUrunOnizlemeVeOzel';
import { TedarikFiyatVeOzetAlani } from './TedarikFiyatVeOzetAlani';

interface Props {
  subeId: string;
  subeAdi: string;
  urunler: SubeUrunu[];
  acikMi: boolean;
  onKapat: () => void;
  onBasarili: () => void;
}

export const SubeTedarikGirisModali: React.FC<Props> = (props) => {
  const m = useSubeTedarikModali(props);
  if (!props.acikMi) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#180A1F] border border-[#521E5C] text-white w-full max-w-lg rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#3E1646] pb-3">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[#DDAF53]" />
            <div>
              <h3 className="font-bold text-sm">Tedarikçi Teslimatı Girişi</h3>
              <p className="text-[11px] text-[#A872B5]">Onaylı mutfaklardan ürün seçin ve şube tezgahına aktarın</p>
            </div>
          </div>
          <button type="button" onClick={props.onKapat} className="w-11 h-11 rounded-xl hover:bg-[#2A102E] text-stone-400 hover:text-white flex items-center justify-center cursor-pointer" aria-label="Kapat"><X className="w-5 h-5" /></button>
        </div>
        {m.hata && (
          <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" /><span>{m.hata}</span>
          </div>
        )}
        <form onSubmit={m.kaydet} className="space-y-3.5 text-xs">
          <TedarikMutfakVeUrunSecici mutfaklar={m.mutfaklar} mutfaklarYukleniyor={m.mutfaklarYukleniyor} secilenTedarikciId={m.secilenTedarikciId} yemekler={m.yemekler} yemeklerYukleniyor={m.yemeklerYukleniyor} secilenYemekId={m.secilenYemekId} onTedarikciDegistir={m.setSecilenTedarikciId} onUrunSecimiDegistir={m.urunSecimiDegisti} />
          <TedarikUrunOnizlemeVeOzel secilenYemek={m.secilenYemek} ozelUrunModu={m.ozelUrunModu} ozelUrunAdi={m.ozelUrunAdi} ozelKategori={m.ozelKategori} onOzelUrunAdiDegistir={m.setOzelUrunAdi} onOzelKategoriDegistir={m.setOzelKategori} />
          <TedarikFiyatVeOzetAlani teslimAdedi={m.teslimAdedi} birimAlisFiyati={m.birimAlisFiyati} satisFiyati={m.satisFiyati} onTeslimAdediDegistir={m.setTeslimAdedi} onBirimAlisDegistir={m.setBirimAlisFiyati} onSatisFiyatiDegistir={m.setSatisFiyati} />
          <button type="submit" disabled={m.yukleniyor || m.mutfaklarYukleniyor || !m.secilenTedarikciId} className="w-full min-h-[46px] py-2.5 bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-50 text-white font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2 border border-[#9633A7]">
            <Plus className="w-4 h-4 text-[#DDAF53]" /><span>{m.yukleniyor ? 'Kaydediliyor...' : 'Teslimatı Onayla & Stoka Ekle'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
