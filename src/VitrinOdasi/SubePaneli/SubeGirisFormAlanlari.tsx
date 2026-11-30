import React, { useState } from 'react';
import { Eye, EyeOff, Lock, LogIn, Phone } from 'lucide-react';
import { telefonMaskele } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';

interface Props {
  telefon: string;
  sifre: string;
  tuzakDegeri: string;
  yukleniyor: boolean;
  kilitSaniyesi: number;
  onTelefonDegistir: (v: string) => void;
  onSifreDegistir: (v: string) => void;
  onTuzakDegistir: (v: string) => void;
  onGonder: (e: React.FormEvent) => void;
}

export const SubeGirisFormAlanlari: React.FC<Props> = ({
  telefon,
  sifre,
  tuzakDegeri,
  yukleniyor,
  kilitSaniyesi,
  onTelefonDegistir,
  onSifreDegistir,
  onTuzakDegistir,
  onGonder,
}) => {
  const [sifreGorunur, setSifreGorunur] = useState(false);
  return (
    <form onSubmit={onGonder} className="space-y-4 relative">
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none">
        <label htmlFor="isletme_kodu_tuzagi">İşletme Doğrulama Kodu</label>
        <input id="isletme_kodu_tuzagi" name="isletme_kodu_tuzagi" type="text" tabIndex={-1} autoComplete="off" value={tuzakDegeri} onChange={(e) => onTuzakDegistir(e.target.value)} />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[#CFA353] block">Telefon Numarası</label>
        <div className="relative">
          <Phone className="w-4 h-4 text-[#A872B5] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="tel" value={telefon} disabled={kilitSaniyesi > 0} onChange={(e) => onTelefonDegistir(telefonMaskele(e.target.value))} placeholder="05XX XXX XX XX" className="w-full bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] disabled:opacity-50 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:outline-none" required />
        </div>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-semibold text-[#CFA353] block">Şifre</label>
        <div className="relative">
          <Lock className="w-4 h-4 text-[#A872B5] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type={sifreGorunur ? 'text' : 'password'} value={sifre} disabled={kilitSaniyesi > 0} onChange={(e) => onSifreDegistir(e.target.value)} placeholder="••••••" className="w-full bg-[#180A1F] border border-[#521E5C] focus:border-[#DDAF53] disabled:opacity-50 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder:text-stone-500 focus:outline-none" required />
          <button type="button" onClick={() => setSifreGorunur((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white cursor-pointer" aria-label="Şifreyi Göster">
            {sifreGorunur ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>
      <button type="submit" disabled={yukleniyor || kilitSaniyesi > 0} className="w-full py-3 rounded-xl bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-60 border border-[#9633A7] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer">
        <LogIn className="w-4 h-4 text-[#DDAF53]" />
        <span>{kilitSaniyesi > 0 ? `Güvenlik Beklemesi (${kilitSaniyesi} sn)` : yukleniyor ? 'Giriş Yapılıyor...' : 'Panele Giriş Yap'}</span>
      </button>
    </form>
  );
};
