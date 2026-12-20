import React, { useEffect, useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { useSubeSiparisKontrol } from '@/src/MalzemeCekmeceleri/Sube/useSubeSiparisKontrol';
import { siparisKuryeKonumunuBul, useKuryeCanliKonumlari } from '@/src/MalzemeCekmeceleri/Sube/useKuryeCanliKonumlari';
import { bosSiparisMesaji, kuryeYoldaMiKontrol } from '@/src/MalzemeCekmeceleri/Sube/subeSiparisYardimcisi';
import { SubeSiparisDurumSekmeleri } from './SubeSiparisDurumSekmeleri';
import { SubeSiparisKarti } from './SubeSiparisKarti';
import { SubeAramaKutusu, SubeSayfalamaCubugu } from './SubeAramaVeSayfalama';

const SAYFA_BOYUTU = 15;
interface Props { subeId: string; siparisler?: SubeSiparisi[]; }

export const SubeSiparisYonetimi: React.FC<Props> = ({ subeId, siparisler: disSiparisler }) => {
  const [seciliDurum, setSeciliDurum] = useState('tumu');
  const [arama, setArama] = useState('');
  const [sayfa, setSayfa] = useState(1);
  const { siparisler, yetkiHatasi, islemHatasi, iptalOnayId, setIptalOnayId, islemdeId, durumGuncelle, siparisiIptalEt } =
    useSubeSiparisKontrol(subeId, disSiparisler);
  const aktifTeslimatVarMi = siparisler.some((s) => s.teslimat_tipi === 'teslimat' && s.durum !== 'iptal' && s.durum !== 'teslim_edildi');
  const kuryeKonumlari = useKuryeCanliKonumlari(aktifTeslimatVarMi);

  const q = arama.trim().toLowerCase();
  const filtrelenmis = siparisler.filter((s) => {
    const durumOk = seciliDurum === 'tumu' || (seciliDurum === 'kuryede' ? kuryeYoldaMiKontrol(s.durum) : s.durum === seciliDurum);
    if (!durumOk) return false;
    if (!q) return true;
    return [s.siparis_kodu, s.musteri_adi, s.musteri_telefon, ...(s.urunler || []).map((u) => u.ad)].some((a) => (a || '').toLowerCase().includes(q));
  });

  const toplamSayfa = Math.max(1, Math.ceil(filtrelenmis.length / SAYFA_BOYUTU));
  const gecerliSayfa = Math.min(sayfa, toplamSayfa);
  useEffect(() => { setSayfa(1); }, [seciliDurum, arama, subeId]);
  const gosterilenler = filtrelenmis.slice((gecerliSayfa - 1) * SAYFA_BOYUTU, gecerliSayfa * SAYFA_BOYUTU);
  const hazirlaniyorSayisi = siparisler.filter((s) => s.durum === 'hazirlaniyor').length;

  return (
    <div id="sube-siparis-listesi" tabIndex={-1} className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4 outline-none">
      {yetkiHatasi && <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs">{yetkiHatasi}</div>}
      {islemHatasi && <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-medium">{islemHatasi}</div>}
      {hazirlaniyorSayisi > 0 && (
        <div className="p-3 bg-amber-500/15 border border-amber-500/40 rounded-xl flex items-center justify-between text-amber-200 text-xs">
          <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" /><span className="font-bold tabular-nums">Dikkat: {hazirlaniyorSayisi} şube siparişi paketlenmeyi bekliyor!</span></div>
          <span className="text-[10px] text-amber-300 font-semibold hidden sm:inline">Tezgahı Kontrol Edin</span>
        </div>
      )}
      <SubeSiparisDurumSekmeleri siparisler={siparisler} seciliDurum={seciliDurum} onDurumSec={setSeciliDurum} />
      <SubeAramaKutusu deger={arama} yerTutucu="Sipariş kodu, müşteri veya ürün ara..." onDegistir={setArama} />
      {gosterilenler.length === 0 ? (
        <div className="py-12 px-4 text-center text-stone-400 bg-[#180A1F] rounded-xl border border-[#3E1646]">
          <ShoppingBag className="w-8 h-8 sm:w-10 sm:h-10 mx-auto text-[#DDAF53]/60 mb-2" />
          <p className="text-xs sm:text-sm font-medium">{bosSiparisMesaji(seciliDurum)}</p>
        </div>
      ) : (
        <div className="space-y-3">{gosterilenler.map((s) => <SubeSiparisKarti key={s.id} siparis={s} kuryeKonumu={siparisKuryeKonumunuBul(kuryeKonumlari, s)} islemde={islemdeId === s.id} iptalOnayAcik={iptalOnayId === s.id} onIptalOnayDegistir={setIptalOnayId} onDurumGuncelle={durumGuncelle} onIptalEt={siparisiIptalEt} />)}</div>
      )}
      <SubeSayfalamaCubugu sayfa={gecerliSayfa} toplamSayfa={toplamSayfa} toplamKayit={filtrelenmis.length} etiket="sipariş" onSayfaDegistir={setSayfa} />
    </div>
  );
};
