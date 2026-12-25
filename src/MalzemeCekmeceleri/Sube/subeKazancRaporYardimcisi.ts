import { SubeSiparisi, TedarikciHakedis } from '@/src/veritabani/SubeTipleri';

export type KazancDonemi = 'bugun' | 'bu_hafta' | 'bu_ay' | 'tumu';

export const KAZANC_DONEMLERI: Array<{ id: KazancDonemi; etiket: string }> = [
  { id: 'bugun', etiket: 'Bugün' },
  { id: 'bu_hafta', etiket: 'Son 7 Gün' },
  { id: 'bu_ay', etiket: 'Bu Ay' },
  { id: 'tumu', etiket: 'Tümü' },
];

export interface SubeKazancRaporu {
  toplamCiro: number;
  toplamTedarikciMaliyeti: number;
  netSubeKari: number;
  toplamTeslimat: number;
  bekleyenHakedis: number;
  gelAlSayisi: number;
  kuryeSayisi: number;
}

function donemBaslangiciMs(donem: KazancDonemi): number {
  const simdi = new Date();
  if (donem === 'bugun') return new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate()).getTime();
  if (donem === 'bu_hafta') {
    const bas = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate());
    bas.setDate(bas.getDate() - 6);
    return bas.getTime();
  }
  if (donem === 'bu_ay') return new Date(simdi.getFullYear(), simdi.getMonth(), 1).getTime();
  return 0;
}

function tarihDonemdeMi(hamTarih: string | undefined, baslangicMs: number): boolean {
  if (baslangicMs <= 0) return true;
  if (!hamTarih) return false;
  const ms = Date.parse(hamTarih);
  return Number.isFinite(ms) && ms >= baslangicMs;
}

export function donemlikKazancHesapla(
  hakedisler: TedarikciHakedis[],
  siparisler: SubeSiparisi[],
  donem: KazancDonemi
): SubeKazancRaporu {
  const basMs = donemBaslangiciMs(donem);
  const teslimEdilenler = siparisler.filter(
    (s) => s.durum === 'teslim_edildi' && tarihDonemdeMi(s.teslim_tarihi || s.olusturma_tarihi || s.guncellenme_tarihi, basMs)
  );
  const donemHakedisleri = hakedisler.filter((h) => h.durum !== 'iptal' && h.durum !== 'reddedildi' && tarihDonemdeMi(h.tarih, basMs));
  const toplamCiro = Number(teslimEdilenler.reduce((t, s) => t + (Number(s.toplam_tutar) || 0), 0).toFixed(2));
  const toplamTedarikciMaliyeti = Number(donemHakedisleri.reduce((t, h) => t + (Number(h.toplam_hakedis) || 0), 0).toFixed(2));
  return {
    toplamCiro,
    toplamTedarikciMaliyeti,
    netSubeKari: Number(Math.max(0, toplamCiro - toplamTedarikciMaliyeti).toFixed(2)),
    toplamTeslimat: teslimEdilenler.length,
    bekleyenHakedis: donemHakedisleri.filter((h) => h.durum === 'beklemede').length,
    gelAlSayisi: teslimEdilenler.filter((s) => s.teslimat_tipi !== 'teslimat').length,
    kuryeSayisi: teslimEdilenler.filter((s) => s.teslimat_tipi === 'teslimat').length,
  };
}

export function kazancRaporuCsvIndir(subeAdi: string, donemEtiketi: string, rapor: SubeKazancRaporu): void {
  const satirlar = [
    ['Şube', 'Dönem', 'Toplam Ciro (TL)', 'Tedarikçi Maliyeti (TL)', 'Şube Net Kârı (TL)', 'Teslim Edilen Sipariş', 'Gel-Al', 'Kurye', 'Bekleyen Hak Ediş'],
    [subeAdi || 'Şube', donemEtiketi, String(rapor.toplamCiro), String(rapor.toplamTedarikciMaliyeti), String(rapor.netSubeKari), String(rapor.toplamTeslimat), String(rapor.gelAlSayisi), String(rapor.kuryeSayisi), String(rapor.bekleyenHakedis)],
  ];
  const csv = '\uFEFF' + satirlar.map((s) => s.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(';')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const bag = document.createElement('a');
  bag.href = url;
  bag.download = `sube-kazanc-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(bag);
  bag.click();
  document.body.removeChild(bag);
  URL.revokeObjectURL(url);
}
