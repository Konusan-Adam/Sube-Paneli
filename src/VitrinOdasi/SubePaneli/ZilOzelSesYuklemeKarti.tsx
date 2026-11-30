import React, { useRef } from 'react';
import { Check, Play, Square, Trash2, Upload } from 'lucide-react';
import { SeciliZilKimligi, ZilSesiAyarlari } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';

interface Props {
  ayarlar: ZilSesiAyarlari;
  calinanOnizleme: SeciliZilKimligi | null;
  onMelodiSec: (kimlik: SeciliZilKimligi) => void;
  onOnizlemeDegistir: (kimlik: SeciliZilKimligi) => void;
  onOzelSesSecildi: (olay: React.ChangeEvent<HTMLInputElement>) => void;
  onOzelSesiKaldir: () => void;
}

export const ZilOzelSesYuklemeKarti: React.FC<Props> = ({
  ayarlar,
  calinanOnizleme,
  onMelodiSec,
  onOnizlemeDegistir,
  onOzelSesSecildi,
  onOzelSesiKaldir,
}) => {
  const dosyaGirdiRef = useRef<HTMLInputElement | null>(null);
  return (
    <div className="p-3.5 rounded-xl bg-[#180A1F] border border-[#3E1646] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-[#DDAF53]">Özel Zil Sesi Yükle</p>
          <p className="text-[11px] text-[#A872B5]">Cihazdan .mp3, .wav veya .ogg dosyası (En fazla 2.5 MB)</p>
        </div>
        <input ref={dosyaGirdiRef} type="file" accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg" onChange={onOzelSesSecildi} className="hidden" />
        <button type="button" onClick={() => dosyaGirdiRef.current?.click()} className="px-3 py-2 rounded-xl bg-[#6D237A] hover:bg-[#822B92] text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer">
          <Upload className="w-3.5 h-3.5 text-[#DDAF53]" /><span>Dosya Seç</span>
        </button>
      </div>
      {ayarlar.ozelSesVeriUrl && (
        <div className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${ayarlar.seciliKimlik === 'ozel_ses' ? 'bg-[#6D237A]/35 border-[#DDAF53]' : 'bg-[#220E29] border-[#521E5C]'}`}>
          <button type="button" onClick={() => onMelodiSec('ozel_ses')} className="flex-1 text-left flex items-center gap-2.5 min-w-0 cursor-pointer">
            <span className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${ayarlar.seciliKimlik === 'ozel_ses' ? 'bg-[#DDAF53] border-[#DDAF53] text-[#180A1F]' : 'border-[#A872B5]/50'}`}>
              {ayarlar.seciliKimlik === 'ozel_ses' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
            <span className="text-xs font-bold text-white truncate">{ayarlar.ozelSesAdi || 'Yüklenen Özel Zil'}</span>
          </button>
          <div className="flex items-center gap-1.5 shrink-0">
            <button type="button" onClick={() => onOnizlemeDegistir('ozel_ses')} className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${calinanOnizleme === 'ozel_ses' ? 'bg-rose-600 text-white' : 'bg-[#2A102E] text-[#DDAF53]'}`}>
              {calinanOnizleme === 'ozel_ses' ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{calinanOnizleme === 'ozel_ses' ? 'Dur' : 'Dinle'}</span>
            </button>
            <button type="button" onClick={onOzelSesiKaldir} className="p-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 text-rose-200 cursor-pointer" title="Özel sesi sil">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
