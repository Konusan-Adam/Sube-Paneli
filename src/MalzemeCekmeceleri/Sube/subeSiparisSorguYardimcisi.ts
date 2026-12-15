import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { mariaDbSorgula } from '@/src/veritabani/mariaDbApiIstemcisi';
import { akilliPollingBaslat } from '@/src/veritabani/mariaDbDinlemeServisi';

const AKTIF_DISI_DURUMLAR = new Set(['teslim_edildi', 'iptal']);
const CANLI_SIPARIS_ARALIK_MS = 3000;
const MAKS_SORGULANACAK_SIPARIS = 100;

export const siparisleriTariheGoreSirala = (liste: SubeSiparisi[]): SubeSiparisi[] =>
  [...liste].sort((a, b) => (new Date(b.olusturma_tarihi || 0).getTime() || 0) - (new Date(a.olusturma_tarihi || 0).getTime() || 0));

const aktifleriFiltreleVeSirala = (liste: SubeSiparisi[]): SubeSiparisi[] =>
  siparisleriTariheGoreSirala((liste || []).filter((s) => !AKTIF_DISI_DURUMLAR.has(String(s.durum || '').trim())));

export async function aktifSubeSiparisleriniGetir(subeId: string): Promise<SubeSiparisi[]> {
  const liste = await mariaDbSorgula<SubeSiparisi>({ koleksiyon: 'sube_siparisleri', alan: 'sube_id', deger: subeId, maks: MAKS_SORGULANACAK_SIPARIS });
  return aktifleriFiltreleVeSirala(liste);
}

export function aktifSubeSiparisleriniDinle(
  subeId: string,
  onGuncelle: (s: SubeSiparisi[]) => void,
  onHata?: (h: Error) => void
): () => void {
  return akilliPollingBaslat(
    'sube_siparisleri',
    async () => {
      try { onGuncelle(await aktifSubeSiparisleriniGetir(subeId)); }
      catch (hata) { onHata?.(hata instanceof Error ? hata : new Error(String(hata))); }
    },
    CANLI_SIPARIS_ARALIK_MS
  );
}
