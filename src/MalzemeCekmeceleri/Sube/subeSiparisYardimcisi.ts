import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';

export function kuryeYoldaMiKontrol(durum: SubeSiparisi['durum']): boolean {
  return (
    durum === 'yolda' ||
    durum === 'kuryede' ||
    durum === 'kurye_yolda' ||
    durum === 'kurye_teslim_aldi' ||
    durum === 'kuryeye_teslim_edildi'
  );
}

export function siparisDurumRozeti(durum: SubeSiparisi['durum']): { sinif: string; etiket: string } {
  if (durum === 'hazirlaniyor') {
    return { sinif: 'bg-amber-500/20 text-amber-300 border border-amber-500/40', etiket: '🔥 Hazırlanıyor' };
  }
  if (durum === 'teslime_hazir') {
    return { sinif: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40', etiket: '📦 Teslime Hazır' };
  }
  if (kuryeYoldaMiKontrol(durum)) {
    return { sinif: 'bg-sky-500/20 text-sky-300 border border-sky-500/40', etiket: '🛵 Kuryede (Yolda)' };
  }
  if (durum === 'teslim_edildi') {
    return { sinif: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40', etiket: '✅ Teslim Edildi' };
  }
  if (durum === 'iptal') {
    return { sinif: 'bg-rose-500/20 text-rose-300 border border-rose-500/40', etiket: '❌ İptal Edildi' };
  }
  return { sinif: 'bg-sky-500/20 text-sky-300 border border-sky-500/40', etiket: '🛵 Kuryede' };
}

export function bosSiparisMesaji(seciliDurum: string): string {
  if (seciliDurum === 'hazirlaniyor') return 'Hazırlanıyor aşamasında sipariş bulunmuyor.';
  if (seciliDurum === 'teslime_hazir') return 'Teslime hazır aşamasında sipariş bulunmuyor.';
  if (seciliDurum === 'kuryede') return 'Kuryede veya yolda olan sipariş bulunmuyor.';
  if (seciliDurum === 'teslim_edildi') return 'Teslim edilmiş sipariş bulunmuyor.';
  if (seciliDurum === 'iptal') return 'İptal edilmiş sipariş bulunmuyor.';
  return 'Bu şubeye ait sipariş bulunmuyor.';
}
