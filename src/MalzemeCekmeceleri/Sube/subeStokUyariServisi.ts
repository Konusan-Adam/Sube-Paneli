import { belgeKaydet } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { SistemBildirimiHam } from '@/src/veritabani/sistemBildirimTipleri';
import { bildirimSuresiGecmisMi } from './sistemBildirimYardimcisi';

export const MUTFAK_STOK_UYARI_MESAJI = 'Şube bu ürüne stok girdi, mutfak stoğunu gözden geçirin.';

interface MutfakStokUyariParam {
  mutfakId: string;
  subeId: string;
  yemekId?: string;
  urunAdi?: string;
  yeniStokAdedi: number;
  islemTipi: 'giris' | 'guncelleme';
}

export interface MutfakStokUyariHaritasi {
  mutfakUyarilari: Record<string, string>;
  yemekUyarilari: Record<string, string>;
}

export async function mutfagaStokUyariBildirimiGonder(p: MutfakStokUyariParam): Promise<void> {
  const mutfakId = String(p.mutfakId || '').trim();
  if (!mutfakId) return;
  const temizMutfak = mutfakId.replace(/[^a-zA-Z0-9_-]/g, '');
  const yemekId = String(p.yemekId || '').trim();
  const temizYemek = yemekId.replace(/[^a-zA-Z0-9_-]/g, '');
  const bId = `stok_uyari_${temizMutfak}_${temizYemek || 'genel'}`;
  const simdi = new Date().toISOString();

  await belgeKaydet('sistem_bildirimleri', bId, {
    id: bId,
    baslik: p.islemTipi === 'giris' ? 'Şube Stok Girişi Yapıldı' : 'Şube Stok Güncellendi',
    mesaj: MUTFAK_STOK_UYARI_MESAJI,
    aktif: 1,
    hedef_rol: 'mutfak',
    hedef_id: mutfakId,
    sube_id: String(p.subeId || '').trim(),
    ...(yemekId ? { yemek_id: yemekId } : {}),
    ...(p.urunAdi ? { urun_adi: p.urunAdi.trim() } : {}),
    yeni_stok_adedi: p.yeniStokAdedi,
    tiklama_eylemi: 'mutfak_stoklari',
    olusturma_tarihi: simdi,
    guncelleme_tarihi: simdi,
  });
}

export function mutfakStokUyarilariniCoz(
  liste: Array<SistemBildirimiHam & { yemek_id?: string }>
): MutfakStokUyariHaritasi {
  const mutfakUyarilari: Record<string, string> = {};
  const yemekUyarilari: Record<string, string> = {};
  const simdiMs = Date.now();

  for (const b of liste || []) {
    if (!(Number(b.aktif) === 1 || b.aktif === true)) continue;
    if (bildirimSuresiGecmisMi(b, simdiMs)) continue;
    const hRol = String(b.hedef_rol || '').trim().toLowerCase();
    const hId = String(b.hedef_id || '').trim();
    const eylem = String(b.tiklama_eylemi || '').trim().toLowerCase();
    if (hRol !== 'mutfak' || !hId || (eylem && eylem !== 'mutfak_stoklari')) continue;

    const mesaj = String(b.mesaj || MUTFAK_STOK_UYARI_MESAJI).trim();
    mutfakUyarilari[hId] = mesaj;
    const yemekId = String(b.yemek_id || '').trim();
    if (yemekId) yemekUyarilari[`${hId}__${yemekId}`] = mesaj;
  }
  return { mutfakUyarilari, yemekUyarilari };
}
