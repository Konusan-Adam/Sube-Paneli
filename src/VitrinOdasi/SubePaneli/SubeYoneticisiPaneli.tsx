import React from 'react';
import { Store } from 'lucide-react';
import { useSubePaneliDurumu } from '@/src/MalzemeCekmeceleri/Sube/useSubePaneliDurumu';
import { SubeBilgiKarti } from './SubeBilgiKarti';
import { SubeStokYonetimi } from './SubeStokYonetimi';
import { SubeSiparisYonetimi } from './SubeSiparisYonetimi';
import { SubeTedarikVeKazanc } from './SubeTedarikVeKazanc';
import { SubeGirisEkrani } from './SubeGirisEkrani';
import { ApkGuncellemeUyarisi } from '@/src/VitrinOdasi/Ortak/ApkGuncellemeUyarisi';
import { SubeMobilUstCubuk } from './SubeMobilUstCubuk';
import { SubeMasaustuUstCubuk } from './SubeMasaustuUstCubuk';
import { SubeSirenUyariBandi } from './SubeSirenUyariBandi';
import { SubeMasaustuSekmeCubugu } from './SubeMasaustuSekmeCubugu';
import { SubeMobilSubemSekmesi } from './SubeMobilSubemSekmesi';
import { SubeMobilAltMenu } from './SubeMobilAltMenu';
import { SubeMutfaklarSekmesi } from './SubeMutfaklarSekmesi';
import { SubeDegerlendirmelerSekmesi } from './SubeDegerlendirmelerSekmesi';
import { SubePaneliDurumUyari } from './SubePaneliDurumUyari';
import { SistemBildirimZili } from './SistemBildirimZili';

export const SubeYoneticisiPaneli: React.FC = () => {
  const p = useSubePaneliDurumu();
  if (!p.rolYetkiliMi) return <SubeGirisEkrani />;
  const masaustuSekmesi = p.aktifSekme === 'subem' ? 'siparisler' : p.aktifSekme;
  const bildirimZili = (
    <SistemBildirimZili
      bildirimler={p.sistemBildirimleri.bildirimler}
      okunmamisSayisi={p.sistemBildirimleri.okunmamisSayisi}
      yukleniyor={p.sistemBildirimleri.yukleniyor}
      hata={p.sistemBildirimleri.hata}
      onOkunduIsaretle={p.sistemBildirimleri.okunduIsaretle}
      onTumunuOkundu={p.sistemBildirimleri.tumunuOkunduIsaretle}
      onYenile={p.sistemBildirimleri.yenile}
      onSiparisOdakla={p.siparisListesineOdaklan}
    />
  );

  return (
    <div className="min-h-screen bg-[#180A1F] text-white flex flex-col">
      <SubeMobilUstCubuk subeler={p.subeler} aktifSubeId={p.aktifSubeId} gosterilenSubeAdi={p.gosterilenSubeAdi} mobilAltBaslik={p.mobilAltBaslik} mobilLogoSrc={p.mobilLogoSrc} subeAcikMi={p.subeAcikMi} durumGuncelleniyor={p.durumGuncelleniyor} bildirimZili={bildirimZili} onLogoHatasi={() => p.setLogoHatali(true)} onSubeSec={p.subeSec} onAcikKapaliToggle={p.acikKapaliToggle} />
      <SubeMasaustuUstCubuk subeler={p.subeler} aktifSubeId={p.aktifSubeId} gosterilenSubeAdi={p.gosterilenSubeAdi} yoneticiAdi={p.aktifKullanici?.ad_soyad} mobilLogoSrc={p.mobilLogoSrc} bildirimZili={bildirimZili} onLogoHatasi={() => p.setLogoHatali(true)} onSubeSec={p.subeSec} onCikisYap={p.cikisYap} />
      <main className="flex-1 p-3.5 sm:p-5 lg:p-6 pb-24 lg:pb-6 max-w-7xl mx-auto w-full space-y-4 lg:space-y-6">
        <SubePaneliDurumUyari subeYukleniyor={p.subeYukleniyor} aktifSubeId={p.aktifSubeId} subeAcikMi={p.subeAcikMi} okumaHatasi={p.okumaHatasi} />
        <ApkGuncellemeUyarisi />
        {p.sirenCaliyor && <SubeSirenUyariBandi />}
        <div className="hidden lg:block">
          {p.aktifSube ? (
            <SubeBilgiKarti sube={p.aktifSube} onCanliYayinToggle={p.canliYayinToggle} onDurumDegistir={p.durumDegistir} onSaatleriKaydet={p.saatleriKaydet} onKapakGuncelle={p.kapakGuncelle} />
          ) : (
            <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-4 text-xs text-stone-300 flex items-center gap-2.5"><Store className="w-4 h-4 text-[#DDAF53] shrink-0" /><span>Atanmış Şube: <strong className="text-white">{p.gosterilenSubeAdi}</strong></span></div>
          )}
        </div>
        <SubeMasaustuSekmeCubugu masaustuSekmesi={masaustuSekmesi} toplamSiparis={p.siparisler.length} onSekmeSec={p.setAktifSekme} />
        {p.aktifSekme === 'subem' && <SubeMobilSubemSekmesi aktifSube={p.aktifSube} aktifKullanici={p.aktifKullanici} gosterilenSubeAdi={p.gosterilenSubeAdi} subeAcikMi={p.subeAcikMi} onCanliYayinToggle={p.canliYayinToggle} onDurumDegistir={p.durumDegistir} onSaatleriKaydet={p.saatleriKaydet} onKapakGuncelle={p.kapakGuncelle} onCikisYap={p.cikisYap} />}
        <div className={p.aktifSekme === 'subem' ? 'hidden lg:block' : 'block'}>
          {(p.aktifSekme === 'tedarik_kazanc' || (p.aktifSekme === 'subem' && masaustuSekmesi === 'tedarik_kazanc')) && <SubeTedarikVeKazanc subeId={p.aktifSubeId} subeAdi={p.gosterilenSubeAdi} urunler={p.urunler} siparisler={p.siparisler} onYenile={p.verileriYenile} />}
          {p.aktifSekme === 'stoklar' && <SubeStokYonetimi subeId={p.aktifSubeId} subeAdi={p.gosterilenSubeAdi} urunler={p.urunler} onStokGuncellendi={p.verileriYenile} />}
          {p.aktifSekme === 'mutfaklar' && <SubeMutfaklarSekmesi />}
          {p.aktifSekme === 'degerlendirmeler' && <SubeDegerlendirmelerSekmesi subeId={p.aktifSubeId} sube={p.aktifSube} />}
          {(p.aktifSekme === 'siparisler' || p.aktifSekme === 'subem') && <SubeSiparisYonetimi subeId={p.aktifSubeId} siparisler={p.siparisler} />}
        </div>
      </main>
      <SubeMobilAltMenu aktifSekme={p.aktifSekme} altMenuGorunur={p.altMenuGorunur} aktifSiparisSayisi={p.aktifSiparisSayisi} onSekmeSec={p.setAktifSekme} />
    </div>
  );
};
