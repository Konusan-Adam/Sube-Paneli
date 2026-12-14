import React, { useEffect, useState } from 'react';
import { Users, Plus } from 'lucide-react';
import { TedarikciHakedis } from '@/src/veritabani/SubeTipleri';
import { TedarikciHakedisKarti } from './TedarikciHakedisKarti';
import { SubeAramaKutusu, SubeSayfalamaCubugu } from './SubeAramaVeSayfalama';

const SAYFA_BOYUTU = 15;
interface Props { subeId: string; hakedisler: TedarikciHakedis[]; onYeniTeslimatAc: () => void; }

export const TedarikciHakedisListesi: React.FC<Props> = ({ subeId, hakedisler, onYeniTeslimatAc }) => {
  const [arama, setArama] = useState('');
  const [sayfa, setSayfa] = useState(1);
  const q = arama.trim().toLowerCase();
  const filtrelenmis = q ? hakedisler.filter((h) => (h.tedarikci_adi || '').toLowerCase().includes(q) || (h.urun_adi || '').toLowerCase().includes(q)) : hakedisler;
  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmis.length / SAYFA_BOYUTU));
  const gecerliSayfa = Math.min(sayfa, toplamSayfa);
  useEffect(() => { setSayfa(1); }, [arama, subeId]);
  const gosterilenler = filtrelenmis.slice((gecerliSayfa - 1) * SAYFA_BOYUTU, gecerliSayfa * SAYFA_BOYUTU);

  return (
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-[#3E1646] pb-3">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-[#DDAF53]" />
          <div>
            <h3 className="font-bold text-sm sm:text-base text-white">Tedarikçi &amp; Ev Mutfağı Hak Edişleri</h3>
            <p className="text-[10px] sm:text-[11px] text-[#A872B5]">Süper Admin (Patron) onay havuzuyla senkronize çalışır</p>
          </div>
        </div>
        <button type="button" disabled={!subeId} onClick={onYeniTeslimatAc} className="w-full sm:w-auto min-h-[44px] lg:min-h-[38px] px-3.5 py-2 bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md border border-[#9633A7]">
          <Plus className="w-4 h-4" /> Yeni Teslimat Girişi
        </button>
      </div>
      {hakedisler.length > 0 && <SubeAramaKutusu deger={arama} yerTutucu="Mutfak veya ürün adına göre ara..." onDegistir={setArama} />}
      {gosterilenler.length === 0 ? (
        <div className="py-10 text-center text-stone-400 bg-[#180A1F] rounded-xl border border-[#3E1646] space-y-2">
          <Users className="w-8 h-8 mx-auto text-[#521E5C]" />
          <p className="text-xs">{arama ? 'Aramaya uygun hak ediş kaydı bulunamadı.' : 'Henüz tedarikçi teslimatı kaydedilmemiş.'}</p>
        </div>
      ) : (
        <div className="space-y-2.5">{gosterilenler.map((h) => <TedarikciHakedisKarti key={h.id} hakedis={h} />)}</div>
      )}
      <SubeSayfalamaCubugu sayfa={gecerliSayfa} toplamSayfa={toplamSayfa} toplamKayit={filtrelenmis.length} etiket="kayıt" onSayfaDegistir={setSayfa} />
    </div>
  );
};
