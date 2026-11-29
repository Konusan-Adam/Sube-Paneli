import React, { useState, useEffect, useRef } from 'react';
import {
  Store,
  Phone,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  LogIn,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { telefonMaskele } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';
import { girisKilitDurumunuAl } from '@/src/MalzemeCekmeceleri/Dogrulama/girisGuvenligi';

export const SubeGirisEkrani: React.FC = () => {
  const {
    girisYap,
    yukleniyor,
    yetkisizYonlendirmeMesaji,
    yetkisizYonlendirmeMesajiniTemizle,
  } = kullaniciHafizasiKullan();

  const [telefon, setTelefon] = useState<string>('');
  const [sifre, setSifre] = useState<string>('');
  const [sifreGorunur, setSifreGorunur] = useState<boolean>(false);
  const [isletmeKoduTuzagi, setIsletmeKoduTuzagi] = useState<string>('');
  const [logoHatali, setLogoHatali] = useState<boolean>(false);
  const [hata, setHata] = useState<string>('');
  const [kilitSaniyesi, setKilitSaniyesi] = useState<number>(() => {
    const durum = girisKilitDurumunuAl();
    return durum.kilitliMi ? durum.kalanSaniye : 0;
  });

  const formAcilisZamaniRef = useRef<number>(Date.now());

  useEffect(() => {
    formAcilisZamaniRef.current = Date.now();
  }, []);

  useEffect(() => {
    if (kilitSaniyesi <= 0) return;
    const zamanlayici = window.setInterval(() => {
      const guncel = girisKilitDurumunuAl();
      if (!guncel.kilitliMi) {
        setKilitSaniyesi(0);
      } else {
        setKilitSaniyesi(guncel.kalanSaniye);
      }
    }, 1000);
    return () => window.clearInterval(zamanlayici);
  }, [kilitSaniyesi]);

  const gonder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (kilitSaniyesi > 0) return;
    setHata('');
    yetkisizYonlendirmeMesajiniTemizle();

    const sonuc = await girisYap(telefon, sifre, {
      tuzakDegeri: isletmeKoduTuzagi,
      formAcilisZamani: formAcilisZamaniRef.current,
    });

    if (!sonuc.basarili) {
      setHata(sonuc.hata || 'Giriş yapılamadı.');
      if (sonuc.kalanKilitSaniyesi && sonuc.kalanKilitSaniyesi > 0) {
        setKilitSaniyesi(sonuc.kalanKilitSaniyesi);
      } else {
        const guncel = girisKilitDurumunuAl();
        if (guncel.kilitliMi) {
          setKilitSaniyesi(guncel.kalanSaniye);
        }
      }
    }
  };

  const gosterilenHata = hata || yetkisizYonlendirmeMesaji;

  return (
    <div className="min-h-screen bg-[#180A1F] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#220E29] border border-[#521E5C] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-[#180A1F] border-2 border-[#DDAF53]/80 overflow-hidden flex items-center justify-center shadow-xl">
            {!logoHatali ? (
              <img
                src="/marka_logosu.jpg"
                alt="Afyon Ev Lezzetleri Resmi Logosu"
                onError={() => setLogoHatali(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Store className="w-9 h-9 text-[#DDAF53]" />
            )}
          </div>
          <h1 className="text-xl font-bold text-white">Afyon Ev Lezzetleri</h1>
          <p className="text-xs font-semibold text-[#DDAF53] tracking-wide uppercase">
            Şube Yönetim Paneli
          </p>
          <p className="text-xs text-stone-300">
            Süper Admin tarafından onaylı şube yöneticisi hesabınızla oturum açın.
          </p>
        </div>

        {kilitSaniyesi > 0 && (
          <div className="p-3 rounded-xl bg-amber-950/70 border border-amber-500/60 text-amber-200 text-xs flex items-center gap-2.5">
            <Timer className="w-4 h-4 shrink-0 text-amber-400" />
            <span>
              Çok fazla başarısız deneme yapıldı. Güvenlik nedeniyle{' '}
              <strong className="text-white tabular-nums">{kilitSaniyesi} saniye</strong>{' '}
              bekleyiniz.
            </span>
          </div>
        )}

        {gosterilenHata && kilitSaniyesi === 0 && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{gosterilenHata}</span>
          </div>
        )}

        <form onSubmit={gonder} className="space-y-4 relative">
          {/* Görünmez Bot Tuzağı (Honeypot) - Ekran okuyucu ve klavyeden gizli */}
          <div
            aria-hidden="true"
            className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none"
          >
            <label htmlFor="isletme_kodu_tuzagi">İşletme Doğrulama Kodu</label>
            <input
              id="isletme_kodu_tuzagi"
              name="isletme_kodu_tuzagi"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={isletmeKoduTuzagi}
              onChange={(e) => setIsletmeKoduTuzagi(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#CFA353] block">Telefon Numarası</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#A872B5] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={telefon}
                disabled={kilitSaniyesi > 0}
                onChange={(e) => setTelefon(telefonMaskele(e.target.value))}
                placeholder="05XX XXX XX XX"
                className="w-full bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] disabled:opacity-50 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#CFA353] block">Şifre</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A872B5] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={sifreGorunur ? 'text' : 'password'}
                value={sifre}
                disabled={kilitSaniyesi > 0}
                onChange={(e) => setSifre(e.target.value)}
                placeholder="••••••"
                className="w-full bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] disabled:opacity-50 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-stone-500 focus:outline-none"
                required
              />
              <button
                type="button"
                onClick={() => setSifreGorunur((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer"
                aria-label="Şifreyi Göster"
              >
                {sifreGorunur ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={yukleniyor || kilitSaniyesi > 0}
            className="w-full py-3 rounded-xl bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-60 border border-[#9633A7] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#DDAF53]" />
            <span>
              {kilitSaniyesi > 0
                ? `Güvenlik Beklemesi (${kilitSaniyesi} sn)`
                : yukleniyor
                  ? 'Giriş Yapılıyor...'
                  : 'Panele Giriş Yap'}
            </span>
          </button>
        </form>

        <div className="p-3 rounded-xl bg-[#180A1F] border border-[#3E1646] flex items-start gap-2.5 text-[11px] text-stone-400">
          <ShieldCheck className="w-4 h-4 text-[#DDAF53] shrink-0 mt-0.5" />
          <span>
            Dışarıdan serbest kayıt kapalıdır. Şube erişimi için yalnızca Süper Admin tarafından
            tanımlanan ve onaylanan yönetici hesapları kullanılabilir.
          </span>
        </div>
      </div>
    </div>
  );
};

