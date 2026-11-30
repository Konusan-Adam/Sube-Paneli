import React from 'react';
import { Bell, LogOut, Store } from 'lucide-react';
import { GelAlSubesi, Kullanici } from '@/src/veritabani/VeriTipleri';
import { SubeBilgiKarti, SubeAyarGuncellemesi } from './SubeBilgiKarti';
import { SubeZilButonu } from './SubeZilButonu';

interface Props {
  aktifSube: GelAlSubesi | null; aktifKullanici: Kullanici | null; gosterilenSubeAdi: string; subeAcikMi: boolean;
  onCanliYayinToggle: () => void; onDurumDegistir: (yeni: boolean) => Promise<boolean>;
  onSaatleriKaydet: (ayarlar: SubeAyarGuncellemesi) => Promise<boolean>;
  onKapakGuncelle: (yeniUrl: string) => Promise<void>; onCikisYap: () => void;
}

export const SubeMobilSubemSekmesi: React.FC<Props> = ({
  aktifSube, aktifKullanici, gosterilenSubeAdi, subeAcikMi,
  onCanliYayinToggle, onDurumDegistir, onSaatleriKaydet, onKapakGuncelle, onCikisYap,
}) => (
  <div className="lg:hidden space-y-3.5">
    {aktifSube ? (
      <SubeBilgiKarti sube={aktifSube} onCanliYayinToggle={onCanliYayinToggle} onDurumDegistir={onDurumDegistir} onSaatleriKaydet={onSaatleriKaydet} onKapakGuncelle={onKapakGuncelle} />
    ) : (
      <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-4 text-xs text-stone-300 flex items-center gap-2.5">
        <Store className="w-4 h-4 text-[#DDAF53] shrink-0" />
        <span>Atanmış Şube: <strong className="text-white">{gosterilenSubeAdi}</strong></span>
      </div>
    )}
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-4 space-y-3 shadow-xl">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#DDAF53]" />
          <h3 className="text-sm font-bold text-white">Sipariş Sireni &amp; Bildirim</h3>
        </div>
        <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${subeAcikMi ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' : 'bg-rose-500/15 text-rose-300 border-rose-500/40'}`}>
          {subeAcikMi ? 'Şube Açık' : 'Şu an müşteri siparişine kapalı'}
        </span>
      </div>
      <SubeZilButonu tamGenislik />
    </div>
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-4 space-y-3 shadow-xl">
      <div>
        <p className="text-[11px] text-[#A872B5]">Aktif Şube Müdürü</p>
        <p className="text-sm font-bold text-white mt-0.5">{aktifKullanici?.ad_soyad}</p>
        {aktifKullanici?.telefon && <p className="text-xs text-stone-400 tabular-nums mt-0.5">{aktifKullanici.telefon}</p>}
      </div>
      <button type="button" onClick={onCikisYap} className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-200 text-sm font-bold border border-rose-500/50 transition-colors cursor-pointer flex items-center justify-center gap-2">
        <LogOut className="w-4 h-4" />
        <span>Güvenli Çıkış Yap</span>
      </button>
    </div>
  </div>
);
