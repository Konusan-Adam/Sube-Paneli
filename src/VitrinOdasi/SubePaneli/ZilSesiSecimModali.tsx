import React from 'react';
import { Music, X } from 'lucide-react';
import { useZilSesiModali } from '@/src/MalzemeCekmeceleri/Sube/useZilSesiModali';
import { ZilHazirMelodiListesi } from './ZilHazirMelodiListesi';
import { ZilOzelSesYuklemeKarti } from './ZilOzelSesYuklemeKarti';
import { ZilSesVePilAyarlari } from './ZilSesVePilAyarlari';

interface ZilSesiSecimModaliProps {
  acik: boolean;
  kapat: () => void;
}

export const ZilSesiSecimModali: React.FC<ZilSesiSecimModaliProps> = ({ acik, kapat }) => {
  const z = useZilSesiModali(acik);
  if (!acik) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3.5" role="dialog" aria-modal="true" aria-labelledby="zil-modal-baslik">
      <div className="w-full max-w-lg bg-[#220E29] border border-[#521E5C] rounded-2xl shadow-2xl overflow-hidden text-white">
        <div className="px-5 py-4 bg-[#180A1F] border-b border-[#3E1646] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#6D237A] flex items-center justify-center text-[#DDAF53]"><Music className="w-5 h-5" /></div>
            <div>
              <h2 id="zil-modal-baslik" className="text-base font-bold text-white">Zil Sesi Seç &amp; Ekle</h2>
              <p className="text-xs text-[#A872B5]">Ekran kapalıyken çalacak şube alarm zilini seçin</p>
            </div>
          </div>
          <button type="button" onClick={kapat} className="w-11 h-11 rounded-xl bg-[#2A102E] hover:bg-[#3E1646] text-stone-300 flex items-center justify-center cursor-pointer" aria-label="Kapat"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4 sm:p-5 space-y-4 max-h-[78vh] overflow-y-auto">
          {z.hataMesaji && <div className="px-3.5 py-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-semibold">{z.hataMesaji}</div>}
          <ZilHazirMelodiListesi seciliKimlik={z.ayarlar.seciliKimlik} calinanOnizleme={z.calinanOnizleme} onMelodiSec={z.melodiSec} onOnizlemeDegistir={z.onizlemeDegistir} />
          <ZilOzelSesYuklemeKarti ayarlar={z.ayarlar} calinanOnizleme={z.calinanOnizleme} onMelodiSec={z.melodiSec} onOnizlemeDegistir={z.onizlemeDegistir} onOzelSesSecildi={z.ozelSesSecildi} onOzelSesiKaldir={z.ozelSesiKaldir} />
          <ZilSesVePilAyarlari sesSeviyesi={z.ayarlar.sesSeviyesi} pilBilgisi={z.pilBilgisi} onSesSeviyesiDegistir={z.sesSeviyesiDegistir} onPilMuafiyetiIste={z.pilMuafiyetiIste} />
        </div>
        <div className="px-5 py-3.5 bg-[#180A1F] border-t border-[#3E1646] flex justify-end">
          <button type="button" onClick={kapat} className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#DDAF53] hover:bg-[#e8be68] text-[#180A1F] text-xs font-black cursor-pointer">Tamam ve Kaydet</button>
        </div>
      </div>
    </div>
  );
};
