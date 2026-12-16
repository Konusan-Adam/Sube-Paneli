import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { mariaDbKoleksiyonGetir, mariaDbSorgula } from '@/src/veritabani/mariaDbApiIstemcisi';
import { veritabaniHatasiniTurkcelestir } from '@/src/veritabani/veritabaniHataMesaji';

let mutfakOnbellegi: { mutfaklar: MutfakTipi[]; sonKayitMs: number } | null = null;
const ONBELLEK_SURESI_MS = 3 * 60 * 1000;

export async function onayliMutfaklariGetir(): Promise<{ mutfaklar: MutfakTipi[]; hata?: string }> {
  const simdi = Date.now();
  if (mutfakOnbellegi && simdi - mutfakOnbellegi.sonKayitMs < ONBELLEK_SURESI_MS) {
    return { mutfaklar: mutfakOnbellegi.mutfaklar };
  }
  try {
    const gelen = await mariaDbKoleksiyonGetir<MutfakTipi>('mutfaklar', 120);
    const liste = gelen
      .map((v) => ({ ...v, id: v.id || v.kimlik || '', kimlik: v.kimlik || v.id || '', ad: v.ad || v.mutfak_adi || v.id || '' }))
      .filter((m) => Boolean(m.id) && m.onayli_mi !== false)
      .sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
    mutfakOnbellegi = { mutfaklar: liste, sonKayitMs: simdi };
    return { mutfaklar: liste };
  } catch (err) {
    return { mutfaklar: [], hata: veritabaniHatasiniTurkcelestir(err, 'Mutfak listesi yüklenemedi.') };
  }
}

export async function mutfakYemekleriniGetir(mutfakId: string): Promise<{ yemekler: YemekTipi[]; hata?: string }> {
  if (!mutfakId) return { yemekler: [] };
  try {
    const gelen = await mariaDbSorgula<YemekTipi>({
      koleksiyon: 'yemekler', alan: 'mutfak_id', deger: mutfakId, maks: 80,
    });
    const liste = gelen
      .map((v) => ({
        ...v, id: v.id || '', baslik: v.baslik || '', aciklama: v.aciklama || '',
        kategori: v.kategori || 'Ev Yemekleri', gorsel_url: v.gorsel_url || '', fiyat: Number(v.fiyat) || 0,
      }))
      .filter((y) => Boolean(y.baslik))
      .sort((a, b) => (a.baslik || '').localeCompare(b.baslik || '', 'tr'));
    return { yemekler: liste };
  } catch (err) {
    return { yemekler: [], hata: veritabaniHatasiniTurkcelestir(err, 'Seçilen mutfağın yemekleri yüklenemedi.') };
  }
}
