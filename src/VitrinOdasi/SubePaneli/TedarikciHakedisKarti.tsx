import React from 'react';
import { TedarikciHakedis } from '@/src/veritabani/SubeTipleri';

export const TedarikciHakedisKarti: React.FC<{ hakedis: TedarikciHakedis }> = ({ hakedis: h }) => (
  <div className="bg-[#180A1F] border border-[#3E1646] rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
    <div className="space-y-0.5">
      <div className="flex items-center gap-2">
        <span className="font-bold text-white text-sm">{h.tedarikci_adi}</span>
        <span
          className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
            h.durum === 'odendi'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : h.durum === 'onaylandi'
              ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
              : h.durum === 'reddedildi' || h.durum === 'iptal'
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
          }`}
        >
          {h.durum === 'odendi'
            ? '✅ Ödendi'
            : h.durum === 'onaylandi'
            ? '👍 Patron Onayladı'
            : h.durum === 'reddedildi'
            ? '✖ Reddedildi'
            : h.durum === 'iptal'
            ? '✖ İptal Edildi'
            : '⏳ Patron Onayı Bekliyor'}
        </span>
      </div>
      <p className="text-stone-300">
        Ürün: <strong className="text-[#DDAF53]">{h.urun_adi}</strong> • Teslim: {h.teslim_adedi} Adet (Birim Alış: {h.birim_alis_fiyati} ₺)
      </p>
    </div>
    <div className="text-right sm:text-right w-full sm:w-auto border-t sm:border-t-0 border-[#2A102E] pt-2 sm:pt-0">
      <div className="text-[10px] text-stone-400">Tedarikçi Alacağı</div>
      <div className="text-base font-bold text-purple-300">{h.toplam_hakedis} ₺</div>
    </div>
  </div>
);
