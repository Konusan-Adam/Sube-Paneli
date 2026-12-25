import React, { useState } from 'react';
import { MessageCircleReply, Star } from 'lucide-react';
import { SubeDegerlendirme } from '@/src/veritabani/subeDegerlendirmeTipleri';
import { degerlendirmeTarihMetni } from '@/src/MalzemeCekmeceleri/Sube/subeDegerlendirmeYardimcisi';

interface Props {
  kayit: SubeDegerlendirme;
  onYanitKaydet: (kayit: SubeDegerlendirme, yanit: string) => Promise<{ basarili: boolean; hata?: string }>;
}

export const SubeDegerlendirmeKarti: React.FC<Props> = ({ kayit, onYanitKaydet }) => {
  const [formAcik, setFormAcik] = useState(false);
  const [taslak, setTaslak] = useState(kayit.yanit || '');
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [hata, setHata] = useState('');

  const yanitGonder = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata(''); setKaydediliyor(true);
    try {
      const sonuc = await onYanitKaydet(kayit, taslak);
      if (!sonuc.basarili) { setHata(sonuc.hata || 'Yanıt kaydedilemedi.'); return; }
      setFormAcik(false);
    } finally { setKaydediliyor(false); }
  };

  return (
    <article className="bg-[#180A1F] border border-[#3E1646] rounded-xl p-4 space-y-2.5 text-xs">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
          <h4 className="text-sm font-bold text-white truncate">{kayit.musteri_adi}</h4>
          <span aria-hidden="true" className="text-[#521E5C]">·</span>
          <span className="text-[11px] text-stone-400 tabular-nums">{degerlendirmeTarihMetni(kayit.tarih)}</span>
          {kayit.siparis_kodu && (<><span aria-hidden="true" className="text-[#521E5C]">·</span><span className="text-[11px] font-mono text-[#A872B5] tabular-nums">#{kayit.siparis_kodu}</span></>)}
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold tabular-nums shrink-0">
          <span className="inline-flex items-center gap-1 text-[#DDAF53]">
            <Star className="w-3.5 h-3.5 fill-[#DDAF53] text-[#DDAF53]" />
            Lezzet: {kayit.lezzet_puani !== null ? `${kayit.lezzet_puani.toFixed(1)}/5` : '—'}
          </span>
          <span aria-hidden="true" className="text-[#521E5C]">·</span>
          <span className="text-emerald-300">Hijyen: {kayit.hijyen_puani !== null ? `${kayit.hijyen_puani.toFixed(1)}/5` : '—'}</span>
        </div>
      </div>
      <p className="text-stone-200 leading-relaxed text-[13px]">{kayit.yorum || 'Müşteri yazılı yorum eklemeden puanlama yaptı.'}</p>
      {kayit.yanit && !formAcik && (
        <div className="pt-2.5 border-t border-[#3E1646] text-stone-300 text-xs">
          <span className="font-semibold text-[#DDAF53]">Şube Yanıtı: </span><span>{kayit.yanit}</span>
        </div>
      )}
      {formAcik ? (
        <form onSubmit={yanitGonder} className="pt-2.5 border-t border-[#3E1646] space-y-2">
          <textarea value={taslak} onChange={(e) => setTaslak(e.target.value)} rows={2} maxLength={400} placeholder="Müşteriye şube yanıtınızı yazın..." className="w-full rounded-xl bg-[#220E29] border border-[#521E5C] focus:border-[#DDAF53] p-2.5 text-xs text-white placeholder-[#A872B5]/70 outline-none resize-none" />
          {hata && <p className="text-[11px] text-rose-300 font-medium">{hata}</p>}
          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => { setFormAcik(false); setHata(''); setTaslak(kayit.yanit || ''); }} className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#220E29] text-stone-300 text-xs font-semibold border border-[#3E1646] cursor-pointer">Vazgeç</button>
            <button type="submit" disabled={kaydediliyor} className="min-h-[36px] px-4 py-1.5 rounded-lg bg-[#6D237A] hover:bg-[#852C94] text-white text-xs font-bold border border-[#9633A7] cursor-pointer disabled:opacity-50">{kaydediliyor ? 'Kaydediliyor...' : 'Yanıtı Kaydet'}</button>
          </div>
        </form>
      ) : (
        <div className="pt-1 flex justify-end">
          <button type="button" onClick={() => { setTaslak(kayit.yanit || ''); setFormAcik(true); }} className="min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold text-[#DDAF53] hover:bg-[#220E29] inline-flex items-center gap-1.5 transition-colors cursor-pointer">
            <MessageCircleReply className="w-3.5 h-3.5" />
            <span>{kayit.yanit ? 'Yanıtı Düzenle' : 'Yanıtla'}</span>
          </button>
        </div>
      )}
    </article>
  );
};
