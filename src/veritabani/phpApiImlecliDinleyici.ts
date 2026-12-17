import { akilliPollingBaslat } from './mariaDbDinlemeServisi';
import { phpApiAktifSiparislerGetir } from './phpApiSiparisVeFcmServisi';

export const IMLECLI_YOKLAMA_ARALIK_MS = 1000;

export function phpApiImlecliDinle<T extends { id?: string }>(
  koleksiyon: 'siparisler' | 'sube_siparisleri' | 'patron_bildirimleri',
  onGuncelle: (veriler: T[]) => void,
  secenekler?: { rol?: string; subeId?: string; maks?: number; onHata?: (h: Error) => void }
): () => void {
  const harita = new Map<string, T>();
  let sonZaman = '';
  let ilkYuklemeTamam = false;

  return akilliPollingBaslat(
    koleksiyon,
    async () => {
      try {
        const yanit = await phpApiAktifSiparislerGetir<T>({
          koleksiyon,
          rol: secenekler?.rol || 'admin',
          subeId: secenekler?.subeId,
          sonZaman,
          maks: secenekler?.maks ?? 100,
        });
        if (yanit.sunucuZamani) sonZaman = yanit.sunucuZamani;
        if (!yanit.degisiklikVar && ilkYuklemeTamam) return;
        if (!ilkYuklemeTamam || yanit.tamListe) harita.clear();
        ilkYuklemeTamam = true;
        for (const kayit of yanit.veriler) {
          if (kayit?.id) harita.set(kayit.id, kayit);
        }
        onGuncelle(Array.from(harita.values()));
      } catch (hata) {
        secenekler?.onHata?.(hata instanceof Error ? hata : new Error(String(hata)));
      }
    },
    IMLECLI_YOKLAMA_ARALIK_MS,
    true
  );
}
