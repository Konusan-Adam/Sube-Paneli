import React from 'react';
import { Truck } from 'lucide-react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { kuryeYoldaMiKontrol } from '@/src/MalzemeCekmeceleri/Sube/subeSiparisYardimcisi';

export const SubeSiparisKuryeBilgisi: React.FC<{ siparis: SubeSiparisi }> = ({ siparis }) => {
  const kuryeYoldaMi = kuryeYoldaMiKontrol(siparis.durum);
  const kuryeBilgiGoster =
    siparis.teslimat_tipi === 'teslimat' &&
    siparis.durum !== 'iptal' &&
    (siparis.kurye_adi || siparis.durum === 'teslime_hazir' || kuryeYoldaMi);

  return (
    <>
      {siparis.teslimat_tipi === 'teslimat' && siparis.teslimat_adresi_metni && (
        <p className="text-[11px] text-sky-200/90 bg-sky-950/30 border border-sky-800/40 rounded-lg px-2.5 py-1 mt-1">
          📍 {siparis.teslimat_adresi_metni}
        </p>
      )}
      {kuryeBilgiGoster && (
        <div className="text-[11px] text-sky-200 bg-[#1B1230] border border-sky-500/35 rounded-lg px-2.5 py-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="flex items-center gap-1.5 font-semibold text-sky-300">
            <Truck className="w-3.5 h-3.5 shrink-0" />
            {siparis.kurye_adi ? `Kurye: ${siparis.kurye_adi}` : 'Kurye Durumu: Atama bekleniyor'}
          </span>
          {siparis.kurye_telefon && <span className="text-stone-300 tabular-nums">{siparis.kurye_telefon}</span>}
          <span className="text-stone-400">
            • {kuryeYoldaMi ? 'Paketi teslim aldı, müşteriye gidiyor' : siparis.durum === 'teslim_edildi' ? 'Müşteriye teslim etti' : siparis.kurye_adi ? 'Şubeden almaya geliyor' : 'Kurye havuzunda bekliyor'}
          </span>
        </div>
      )}
    </>
  );
};
