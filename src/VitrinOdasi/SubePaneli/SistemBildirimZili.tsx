import React, { useEffect, useRef, useState } from 'react';
import { Bell } from 'lucide-react';
import { SistemBildirimi } from '@/src/veritabani/sistemBildirimTipleri';
import { siparisListesineOdakGerekliMi } from '@/src/MalzemeCekmeceleri/Sube/sistemBildirimYardimcisi';
import { SistemBildirimKutusu } from './SistemBildirimKutusu';

interface Props {
  bildirimler: SistemBildirimi[];
  okunmamisSayisi: number;
  yukleniyor: boolean;
  hata: string;
  onOkunduIsaretle: (bildirimId: string) => void;
  onTumunuOkundu: () => void;
  onYenile: () => void;
  onSiparisOdakla: () => void;
}

export const SistemBildirimZili: React.FC<Props> = ({
  bildirimler, okunmamisSayisi, yukleniyor, hata, onOkunduIsaretle, onTumunuOkundu, onYenile, onSiparisOdakla,
}) => {
  const [acik, setAcik] = useState(false);
  const kapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!acik) return;
    const disariTiklandi = (e: MouseEvent) => { if (kapRef.current && !kapRef.current.contains(e.target as Node)) setAcik(false); };
    const escBasildi = (e: KeyboardEvent) => { if (e.key === 'Escape') setAcik(false); };
    document.addEventListener('mousedown', disariTiklandi);
    document.addEventListener('keydown', escBasildi);
    return () => { document.removeEventListener('mousedown', disariTiklandi); document.removeEventListener('keydown', escBasildi); };
  }, [acik]);

  const kartaTikla = (bildirim: SistemBildirimi) => {
    if (!bildirim.okunduMu) onOkunduIsaretle(bildirim.id);
    if (siparisListesineOdakGerekliMi(bildirim.tiklamaEylemi)) {
      setAcik(false);
      onSiparisOdakla();
    }
  };

  return (
    <div ref={kapRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setAcik((o) => !o)}
        aria-expanded={acik}
        aria-label={`Sistem bildirimleri${okunmamisSayisi > 0 ? ` (${okunmamisSayisi} okunmamış)` : ''}`}
        title="Sistem Bildirimleri"
        className={`relative min-h-[40px] w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
          okunmamisSayisi > 0
            ? 'bg-[#2A102E] border-[#DDAF53]/70 text-[#DDAF53] hover:bg-[#3E1646]'
            : 'bg-[#2A102E] border-[#521E5C] text-stone-300 hover:text-white hover:bg-[#3E1646]'
        }`}
      >
        <Bell className="w-4 h-4" />
        {okunmamisSayisi > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-extrabold tabular-nums flex items-center justify-center shadow-md ring-2 ring-[#220E29]">
            {okunmamisSayisi > 99 ? '99+' : okunmamisSayisi}
          </span>
        )}
      </button>

      {acik && (
        <SistemBildirimKutusu
          bildirimler={bildirimler}
          okunmamisSayisi={okunmamisSayisi}
          yukleniyor={yukleniyor}
          hata={hata}
          onKapat={() => setAcik(false)}
          onKartaTikla={kartaTikla}
          onOkunduIsaretle={onOkunduIsaretle}
          onTumunuOkundu={onTumunuOkundu}
          onYenile={onYenile}
        />
      )}
    </div>
  );
};
