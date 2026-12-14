import React, { useEffect, useState } from 'react';
import { AlertCircle, Clock, Loader2, MapPin, Power, Store, Video } from 'lucide-react';
import { GelAlSubesi } from '@/src/veritabani/SubeTipleri';
import { SubeKapakYukleyici } from './SubeKapakYukleyici';

interface Props {
  sube: GelAlSubesi; subeAcikMi: boolean; acilisSaati: string; kapanisSaati: string; durumKaydediliyor: boolean;
  onDurumDegistir?: () => void; onCanliYayinToggle?: () => void;
  onKapakGuncelle?: (yeniUrl: string) => Promise<void> | void;
}

export const SubeBilgiUstSatir: React.FC<Props> = ({
  sube, subeAcikMi, acilisSaati, kapanisSaati, durumKaydediliyor, onDurumDegistir, onCanliYayinToggle, onKapakGuncelle,
}) => {
  const [gorselHatali, setGorselHatali] = useState(false);
  useEffect(() => { setGorselHatali(false); }, [sube.gorsel]);

  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4">
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-[#3E1646] border border-[#6D237A] overflow-hidden flex items-center justify-center text-[#DDAF53] shrink-0 relative shadow-inner">
          {sube.gorsel && !gorselHatali ? <img src={sube.gorsel} alt={sube.ad} onError={() => setGorselHatali(true)} className="w-full h-full object-cover" /> : <Store className="w-6 h-6 text-[#DDAF53]" />}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold border border-amber-500/40 inline-block">Şube Yönetim Merkezi</span>
            {!subeAcikMi && (
              <span className="text-[10px] sm:text-xs px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/50 inline-flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" /> Şu an müşteri siparişine kapalı
              </span>
            )}
          </div>
          <h2 className="text-sm sm:text-lg font-bold text-white mt-0.5 truncate">{sube.ad}</h2>
          <p className="text-[11px] sm:text-xs text-stone-300 flex items-center gap-1 mt-0.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#DDAF53] shrink-0" /><span className="truncate">{sube.adres}</span>
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto justify-start md:justify-end">
        {onDurumDegistir && (
          <button type="button" onClick={onDurumDegistir} disabled={durumKaydediliyor} className={`min-h-[44px] lg:min-h-[36px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border disabled:opacity-60 ${subeAcikMi ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200 hover:bg-emerald-900/70' : 'bg-rose-950/80 border-rose-500 text-rose-200 hover:bg-rose-900/70'}`}>
            {durumKaydediliyor ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Power className="w-3.5 h-3.5" />}
            <span>{subeAcikMi ? 'Şube Açık' : 'Şube Kapalı'}</span>
          </button>
        )}
        {onKapakGuncelle && <SubeKapakYukleyici mevcutGorsel={sube.gorsel} onGorselYuklendi={onKapakGuncelle} />}
        <div className="min-h-[44px] lg:min-h-[36px] bg-[#180A1F] border border-[#3E1646] rounded-xl px-3 py-2 text-xs flex items-center gap-1.5 tabular-nums">
          <Clock className="w-3.5 h-3.5 text-[#DDAF53]" /><span>{sube.calisma_saatleri || `${acilisSaati} - ${kapanisSaati}`}</span>
        </div>
        <button onClick={onCanliYayinToggle} type="button" className={`min-h-[44px] lg:min-h-[36px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer border ${sube.canli_yayin_aktif_mi ? 'bg-rose-950/80 border-rose-500 text-rose-200' : 'bg-emerald-950/80 border-emerald-500 text-emerald-200'}`}>
          <Video className="w-3.5 h-3.5" />{sube.canli_yayin_aktif_mi ? 'Canlı Yayını Kapat' : 'Canlı Yayını Aç'}
        </button>
      </div>
    </div>
  );
};
