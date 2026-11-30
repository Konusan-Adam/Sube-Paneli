import React from 'react';
import { ArrowRight, CheckCircle2, Clock, RotateCcw, Truck, XCircle } from 'lucide-react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { kuryeYoldaMiKontrol } from '@/src/MalzemeCekmeceleri/Sube/subeSiparisYardimcisi';

interface Props {
  siparis: SubeSiparisi; islemde: boolean; iptalOnayAcik: boolean;
  onIptalOnayDegistir: (id: string | null) => void;
  onDurumGuncelle: (id: string, durum: SubeSiparisi['durum']) => void;
  onIptalEt: (id: string) => void;
}

export const SubeSiparisIslemButonlari: React.FC<Props> = ({
  siparis, islemde, iptalOnayAcik, onIptalOnayDegistir, onDurumGuncelle, onIptalEt,
}) => {
  const kuryeYoldaMi = kuryeYoldaMiKontrol(siparis.durum);
  return (
    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
      {siparis.durum === 'hazirlaniyor' && (iptalOnayAcik ? (
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button type="button" disabled={islemde} onClick={() => onIptalEt(siparis.id)} className="flex-1 sm:flex-initial min-h-[44px] px-3 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50">
            <RotateCcw className="w-3.5 h-3.5" /><span>Onayla (Stok İade)</span>
          </button>
          <button type="button" disabled={islemde} onClick={() => onIptalOnayDegistir(null)} className="min-h-[44px] px-3 py-2 bg-[#2A102E] hover:bg-[#3E1646] text-stone-300 rounded-xl text-xs font-semibold border border-[#521E5C] cursor-pointer">Vazgeç</button>
        </div>
      ) : (
        <>
          <button type="button" disabled={islemde} onClick={() => onIptalOnayDegistir(siparis.id)} className="min-h-[44px] px-3 py-2.5 bg-rose-950/60 hover:bg-rose-900/80 text-rose-200 rounded-xl text-xs font-bold border border-rose-500/40 transition-colors cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50" title="Siparişi iptal et ve stokları tezgaha iade et">
            <XCircle className="w-3.5 h-3.5" /><span>İptal</span>
          </button>
          <button type="button" disabled={islemde} onClick={() => onDurumGuncelle(siparis.id, 'teslime_hazir')} className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50">
            <span>Paketlendi • Teslime Hazır</span><ArrowRight className="w-3.5 h-3.5" />
          </button>
        </>
      ))}
      {siparis.durum === 'teslime_hazir' && (siparis.teslimat_tipi === 'teslimat' ? (
        <div className="w-full sm:w-auto min-h-[44px] px-3.5 py-2.5 bg-sky-950/60 border border-sky-500/40 text-sky-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-sky-300 shrink-0" />
          <span>{siparis.kurye_adi ? `🛵 Kurye Geliyor (${siparis.kurye_adi})` : '🛵 Kurye Teslim Alması Bekleniyor'}</span>
        </div>
      ) : (
        <button type="button" disabled={islemde} onClick={() => onDurumGuncelle(siparis.id, 'teslim_edildi')} className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-md disabled:opacity-50">
          <CheckCircle2 className="w-3.5 h-3.5" /><span>Müşteriye Teslim Et</span>
        </button>
      ))}
      {kuryeYoldaMi && (
        <div className="w-full sm:w-auto min-h-[44px] px-3.5 py-2.5 bg-sky-950/70 border border-sky-400/50 text-sky-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
          <Truck className="w-3.5 h-3.5 text-sky-300 shrink-0" /><span>{siparis.kurye_adi ? `🛵 Kuryede (${siparis.kurye_adi})` : '🛵 Kurye Teslimatta'}</span>
        </div>
      )}
      {siparis.durum === 'teslim_edildi' && <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1 py-1"><CheckCircle2 className="w-4 h-4" /> Teslim Edildi</span>}
      {siparis.durum === 'iptal' && <span className="text-xs text-rose-300 font-semibold flex items-center gap-1 py-1"><XCircle className="w-4 h-4" />{siparis.stok_iade_edildi_mi ? 'İptal • Stok İade Edildi' : 'İptal Edildi'}</span>}
    </div>
  );
};
