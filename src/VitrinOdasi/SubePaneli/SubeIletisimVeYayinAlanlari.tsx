import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface Props {
  acikMi: boolean;
  telefon: string;
  eposta: string;
  yayinLinki: string;
  onAcKapat: () => void;
  onTelefonDegistir: (v: string) => void;
  onEpostaDegistir: (v: string) => void;
  onYayinLinkiDegistir: (v: string) => void;
}

export const SubeIletisimVeYayinAlanlari: React.FC<Props> = ({
  acikMi,
  telefon,
  eposta,
  yayinLinki,
  onAcKapat,
  onTelefonDegistir,
  onEpostaDegistir,
  onYayinLinkiDegistir,
}) => (
  <div className="border-t border-[#3E1646] pt-2.5 space-y-2.5">
    <button
      type="button"
      onClick={onAcKapat}
      className="text-xs font-semibold text-[#DDAF53] hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
    >
      {acikMi ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
      <span>{acikMi ? 'İletişim & Canlı Yayın Alanlarını Gizle' : 'İletişim & Canlı Yayın Linkini Düzenle'}</span>
    </button>
    {acikMi && (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-[#A872B5] block">Şube Telefonu</span>
          <input type="tel" value={telefon} onChange={(e) => onTelefonDegistir(e.target.value)} placeholder="05XX XXX XX XX" maxLength={24} className="w-full min-h-[40px] bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] rounded-xl px-3 py-1.5 text-xs text-white tabular-nums outline-none" />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-[#A872B5] block">Şube E-postası</span>
          <input type="email" value={eposta} onChange={(e) => onEpostaDegistir(e.target.value)} placeholder="sube@afyonevlezzetleri.com.tr" maxLength={120} className="w-full min-h-[40px] bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] rounded-xl px-3 py-1.5 text-xs text-white outline-none" />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-[#A872B5] block">YouTube Canlı Yayın Linki</span>
          <input type="url" value={yayinLinki} onChange={(e) => onYayinLinkiDegistir(e.target.value)} placeholder="https://youtube.com/..." maxLength={240} className="w-full min-h-[40px] bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] rounded-xl px-3 py-1.5 text-xs text-white outline-none" />
        </label>
      </div>
    )}
  </div>
);
