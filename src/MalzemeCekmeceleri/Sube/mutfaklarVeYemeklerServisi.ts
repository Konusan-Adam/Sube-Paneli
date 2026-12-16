import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { koleksiyonuCanliDinle, mariaDbSorgula } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { veritabaniHatasiniTurkcelestir } from '@/src/veritabani/veritabaniHataMesaji';

export function tumMutfaklariCanliDinle(
  veriGuncellendi: (mutfaklar: MutfakTipi[]) => void,
  hataOldu: (mesaj: string) => void
): () => void {
  return koleksiyonuCanliDinle<MutfakTipi>(
    'mutfaklar',
    (gelen) => {
      const liste = (gelen || [])
        .map((v) => ({ ...v, id: v.id || v.kimlik || '', kimlik: v.kimlik || v.id || '', ad: v.ad || v.mutfak_adi || v.id || '' }))
        .filter((m) => Boolean(m.id))
        .sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
      veriGuncellendi(liste);
    },
    (err) => hataOldu(veritabaniHatasiniTurkcelestir(err, 'Mutfak listesi yüklenemedi.'))
  );
}

export async function mutfaginYemekleriniGetir(
  kimlikler: string[]
): Promise<{ yemekler: YemekTipi[]; hata?: string }> {
  const benzersiz = Array.from(new Set(kimlikler.map((k) => k.trim()).filter(Boolean))).slice(0, 10);
  if (benzersiz.length === 0) return { yemekler: [] };
  try {
    const gelen = await mariaDbSorgula<YemekTipi>(
      benzersiz.length === 1
        ? { koleksiyon: 'yemekler', alan: 'mutfak_id', deger: benzersiz[0], maks: 80 }
        : { koleksiyon: 'yemekler', alan: 'mutfak_id', degerler: benzersiz, maks: 80 }
    );
    const liste = gelen
      .map((v) => ({
        ...v, id: v.id || '', mutfak_id: v.mutfak_id || '', baslik: v.baslik || '',
        aciklama: v.aciklama || '', kategori: v.kategori || 'Ev Yemekleri',
        gorsel_url: v.gorsel_url || '', fiyat: Number(v.fiyat) || 0,
      }))
      .filter((y) => Boolean(y.baslik))
      .sort((a, b) => (a.baslik || '').localeCompare(b.baslik || '', 'tr'));
    return { yemekler: liste };
  } catch (err) {
    return { yemekler: [], hata: veritabaniHatasiniTurkcelestir(err, 'Mutfağın yemekleri yüklenemedi.') };
  }
}
