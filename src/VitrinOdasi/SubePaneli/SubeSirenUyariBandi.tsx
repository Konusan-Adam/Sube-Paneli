import React from 'react';
import { BellOff, BellRing } from 'lucide-react';
import { subeSireniniDurdur } from '@/src/MalzemeCekmeceleri/Sube/subeZilServisi';

export const SubeSirenUyariBandi: React.FC = () => (
  <div className="p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-rose-900 via-amber-900 to-rose-900 border-2 border-rose-500 text-white shadow-2xl animate-pulse flex flex-col sm:flex-row items-center justify-between gap-3">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center shrink-0 shadow-lg shadow-rose-950">
        <BellRing className="w-5 h-5 text-white animate-bounce" />
      </div>
      <div className="min-w-0 text-center sm:text-left">
        <p className="font-black text-sm sm:text-base text-rose-200 flex items-center justify-center sm:justify-start gap-1.5">
          <span>🚨 YENİ SİPARİŞ GELDİ!</span>
        </p>
        <p className="text-xs text-rose-100/90 font-medium">
          Tezgah için yeni sipariş düştü. Siren susturulana kadar çalmaya devam eder.
        </p>
      </div>
    </div>
    <button
      type="button"
      onClick={() => subeSireniniDurdur()}
      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white text-rose-900 hover:bg-rose-100 text-xs sm:text-sm font-black shadow-xl transition-transform active:scale-95 cursor-pointer flex items-center justify-center gap-2 shrink-0"
      title="Çalan Sireni Sustur"
    >
      <BellOff className="w-4 h-4 text-rose-700" />
      <span>SİRENİ SUSTUR</span>
    </button>
  </div>
);
