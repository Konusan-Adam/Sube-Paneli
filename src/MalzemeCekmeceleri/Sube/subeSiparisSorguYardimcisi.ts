import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { phpApiAktifSiparislerGetir } from '@/src/veritabani/phpApiSiparisVeFcmServisi';
import { akilliPollingBaslat } from '@/src/veritabani/mariaDbDinlemeServisi';

const AKTIF_DISI_DURUMLAR = new Set(['teslim_edildi', 'iptal']);
const CANLI_SIPARIS_ARALIK_MS = 3000;
const MAKS_SORGULANACAK_SIPARIS = 100;

export const siparisleriTariheGoreSirala = (liste: SubeSiparisi[]): SubeSiparisi[] =>
  [...liste].sort((a, b) => (new Date(b.olusturma_tarihi || 0).getTime() || 0) - (new Date(a.olusturma_tarihi || 0).getTime() || 0));

const aktifleriFiltreleVeSirala = (subeId: string, liste: SubeSiparisi[]): SubeSiparisi[] =>
  siparisleriTariheGoreSirala((liste || []).filter((s) => (!s.sube_id || s.sube_id === subeId) && !AKTIF_DISI_DURUMLAR.has(String(s.durum || '').trim())));

export async function aktifSubeSiparisleriniGetir(subeId: string): Promise<SubeSiparisi[]> {
  const yanit = await phpApiAktifSiparislerGetir<SubeSiparisi>({ subeId, rol: 'sube', maks: MAKS_SORGULANACAK_SIPARIS });
  return aktifleriFiltreleVeSirala(subeId, yanit.veriler);
}

export function aktifSubeSiparisleriniDinle(
  subeId: string,
  onGuncelle: (s: SubeSiparisi[]) => void,
  onHata?: (h: Error) => void
): () => void {
  const harita = new Map<string, SubeSiparisi>();
  let sonZaman = '';
  let turSayaci = 0;

  return akilliPollingBaslat(
    'sube_siparisleri',
    async () => {
      try {
        const tamYenileme = !sonZaman || turSayaci % 10 === 0;
        turSayaci += 1;
        const yanit = await phpApiAktifSiparislerGetir<SubeSiparisi>({
          subeId, rol: 'sube', sonZaman: tamYenileme ? '' : sonZaman, maks: MAKS_SORGULANACAK_SIPARIS,
        });
        if (yanit.sonZaman) sonZaman = yanit.sonZaman;
        if (yanit.degismedi && !tamYenileme) return;
        if (tamYenileme || yanit.tamListe) harita.clear();
        for (const s of yanit.veriler) {
          if (s?.id) harita.set(s.id, s);
        }
        onGuncelle(aktifleriFiltreleVeSirala(subeId, Array.from(harita.values())));
      } catch (hata) {
        onHata?.(hata instanceof Error ? hata : new Error(String(hata)));
      }
    },
    CANLI_SIPARIS_ARALIK_MS,
    true
  );
}
