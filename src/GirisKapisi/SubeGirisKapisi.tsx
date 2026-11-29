import React from 'react';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { yetkiliSubeKullanicisiMi } from '@/src/MalzemeCekmeceleri/Kullanici/kullaniciGirisServisi';
import { SubeGirisEkrani } from '@/src/VitrinOdasi/SubePaneli/SubeGirisEkrani';
import { SubeYoneticisiPaneli } from '@/src/VitrinOdasi/SubePaneli/SubeYoneticisiPaneli';

export const SubeGirisKapisi: React.FC = () => {
  const { aktifKullanici } = kullaniciHafizasiKullan();
  const yetkiliMi = yetkiliSubeKullanicisiMi(aktifKullanici);

  if (!yetkiliMi) {
    return <SubeGirisEkrani />;
  }

  return <SubeYoneticisiPaneli />;
};
