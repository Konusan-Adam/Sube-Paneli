import React, { useState, useRef } from 'react';
import { Camera, Loader2, Check } from 'lucide-react';
import { sunucuyaGorselYukle } from '@/src/MalzemeCekmeceleri/sunucuGorselYukleyici';

interface Props { mevcutGorsel?: string; onGorselYuklendi: (yeniUrl: string) => Promise<void> | void; }

export const SubeKapakYukleyici: React.FC<Props> = ({ onGorselYuklendi }) => {
  const [yukleniyor, setYukleniyor] = useState(false);
  const [basarili, setBasarili] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');
  const dosyaGirdisiRef = useRef<HTMLInputElement>(null);

  const dosyaSecildi = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const dosya = e.target.files?.[0];
    if (!dosya) return;
    setYukleniyor(true); setBasarili(false); setHataMesaji('');
    try {
      const sonuc = await sunucuyaGorselYukle(dosya, 'mutfaklar');
      if (!sonuc.basarili || !sonuc.url) {
        setHataMesaji(sonuc.hata || 'Kapak görseli yüklenemedi.');
        return;
      }
      await onGorselYuklendi(sonuc.url);
      setBasarili(true);
      setTimeout(() => setBasarili(false), 2500);
    } catch {
      setHataMesaji('Kapak görseli kaydedilirken bir hata oluştu.');
    } finally {
      setYukleniyor(false);
      if (dosyaGirdisiRef.current) dosyaGirdisiRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col items-start sm:items-end gap-1">
      <input type="file" ref={dosyaGirdisiRef} onChange={dosyaSecildi} accept="image/*" className="hidden" />
      <button
        type="button"
        disabled={yukleniyor}
        onClick={() => dosyaGirdisiRef.current?.click()}
        className="min-h-[44px] lg:min-h-[36px] px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer bg-[#35133E] hover:bg-[#4D1B59] text-amber-300 border border-amber-500/30 disabled:opacity-50"
        title="Sunucuya yeni kapak fotoğrafı yükle"
      >
        {yukleniyor ? <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" /> : basarili ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Camera className="w-3.5 h-3.5 text-amber-400" />}
        <span>{yukleniyor ? 'Yükleniyor...' : basarili ? 'Güncellendi' : 'Kapak Değiştir'}</span>
      </button>
      {hataMesaji && <span className="text-[11px] text-rose-300 font-medium">{hataMesaji}</span>}
    </div>
  );
};
