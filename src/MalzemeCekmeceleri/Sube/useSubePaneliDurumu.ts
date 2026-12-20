import { useEffect, useMemo, useState } from 'react';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { yetkiliSubeKullanicisiMi } from '@/src/MalzemeCekmeceleri/Kullanici/kullaniciGirisServisi';
import { SubeAyarGuncellemesi } from '@/src/MalzemeCekmeceleri/Sube/subeSaatYardimcisi';
import { useAltMenuGorunurluk } from '@/src/MalzemeCekmeceleri/Sube/useAltMenuGorunurluk';
import { canliVeArsivSiparisleriBirlestir, useSubeArsivSiparisleri } from '@/src/MalzemeCekmeceleri/Sube/useSubeArsivSiparisleri';
import { useSubeSiparisSiren } from '@/src/MalzemeCekmeceleri/Sube/useSubeSiparisSiren';
import { useSistemBildirimleri } from '@/src/MalzemeCekmeceleri/Sube/useSistemBildirimleri';
import { useSubeUrunleri } from '@/src/MalzemeCekmeceleri/Sube/useSubeUrunleri';
import { koleksiyonDegisimiBildir } from '@/src/veritabani/veriOlayDagiticisi';
import { PanelSekmesi } from '@/src/VitrinOdasi/SubePaneli/SubeMasaustuSekmeCubugu';

export function useSubePaneliDurumu() {
  const { aktifKullanici, cikisYap, subeler, subeYukleniyor, aktifSube, aktifSubeId, subeSec, subeGuncelle } = kullaniciHafizasiKullan();
  const rolYetkiliMi = yetkiliSubeKullanicisiMi(aktifKullanici);
  const subeHazir = rolYetkiliMi && Boolean(aktifSubeId);
  const { urunler } = useSubeUrunleri(aktifSubeId, subeHazir);
  const [aktifSekme, setAktifSekme] = useState<PanelSekmesi>('siparisler');
  const [durumGuncelleniyor, setDurumGuncelleniyor] = useState(false);
  const [logoHatali, setLogoHatali] = useState(false);
  const { siparisler: canliSiparisler, sirenCaliyor, aktifSiparisSayisi, siparisOkumaHatasi } = useSubeSiparisSiren(subeHazir, aktifSubeId);
  const { arsiv, arsivHatasi } = useSubeArsivSiparisleri(subeHazir ? aktifSubeId : '');
  const sistemBildirimleri = useSistemBildirimleri(subeHazir, aktifSube, aktifSubeId);
  const siparisler = useMemo(() => canliVeArsivSiparisleriBirlestir(canliSiparisler, arsiv), [canliSiparisler, arsiv]);
  const altMenuGorunur = useAltMenuGorunurluk(aktifSekme, sirenCaliyor);

  useEffect(() => { setLogoHatali(false); }, [aktifSube?.gorsel]);

  const gosterilenSubeAdi = aktifSube?.ad || (subeYukleniyor ? 'Şube yükleniyor...' : 'Tanımlı şube bulunamadı');
  const subeAcikMi = aktifSube?.acik_mi !== false;
  const mobilLogoSrc = !logoHatali ? aktifSube?.gorsel || '/marka_logosu.jpg' : '';
  const mobilAltBaslik = aktifSube?.ilce ? `${aktifSube.ilce}, Afyonkarahisar` : aktifSubeId ? `Şube Müdürü: ${aktifKullanici?.ad_soyad}` : 'Aktif şube bekleniyor';

  const durumDegistir = (yeni: boolean) => (aktifSubeId ? subeGuncelle(aktifSubeId, { acik_mi: yeni }) : Promise.resolve(false));
  const saatleriKaydet = (ayarlar: SubeAyarGuncellemesi) => (aktifSubeId ? subeGuncelle(aktifSubeId, ayarlar) : Promise.resolve(false));
  const canliYayinToggle = () => { if (aktifSubeId) void subeGuncelle(aktifSubeId, { canli_yayin_aktif_mi: !aktifSube?.canli_yayin_aktif_mi }); };
  const kapakGuncelle = async (yeniUrl: string) => { if (aktifSubeId) await subeGuncelle(aktifSubeId, { gorsel: yeniUrl }); };
  const verileriYenile = () => { koleksiyonDegisimiBildir('sube_stoklari'); koleksiyonDegisimiBildir('tedarikci_hakedisleri'); };
  const siparisListesineOdaklan = () => {
    setAktifSekme('siparisler');
    if (typeof window !== 'undefined') {
      window.setTimeout(() => {
        const hedef = document.getElementById('sube-siparis-listesi');
        hedef?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        hedef?.focus({ preventScroll: true });
      }, 80);
    }
  };
  const acikKapaliToggle = async () => {
    if (!aktifSubeId || durumGuncelleniyor) return;
    setDurumGuncelleniyor(true);
    try { await durumDegistir(!subeAcikMi); } finally { setDurumGuncelleniyor(false); }
  };

  return {
    aktifKullanici, cikisYap, subeler, subeYukleniyor, aktifSube, aktifSubeId, subeSec,
    rolYetkiliMi, urunler, aktifSekme, setAktifSekme, durumGuncelleniyor, setLogoHatali,
    siparisler, sirenCaliyor, aktifSiparisSayisi, okumaHatasi: siparisOkumaHatasi || arsivHatasi,
    sistemBildirimleri, siparisListesineOdaklan,
    altMenuGorunur, gosterilenSubeAdi, subeAcikMi, mobilLogoSrc, mobilAltBaslik,
    durumDegistir, saatleriKaydet, canliYayinToggle, kapakGuncelle, acikKapaliToggle, verileriYenile,
  };
}
