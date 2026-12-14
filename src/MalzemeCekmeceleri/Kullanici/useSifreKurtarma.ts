import React, { useState } from 'react';
import { telefonGecerliMi } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';
import { kullaniciGuvenlikSorusuGetir, sifreSifirlaGuvenlikSorusuIle } from './sifreKurtarmaServisi';

export function useSifreKurtarma(varsayilanTelefon: string, onKapat: () => void) {
  const [telefon, setTelefon] = useState(varsayilanTelefon);
  const [soru, setSoru] = useState('');
  const [cevap, setCevap] = useState('');
  const [yeniSifre, setYeniSifre] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState('');
  const [basarili, setBasarili] = useState(false);

  const soruyuGetir = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata('');
    if (!telefonGecerliMi(telefon).gecerli) { setHata('Geçerli bir telefon numarası girin.'); return; }
    setYukleniyor(true);
    try {
      const kayit = await kullaniciGuvenlikSorusuGetir(telefon);
      if (!kayit) { setHata('Bu numaraya tanımlı güvenlik sorusu bulunamadı. Süper Admin ile görüşün.'); return; }
      setSoru(kayit.soru);
    } finally { setYukleniyor(false); }
  };

  const sifreyiYenile = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata('');
    setYukleniyor(true);
    try {
      const sonuc = await sifreSifirlaGuvenlikSorusuIle(telefon, cevap, yeniSifre);
      if (!sonuc.basarili) { setHata(sonuc.hata || 'Şifre güncellenemedi.'); return; }
      setBasarili(true);
      setTimeout(() => { setBasarili(false); setSoru(''); setCevap(''); setYeniSifre(''); onKapat(); }, 1600);
    } finally { setYukleniyor(false); }
  };

  return { telefon, setTelefon, soru, cevap, setCevap, yeniSifre, setYeniSifre, yukleniyor, hata, basarili, soruyuGetir, sifreyiYenile };
}
