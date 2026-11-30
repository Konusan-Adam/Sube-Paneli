import React, { useState } from 'react';
import { Package, Plus } from 'lucide-react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { subeUrunStokGuncelle } from '@/src/MalzemeCekmeceleri/Sube/subeStokServisi';
import { SubeTedarikGirisModali } from './SubeTedarikGirisModali';
import { SubeStokBosDurum } from './SubeStokBosDurum';
import { SubeStokUrunKarti } from './SubeStokUrunKarti';

interface Props {
  subeId: string;
  subeAdi?: string;
  urunler: SubeUrunu[];
  onStokGuncellendi: () => void;
}

export const SubeStokYonetimi: React.FC<Props> = ({ subeId, subeAdi = '', urunler, onStokGuncellendi }) => {
  const [islemdeId, setIslemdeId] = useState<string | null>(null);
  const [stokHatasi, setStokHatasi] = useState<string>('');
  const [teslimatModalAcik, setTeslimatModalAcik] = useState<boolean>(false);

  const stokDegistir = async (urun: SubeUrunu, miktarDegisimi: number) => {
    if (urun.sube_id !== subeId) return;
    setStokHatasi('');
    setIslemdeId(urun.id);
    try {
      const sonuc = await subeUrunStokGuncelle(subeId, urun, miktarDegisimi);
      if (!sonuc.basarili) { setStokHatasi(sonuc.hataMesaji || 'Stok güncellenemedi.'); return; }
      onStokGuncellendi();
    } finally { setIslemdeId(null); }
  };

  const subeUrunleri = urunler.filter((u) => u.sube_id === subeId);
  return (
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3E1646] pb-3">
        <div className="flex items-center gap-2"><Package className="w-5 h-5 text-[#DDAF53]" /><h3 className="font-bold text-sm sm:text-base text-white">Anlık Şube Tezgah Stokları</h3></div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] sm:text-xs text-[#A872B5] bg-[#180A1F] px-2.5 sm:px-3 py-1 rounded-full border border-[#3E1646]">{subeUrunleri.length} Ürün</span>
          <button type="button" disabled={!subeId} onClick={() => setTeslimatModalAcik(true)} className="px-3 py-1.5 rounded-xl bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-50 text-white text-xs font-bold border border-[#9633A7] transition-colors cursor-pointer flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-[#DDAF53]" /><span>Teslimat / Ürün Ekle</span>
          </button>
        </div>
      </div>
      {stokHatasi && <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-medium">{stokHatasi}</div>}
      {subeUrunleri.length === 0 ? (
        <SubeStokBosDurum subeId={subeId} onIlkTeslimatAc={() => setTeslimatModalAcik(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subeUrunleri.map((u) => <SubeStokUrunKarti key={u.id} urun={u} islemde={islemdeId === u.id} onStokDegistir={stokDegistir} />)}
        </div>
      )}
      <SubeTedarikGirisModali subeId={subeId} subeAdi={subeAdi || subeId} urunler={subeUrunleri} acikMi={teslimatModalAcik} onKapat={() => setTeslimatModalAcik(false)} onBasarili={onStokGuncellendi} />
    </div>
  );
};
