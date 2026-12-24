import { SubeSiparisi, SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { belgeGetir, belgeKaydet, subeKoleksiyonuGetir } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { AlanHatasi } from '@/src/veritabani/veritabaniHataMesaji';

export interface IadeStokKalemi {
  urunId: string;
  adet: number;
}

export async function subeStokKimlikHaritasiniHazirla(subeId: string): Promise<Map<string, string>> {
  const eslesme = new Map<string, string>();
  try {
    const subeUrunleri = await subeKoleksiyonuGetir<SubeUrunu>('sube_stoklari', subeId);
    for (const urun of subeUrunleri) {
      if (urun.sube_id !== subeId) continue;
      if (urun.id) eslesme.set(urun.id, urun.id);
      if (urun.yemek_id) eslesme.set(urun.yemek_id, urun.id);
      if (urun.ad) eslesme.set(`ad:${urun.ad.trim().toLowerCase()}`, urun.id);
    }
  } catch {}
  return eslesme;
}

export async function atomikSubeSiparisiIptalEt(
  siparisId: string,
  subeId: string,
  stokKimlikHaritasi: Map<string, string>,
  iadeIsaretiYaz: boolean
): Promise<{ siparis: SubeSiparisi; iadeKalemleri: IadeStokKalemi[] }> {
  const siparisData = await belgeGetir<SubeSiparisi>('sube_siparisleri', siparisId);
  if (!siparisData) throw new AlanHatasi('Sipariş belgesi bulunamadı.');
  if (siparisData.sube_id !== subeId) throw new AlanHatasi('Bu siparişe müdahale yetkiniz yok.');
  if (siparisData.durum === 'teslim_edildi') throw new AlanHatasi('Teslim edilmiş sipariş iptal edilemez.');
  if (siparisData.durum === 'iptal') throw new AlanHatasi('Bu sipariş zaten iptal edilmiş.');

  const kalemler = !siparisData.stok_iade_edildi_mi && Array.isArray(siparisData.urunler)
    ? siparisData.urunler.filter((u) => u && (u.urun_id || u.ad) && Number(u.adet) > 0) : [];
  const stokToplanan = new Map<string, number>();
  for (const k of kalemler) {
    const hamId = k.urun_id ? String(k.urun_id).trim() : '';
    const adKey = k.ad ? `ad:${k.ad.trim().toLowerCase()}` : '';
    const urunId = (hamId && stokKimlikHaritasiCoz(stokKimlikHaritasi, hamId, adKey)) || hamId;
    if (urunId) stokToplanan.set(urunId, (stokToplanan.get(urunId) || 0) + (Number(k.adet) || 0));
  }

  const simdi = new Date().toISOString();
  const guncel: Record<string, unknown> = {
    id: siparisId,
    sube_id: subeId,
    durum: 'iptal',
    asama: 'iptal',
    durum_aciklamasi: 'Şube siparişiniz iptal edildi.',
    iptal_tarihi: simdi,
    guncellenme_tarihi: simdi,
    ...(iadeIsaretiYaz ? { stok_iade_edildi_mi: true } : {}),
  };
  const ok = await belgeKaydet('sube_siparisleri', siparisId, guncel);
  if (!ok) throw new AlanHatasi('Sipariş iptal durumu veritabanına kaydedilemedi.');
  const iadeKalemleri = Array.from(stokToplanan.entries()).map(([urunId, adet]) => ({ urunId, adet }));
  return {
    siparis: {
      ...siparisData,
      id: siparisId,
      sube_id: subeId,
      durum: 'iptal',
      asama: 'iptal',
      durum_aciklamasi: 'Şube siparişiniz iptal edildi.',
      iptal_tarihi: simdi,
      guncellenme_tarihi: simdi,
      stok_iade_edildi_mi: iadeIsaretiYaz ? true : siparisData.stok_iade_edildi_mi,
    },
    iadeKalemleri,
  };
}

function stokKimlikHaritasiCoz(harita: Map<string, string>, hamId: string, adKey: string): string {
  return (hamId && harita.get(hamId)) || (adKey && harita.get(adKey)) || '';
}
