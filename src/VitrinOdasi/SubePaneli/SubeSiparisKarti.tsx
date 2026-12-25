import React from 'react';
import { CreditCard, MapPin, Phone, Printer, User } from 'lucide-react';
import { KuryeCanliKonumVerisi } from '@/src/veritabani/VeriTipleri';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { siparisDurumRozeti } from '@/src/MalzemeCekmeceleri/Sube/subeSiparisYardimcisi';
import { siparisFisiYazdir, siparisOdemeOzetiMetni } from '@/src/MalzemeCekmeceleri/Sube/subeSiparisFisiYardimcisi';
import { SubeSiparisKuryeBilgisi } from './SubeSiparisKuryeBilgisi';
import { SubeSiparisIslemButonlari } from './SubeSiparisIslemButonlari';

interface Props {
  siparis: SubeSiparisi; kuryeKonumu?: KuryeCanliKonumVerisi | null;
  islemde: boolean; iptalOnayAcik: boolean;
  onIptalOnayDegistir: (id: string | null) => void;
  onDurumGuncelle: (id: string, durum: SubeSiparisi['durum']) => void;
  onIptalEt: (id: string) => void;
}

export const SubeSiparisKarti: React.FC<Props> = ({
  siparis, kuryeKonumu, islemde, iptalOnayAcik, onIptalOnayDegistir, onDurumGuncelle, onIptalEt,
}) => {
  const durumBilgisi = siparisDurumRozeti(siparis.durum);
  return (
    <div className="bg-[#180A1F] border border-[#3E1646] rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div className="space-y-1.5 min-w-0 w-full">
        <div className="flex flex-wrap items-center gap-2">
          <span className="bg-[#3E1646] text-[#DDAF53] font-bold text-xs px-2.5 py-0.5 rounded-md border border-[#521E5C] tabular-nums">#{siparis.siparis_kodu}</span>
          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold ${durumBilgisi.sinif}`}>{durumBilgisi.etiket}</span>
          <span className="text-xs text-stone-400 tabular-nums">PIN: <strong className="text-white">{siparis.pin_kodu}</strong></span>
          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${siparis.teslimat_tipi === 'teslimat' ? 'bg-sky-500/20 text-sky-300 border-sky-500/40' : 'bg-amber-500/15 text-amber-300 border-amber-500/40'}`}>
            {siparis.teslimat_tipi === 'teslimat' ? '🛵 Kurye Teslimatı (Paketle -> Kurye Bekliyor)' : '🏬 Gel-Al (Müşteri Şubeden Alacak)'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-300 pt-0.5">
          <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-[#DDAF53]" /> {siparis.musteri_adi}</span>
          <span className="flex items-center gap-1 tabular-nums"><Phone className="w-3.5 h-3.5 text-emerald-400" /> {siparis.musteri_telefon}</span>
          <span className="flex items-center gap-1 text-stone-400"><CreditCard className="w-3.5 h-3.5 text-[#A872B5]" /> {siparisOdemeOzetiMetni(siparis)}</span>
        </div>
        {(siparis.teslimat_adresi_metni || siparis.adres_notu) && (
          <p className="text-[11px] text-stone-300 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#DDAF53] shrink-0 mt-0.5" />
            <span>{[siparis.teslimat_adresi_metni, siparis.adres_notu ? `Not: ${siparis.adres_notu}` : ''].filter(Boolean).join(' · ')}</span>
          </p>
        )}
        <SubeSiparisKuryeBilgisi siparis={siparis} kuryeKonumu={kuryeKonumu} />
        {siparis.urunler && siparis.urunler.length > 0 && (
          <div className="text-xs text-stone-300 pt-1 flex flex-wrap gap-1">
            {siparis.urunler.map((u, i) => <span key={i} className="bg-[#2A102E] px-2 py-0.5 rounded border border-[#521E5C] tabular-nums">{u.adet}x {u.ad}</span>)}
          </div>
        )}
      </div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-[#3E1646] pt-3 md:pt-0 shrink-0">
        <div className="flex items-center justify-between w-full sm:w-auto gap-3">
          <span className="text-xs text-stone-400 sm:hidden">Toplam:</span>
          <div className="flex items-center gap-2">
            <div className="text-base font-bold text-[#DDAF53] tabular-nums">{siparis.toplam_tutar} ₺</div>
            <button type="button" onClick={() => siparisFisiYazdir(siparis)} className="min-h-[36px] px-2.5 py-1 rounded-lg bg-[#220E29] hover:bg-[#3E1646] border border-[#521E5C] text-xs font-semibold text-stone-200 inline-flex items-center gap-1 cursor-pointer" title="Sipariş fişini yazdır">
              <Printer className="w-3.5 h-3.5 text-[#DDAF53]" /><span>Fiş</span>
            </button>
          </div>
        </div>
        <SubeSiparisIslemButonlari siparis={siparis} islemde={islemde} iptalOnayAcik={iptalOnayAcik} onIptalOnayDegistir={onIptalOnayDegistir} onDurumGuncelle={onDurumGuncelle} onIptalEt={onIptalEt} />
      </div>
    </div>
  );
};
