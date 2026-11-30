import React from 'react';

interface Props {
  teslimAdedi: number;
  birimAlisFiyati: number;
  satisFiyati: number;
  onTeslimAdediDegistir: (v: number) => void;
  onBirimAlisDegistir: (v: number) => void;
  onSatisFiyatiDegistir: (v: number) => void;
}

export const TedarikFiyatVeOzetAlani: React.FC<Props> = ({
  teslimAdedi,
  birimAlisFiyati,
  satisFiyati,
  onTeslimAdediDegistir,
  onBirimAlisDegistir,
  onSatisFiyatiDegistir,
}) => (
  <>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div>
        <label className="block text-[#CFA353] font-semibold mb-1">Teslim Adedi</label>
        <input type="number" min={1} value={teslimAdedi} onChange={(e) => onTeslimAdediDegistir(Math.max(1, Number(e.target.value) || 1))} className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#DDAF53]" required />
      </div>
      <div>
        <label className="block text-[#CFA353] font-semibold mb-1">Birim Alış (Maliyet ₺)</label>
        <input type="number" min={0} step="0.5" value={birimAlisFiyati} onChange={(e) => onBirimAlisDegistir(Math.max(0, Number(e.target.value) || 0))} className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#DDAF53]" required />
      </div>
      <div>
        <label className="block text-[#CFA353] font-semibold mb-1">Şube Satış Fiyatı (₺)</label>
        <input type="number" min={0} step="0.5" value={satisFiyati} onChange={(e) => onSatisFiyatiDegistir(Math.max(0, Number(e.target.value) || 0))} className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#DDAF53]" required />
      </div>
    </div>
    <div className="p-3 rounded-xl bg-[#2A102E] border border-[#521E5C] text-stone-300 space-y-1">
      <div className="flex justify-between">
        <span>Toplam Tedarikçi Hak Edişi:</span>
        <strong className="text-[#DDAF53] font-bold tabular-nums">{(teslimAdedi * birimAlisFiyati).toFixed(2)} ₺</strong>
      </div>
      <div className="text-[10px] text-stone-400">
        * Yalnızca bu şubenin stoğu artırılır ve mutfağa ait hak ediş patron onay havuzuna yazılır; mutfağın kendi stokları etkilenmez.
      </div>
    </div>
  </>
);
