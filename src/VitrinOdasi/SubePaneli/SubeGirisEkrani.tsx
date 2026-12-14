import React, { useState, useEffect, useRef } from 'react';
import { ShieldCheck } from 'lucide-react';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { girisKilitDurumunuAl } from '@/src/MalzemeCekmeceleri/Dogrulama/girisGuvenligi';
import { SubeGirisBaslik } from './SubeGirisBaslik';
import { SubeGirisUyariKutusu } from './SubeGirisUyariKutusu';
import { SubeGirisFormAlanlari } from './SubeGirisFormAlanlari';
import { SubeSifreKurtarmaModali } from './SubeSifreKurtarmaModali';

export const SubeGirisEkrani: React.FC = () => {
  const { girisYap, yukleniyor, yetkisizYonlendirmeMesaji, yetkisizYonlendirmeMesajiniTemizle } = kullaniciHafizasiKullan();
  const [telefon, setTelefon] = useState('');
  const [sifre, setSifre] = useState('');
  const [tuzakDegeri, setTuzakDegeri] = useState('');
  const [hata, setHata] = useState('');
  const [kurtarmaAcik, setKurtarmaAcik] = useState(false);
  const [kilitSaniyesi, setKilitSaniyesi] = useState<number>(() => {
    const durum = girisKilitDurumunuAl();
    return durum.kilitliMi ? durum.kalanSaniye : 0;
  });
  const formAcilisZamaniRef = useRef<number>(Date.now());

  useEffect(() => { formAcilisZamaniRef.current = Date.now(); }, []);
  useEffect(() => {
    if (kilitSaniyesi <= 0) return;
    const z = window.setInterval(() => { const g = girisKilitDurumunuAl(); setKilitSaniyesi(g.kilitliMi ? g.kalanSaniye : 0); }, 1000);
    return () => window.clearInterval(z);
  }, [kilitSaniyesi]);

  const gonder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kilitSaniyesi > 0) return;
    setHata(''); yetkisizYonlendirmeMesajiniTemizle();
    const sonuc = await girisYap(telefon, sifre, { tuzakDegeri, formAcilisZamani: formAcilisZamaniRef.current });
    if (!sonuc.basarili) {
      setHata(sonuc.hata || 'Giriş yapılamadı.');
      const g = girisKilitDurumunuAl();
      setKilitSaniyesi(sonuc.kalanKilitSaniyesi || (g.kilitliMi ? g.kalanSaniye : 0));
    }
  };

  return (
    <div className="min-h-screen bg-[#180A1F] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#220E29] border border-[#521E5C] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <SubeGirisBaslik />
        <SubeGirisUyariKutusu kilitSaniyesi={kilitSaniyesi} gosterilenHata={hata || yetkisizYonlendirmeMesaji} />
        <SubeGirisFormAlanlari telefon={telefon} sifre={sifre} tuzakDegeri={tuzakDegeri} yukleniyor={yukleniyor} kilitSaniyesi={kilitSaniyesi} onTelefonDegistir={setTelefon} onSifreDegistir={setSifre} onTuzakDegistir={setTuzakDegeri} onGonder={gonder} onKurtarmaAc={() => setKurtarmaAcik(true)} />
        <div className="p-3 rounded-xl bg-[#180A1F] border border-[#3E1646] flex items-start gap-2.5 text-[11px] text-stone-400">
          <ShieldCheck className="w-4 h-4 text-[#DDAF53] shrink-0 mt-0.5" />
          <span>Dışarıdan serbest kayıt kapalıdır. Şube erişimi için yalnızca Süper Admin tarafından tanımlanan ve onaylanan yönetici hesapları kullanılabilir.</span>
        </div>
      </div>
      <SubeSifreKurtarmaModali acikMi={kurtarmaAcik} varsayilanTelefon={telefon} onKapat={() => setKurtarmaAcik(false)} />
    </div>
  );
};
