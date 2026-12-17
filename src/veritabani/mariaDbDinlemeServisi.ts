import { koleksiyonDegisimDinle } from './veriOlayDagiticisi';
import { mariaDbBelgeGetir, mariaDbKoleksiyonGetir, mariaDbSorgula } from './mariaDbApiIstemcisi';

const VARSAYILAN_ARALIK_MS = 3000;

export function akilliPollingBaslat(
  koleksiyonAdi: string,
  yukle: () => Promise<void>,
  aralikMs = VARSAYILAN_ARALIK_MS,
  arkaPlandaDevamEt = false
): () => void {
  let kapali = false;
  let calisiyor = false;
  const tetikle = () => {
    const sekmeGizliMi = typeof document !== 'undefined' && (document.hidden || document.visibilityState === 'hidden');
    if (kapali || calisiyor || (!arkaPlandaDevamEt && sekmeGizliMi)) return;
    calisiyor = true;
    void yukle().finally(() => { calisiyor = false; });
  };
  tetikle();
  const zamanlayici = setInterval(tetikle, aralikMs);
  const gorunurlukDinle = () => { if (typeof document !== 'undefined' && !document.hidden) tetikle(); };
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', gorunurlukDinle);
  const degisimDurdur = koleksiyonDegisimDinle(koleksiyonAdi, tetikle);
  return () => {
    kapali = true;
    clearInterval(zamanlayici);
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', gorunurlukDinle);
    degisimDurdur();
  };
}

const ARKA_PLANDA_DEVAM_KOLEKSIYONLARI = new Set(['siparisler', 'sube_siparisleri', 'patron_bildirimleri']);

export function mariaDbKoleksiyonDinle<T>(koleksiyonAdi: string, geriCagirim: (veriler: T[]) => void, hataCagirim?: (hata: Error) => void, maks = 200): () => void {
  return akilliPollingBaslat(koleksiyonAdi, async () => {
    try { geriCagirim(await mariaDbKoleksiyonGetir<T>(koleksiyonAdi, maks)); }
    catch (hata) { hataCagirim?.(hata instanceof Error ? hata : new Error(String(hata))); }
  }, VARSAYILAN_ARALIK_MS, ARKA_PLANDA_DEVAM_KOLEKSIYONLARI.has(koleksiyonAdi));
}

export function mariaDbSubeKoleksiyonDinle<T>(koleksiyonAdi: string, subeId: string, geriCagirim: (veriler: T[]) => void, hataCagirim?: (hata: Error) => void, maks = 150): () => void {
  if (!subeId) return () => {};
  return akilliPollingBaslat(koleksiyonAdi, async () => {
    try { geriCagirim(await mariaDbSorgula<T>({ koleksiyon: koleksiyonAdi, alan: 'sube_id', deger: subeId, maks })); }
    catch (hata) { hataCagirim?.(hata instanceof Error ? hata : new Error(String(hata))); }
  }, VARSAYILAN_ARALIK_MS, ARKA_PLANDA_DEVAM_KOLEKSIYONLARI.has(koleksiyonAdi));
}

export function mariaDbBelgeDinle<T>(koleksiyonAdi: string, belgeId: string, geriCagirim: (veri: T | null) => void, hataCagirim?: (hata: Error) => void): () => void {
  if (!belgeId) return () => {};
  return akilliPollingBaslat(koleksiyonAdi, async () => {
    try { geriCagirim(await mariaDbBelgeGetir<T>(koleksiyonAdi, belgeId)); }
    catch (hata) { hataCagirim?.(hata instanceof Error ? hata : new Error(String(hata))); }
  });
}
