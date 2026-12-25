import React from 'react';

export type StokDurumFiltresi = 'tumu' | 'azalan' | 'tukenen';

interface Props {
  seciliFiltre: StokDurumFiltresi;
  toplamSayi: number;
  azalanSayi: number;
  tukenenSayi: number;
  onFiltreSec: (filtre: StokDurumFiltresi) => void;
}

export const SubeStokFiltreCubugu: React.FC<Props> = ({
  seciliFiltre,
  toplamSayi,
  azalanSayi,
  tukenenSayi,
  onFiltreSec,
}) => {
  const secenekler: Array<{ id: StokDurumFiltresi; etiket: string; sayi: number }> = [
    { id: 'tumu', etiket: 'Tümü', sayi: toplamSayi },
    { id: 'azalan', etiket: 'Azalan (< 5)', sayi: azalanSayi },
    { id: 'tukenen', etiket: 'Tükendi', sayi: tukenenSayi },
  ];

  return (
    <div className="flex flex-wrap items-center gap-1 p-1 bg-[#180A1F] border border-[#3E1646] rounded-xl w-fit">
      {secenekler.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onFiltreSec(s.id)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            seciliFiltre === s.id ? 'bg-[#6D237A] text-white' : 'text-[#A872B5] hover:text-white'
          }`}
        >
          {s.etiket} ({s.sayi})
        </button>
      ))}
    </div>
  );
};
