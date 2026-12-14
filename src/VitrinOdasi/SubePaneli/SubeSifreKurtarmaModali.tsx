import React from 'react';
import { KeyRound, X } from 'lucide-react';
import { telefonMaskele } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';
import { useSifreKurtarma } from '@/src/MalzemeCekmeceleri/Kullanici/useSifreKurtarma';

interface Props { acikMi: boolean; varsayilanTelefon: string; onKapat: () => void; }

export const SubeSifreKurtarmaModali: React.FC<Props> = ({ acikMi, varsayilanTelefon, onKapat }) => {
  const k = useSifreKurtarma(varsayilanTelefon, onKapat);
  if (!acikMi) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md bg-[#220E29] border border-[#521E5C] rounded-2xl p-5 space-y-4 text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#3E1646] pb-3">
          <div className="flex items-center gap-2"><KeyRound className="w-5 h-5 text-[#DDAF53]" /><h3 className="font-bold text-sm">Şube Şifresi Sıfırlama</h3></div>
          <button type="button" onClick={onKapat} className="w-11 h-11 rounded-xl bg-[#2A102E] hover:bg-[#3E1646] text-stone-300 flex items-center justify-center cursor-pointer" aria-label="Kapat"><X className="w-4 h-4" /></button>
        </div>
        {k.hata && <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs">{k.hata}</div>}
        {k.basarili && <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-xs font-bold">Şifreniz güncellendi. Giriş yapabilirsiniz.</div>}
        {!k.soru ? (
          <form onSubmit={k.soruyuGetir} className="space-y-3 text-xs">
            <label className="block text-[#CFA353] font-semibold">Kayıtlı Telefon Numaranız</label>
            <input type="tel" value={k.telefon} onChange={(e) => k.setTelefon(telefonMaskele(e.target.value))} placeholder="05XX XXX XX XX" className="w-full min-h-[44px] bg-[#180A1F] border border-[#521E5C] rounded-xl px-3 py-2 text-white" required />
            <button type="submit" disabled={k.yukleniyor} className="w-full min-h-[44px] rounded-xl bg-[#6D237A] hover:bg-[#852C94] font-bold border border-[#9633A7] cursor-pointer disabled:opacity-50">{k.yukleniyor ? 'Sorgulanıyor...' : 'Güvenlik Sorusunu Getir'}</button>
          </form>
        ) : (
          <form onSubmit={k.sifreyiYenile} className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-[#180A1F] border border-[#3E1646]"><span className="text-[#A872B5] block mb-1">Güvenlik Sorusu</span><strong className="text-white">{k.soru}</strong></div>
            <input type="text" maxLength={80} value={k.cevap} onChange={(e) => k.setCevap(e.target.value)} placeholder="Güvenlik cevabınız" className="w-full min-h-[44px] bg-[#180A1F] border border-[#521E5C] rounded-xl px-3 py-2 text-white" required />
            <input type="password" minLength={6} maxLength={64} value={k.yeniSifre} onChange={(e) => k.setYeniSifre(e.target.value)} placeholder="Yeni şifre (en az 6 karakter)" className="w-full min-h-[44px] bg-[#180A1F] border border-[#521E5C] rounded-xl px-3 py-2 text-white" required />
            <button type="submit" disabled={k.yukleniyor} className="w-full min-h-[44px] rounded-xl bg-[#6D237A] hover:bg-[#852C94] font-bold border border-[#9633A7] cursor-pointer disabled:opacity-50">{k.yukleniyor ? 'Kaydediliyor...' : 'Yeni Şifreyi Kaydet'}</button>
          </form>
        )}
      </div>
    </div>
  );
};
