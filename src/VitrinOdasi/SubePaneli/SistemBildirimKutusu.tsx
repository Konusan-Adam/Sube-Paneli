import React from 'react';
import { Bell, CheckCheck, RefreshCw, X } from 'lucide-react';
import { SistemBildirimi } from '@/src/veritabani/sistemBildirimTipleri';
import { SistemBildirimKarti } from './SistemBildirimKarti';

interface Props {
  bildirimler: SistemBildirimi[];
  okunmamisSayisi: number;
  yukleniyor: boolean;
  hata: string;
  onKapat: () => void;
  onKartaTikla: (bildirim: SistemBildirimi) => void;
  onOkunduIsaretle: (bildirimId: string) => void;
  onTumunuOkundu: () => void;
  onYenile: () => void;
}

export const SistemBildirimKutusu: React.FC<Props> = ({
  bildirimler, okunmamisSayisi, yukleniyor, hata, onKapat, onKartaTikla, onOkunduIsaretle, onTumunuOkundu, onYenile,
}) => (
  <div
    role="dialog"
    aria-label="Sistem bildirimleri mesaj kutusu"
    className="fixed inset-x-3 top-16 sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 z-50 bg-[#220E29] border border-[#521E5C] rounded-2xl shadow-2xl overflow-hidden text-white"
  >
    <div className="px-4 py-3 bg-[#180A1F] border-b border-[#3E1646] flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <Bell className="w-4 h-4 text-[#DDAF53] shrink-0" />
        <h3 className="text-xs font-bold text-white truncate">Sistem Bildirimleri</h3>
        {okunmamisSayisi > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold tabular-nums">
            {okunmamisSayisi}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1 shrink-0">
        {okunmamisSayisi > 0 && (
          <button type="button" onClick={onTumunuOkundu} className="px-2 py-1 rounded-lg bg-[#2A102E] hover:bg-[#3E1646] text-[10px] font-bold text-[#DDAF53] border border-[#521E5C] inline-flex items-center gap-1 cursor-pointer" title="Tümünü okundu işaretle">
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Tümü Okundu</span>
          </button>
        )}
        <button type="button" onClick={onKapat} className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#2A102E] cursor-pointer" aria-label="Bildirim kutusunu kapat">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>

    <div className="p-3 max-h-[68vh] sm:max-h-[400px] overflow-y-auto space-y-2.5">
      {yukleniyor && bildirimler.length === 0 ? (
        <p className="py-8 text-center text-xs text-[#A872B5]">Bildirimler kontrol ediliyor...</p>
      ) : hata && bildirimler.length === 0 ? (
        <div className="py-6 text-center space-y-2">
          <p className="text-xs text-rose-300">{hata}</p>
          <button type="button" onClick={onYenile} className="px-3 py-1.5 rounded-xl bg-[#2A102E] border border-[#521E5C] text-xs font-bold text-[#DDAF53] inline-flex items-center gap-1.5 cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Tekrar Dene</span>
          </button>
        </div>
      ) : bildirimler.length === 0 ? (
        <div className="py-8 text-center text-stone-400 space-y-1.5">
          <Bell className="w-7 h-7 mx-auto text-[#DDAF53]/50" />
          <p className="text-xs">Aktif sistem bildirimi bulunmuyor.</p>
        </div>
      ) : (
        bildirimler.map((b) => (
          <SistemBildirimKarti key={b.id} bildirim={b} onTikla={onKartaTikla} onOkunduIsaretle={onOkunduIsaretle} />
        ))
      )}
    </div>
  </div>
);
