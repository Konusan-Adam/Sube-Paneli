import React from 'react';
import { KullaniciSaglayici } from './OrtakHavuz/KullaniciHafizasi';
import { SubeGirisKapisi } from './GirisKapisi/SubeGirisKapisi';
import { useSistemDurumu } from './MalzemeCekmeceleri/Sistem/useSistemDurumu';
import { BakimEkrani } from './VitrinOdasi/Ortak/BakimEkrani';
import { SistemHataSiniri } from './VitrinOdasi/Ortak/SistemHataSiniri';

const SistemKoruyucu: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { durum, kritikHata, kontrolEdiliyor, durumuYenidenKontrolEt } = useSistemDurumu();

  if (durum.bakimModuAktif) {
    return (
      <BakimEkrani
        baslik={durum.baslik}
        mesaj={durum.mesaj}
        tahminiSure={durum.tahminiSure}
        kontrolEdiliyor={kontrolEdiliyor}
        onYenile={() => void durumuYenidenKontrolEt()}
      />
    );
  }

  if (kritikHata) {
    return (
      <BakimEkrani
        baslik="Kısa Bir Bakım Arasındayız"
        mesaj="Beklenmeyen bir sistem hatası oluştu. Ekibimiz otomatik olarak bilgilendirildi; lütfen kısa bir süre sonra tekrar deneyin."
        tahminiSure="Birkaç dakika"
        hataKodu={kritikHata.hataKodu}
        kontrolEdiliyor={kontrolEdiliyor}
        onYenile={() => void durumuYenidenKontrolEt()}
      />
    );
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <SistemHataSiniri>
      <SistemKoruyucu>
        <KullaniciSaglayici>
          <SubeGirisKapisi />
        </KullaniciSaglayici>
      </SistemKoruyucu>
    </SistemHataSiniri>
  );
}
