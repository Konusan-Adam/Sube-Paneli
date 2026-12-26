import React from 'react';
import { Clock, RefreshCw, Wrench } from 'lucide-react';

interface Props {
  baslik: string;
  mesaj: string;
  tahminiSure?: string;
  hataKodu?: string;
  kontrolEdiliyor?: boolean;
  onYenile: () => void;
}

export const BakimEkrani: React.FC<Props> = ({
  baslik,
  mesaj,
  tahminiSure,
  hataKodu,
  kontrolEdiliyor = false,
  onYenile,
}) => (
  <main className="min-h-screen bg-[#180A1F] text-white flex items-center justify-center p-5 sm:p-8">
    <section className="max-w-lg w-full bg-[#220E29] border border-[#521E5C] rounded-2xl p-6 sm:p-9 space-y-6 text-center shadow-2xl">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-[#3E1646] border border-[#6D237A] flex items-center justify-center">
        <Wrench className="w-7 h-7 text-[#DDAF53]" aria-hidden="true" />
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-semibold text-[#A872B5]">Afyon Ev Lezzetleri · Şube Paneli</p>
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight text-balance">{baslik}</h1>
        <p className="text-sm text-stone-300 leading-relaxed max-w-md mx-auto">{mesaj}</p>
      </div>

      {(tahminiSure || hataKodu) && (
        <div className="border-y border-[#3E1646] py-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-stone-300">
          {tahminiSure && (
            <span className="inline-flex items-center gap-1.5 font-medium text-[#DDAF53] tabular-nums">
              <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Tahmini Süre: {tahminiSure}
            </span>
          )}
          {tahminiSure && hataKodu && <span aria-hidden="true" className="text-[#521E5C]">·</span>}
          {hataKodu && (
            <span className="font-mono text-[#A872B5] tabular-nums">Referans: {hataKodu}</span>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onYenile}
          disabled={kontrolEdiliyor}
          className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 rounded-xl bg-[#6D237A] hover:bg-[#852C94] border border-[#9633A7] text-xs font-bold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
        >
          <RefreshCw className={`w-4 h-4 text-[#DDAF53] ${kontrolEdiliyor ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{kontrolEdiliyor ? 'Kontrol Ediliyor...' : 'Durumu Yeniden Kontrol Et'}</span>
        </button>
      </div>
    </section>
  </main>
);
