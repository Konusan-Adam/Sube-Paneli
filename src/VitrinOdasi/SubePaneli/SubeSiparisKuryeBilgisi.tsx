import React from 'react';
import { MapPin, Navigation, Truck } from 'lucide-react';
import { KuryeCanliKonumVerisi } from '@/src/veritabani/VeriTipleri';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { kuryeYoldaMiKontrol } from '@/src/MalzemeCekmeceleri/Sube/subeSiparisYardimcisi';

interface Props { siparis: SubeSiparisi; kuryeKonumu?: KuryeCanliKonumVerisi | null; }

const mesafeMetni = (metre?: number): string => {
  const m = Number(metre);
  if (!Number.isFinite(m) || m <= 0) return '';
  return m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;
};

const saatMetni = (zaman?: string): string => {
  if (!zaman) return '';
  const d = new Date(zaman);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

export const SubeSiparisKuryeBilgisi: React.FC<Props> = ({ siparis, kuryeKonumu }) => {
  const kuryeYoldaMi = kuryeYoldaMiKontrol(siparis.durum);
  const kuryeAdi = siparis.kurye_adi || kuryeKonumu?.kurye_adi || '';
  const kuryeTelefon = siparis.kurye_telefon || kuryeKonumu?.kurye_telefon || '';
  const kuryeBilgiGoster =
    siparis.teslimat_tipi === 'teslimat' && siparis.durum !== 'iptal' &&
    (Boolean(kuryeAdi) || Boolean(kuryeKonumu) || siparis.durum === 'teslime_hazir' || kuryeYoldaMi);
  const kalanDk = Number(kuryeKonumu?.kalan_dakika ?? kuryeKonumu?.tahmini_dakika);
  const mesafe = mesafeMetni(kuryeKonumu?.kalan_metre);
  const sonSaat = saatMetni(kuryeKonumu?.guncellenme_zamani || kuryeKonumu?.guncellenme_tarihi);
  const haritaUrl = kuryeKonumu ? `https://www.google.com/maps?q=${Number(kuryeKonumu.enlem)},${Number(kuryeKonumu.boylam)}` : '';

  return (
    <>
      {siparis.teslimat_tipi === 'teslimat' && siparis.teslimat_adresi_metni && (
        <p className="text-[11px] text-sky-200/90 bg-sky-950/30 border border-sky-800/40 rounded-lg px-2.5 py-1 mt-1">📍 {siparis.teslimat_adresi_metni}</p>
      )}
      {kuryeBilgiGoster && (
        <div className="text-[11px] text-sky-200 bg-[#1B1230] border border-sky-500/35 rounded-lg px-2.5 py-1.5 space-y-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="flex items-center gap-1.5 font-semibold text-sky-300">
              <Truck className="w-3.5 h-3.5 shrink-0" />
              {kuryeAdi ? `Kurye: ${kuryeAdi}` : 'Kurye Durumu: Atama bekleniyor'}
            </span>
            {kuryeTelefon && <span className="text-stone-300 tabular-nums">{kuryeTelefon}</span>}
            {kuryeKonumu && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Canlı Konum
              </span>
            )}
            <span className="text-stone-400">• {kuryeYoldaMi ? 'Paketi teslim aldı, müşteriye gidiyor' : siparis.durum === 'teslim_edildi' ? 'Müşteriye teslim etti' : kuryeAdi ? 'Şubeden almaya geliyor' : 'Kurye havuzunda bekliyor'}</span>
          </div>
          {kuryeKonumu && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-emerald-200/90 pt-1 border-t border-sky-900/50">
              <span className="inline-flex items-center gap-1 tabular-nums"><MapPin className="w-3 h-3 text-emerald-400 shrink-0" />{Number(kuryeKonumu.enlem).toFixed(5)}, {Number(kuryeKonumu.boylam).toFixed(5)}</span>
              {Number.isFinite(kalanDk) && kalanDk > 0 && <span className="tabular-nums">Tahmini: {Math.round(kalanDk)} dk</span>}
              {mesafe && <span className="tabular-nums">Kalan: {mesafe}</span>}
              {Number(kuryeKonumu.anlik_hiz_kmh) > 0 && <span className="tabular-nums">Hız: {Math.round(Number(kuryeKonumu.anlik_hiz_kmh))} km/s</span>}
              {sonSaat && <span className="text-stone-400 tabular-nums">Son: {sonSaat}</span>}
              <a href={haritaUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sky-300 hover:text-white underline underline-offset-2 font-semibold"><Navigation className="w-3 h-3" />Haritada Gör</a>
            </div>
          )}
        </div>
      )}
    </>
  );
};
