import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { belgeKaydet, subeKoleksiyonuGetir } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { YemekTipi } from '@/src/veritabani/VeriTipleri';
import { mutfagaStokUyariBildirimiGonder } from './subeStokUyariServisi';

export interface SubeStokYazmaParam {
  subeId: string; tedarikciId: string; tedarikciAdi: string; yemek: YemekTipi | null;
  urunAdi: string; urunAciklama: string; urunKategori: string; urunGorselUrl: string;
  teslimAdedi: number; birimAlisFiyati: number; satisFiyati: number; mevcutSubeUrunleri: SubeUrunu[];
}

export async function subeStokBelgesiYazVeyaArtir(p: SubeStokYazmaParam): Promise<string> {
  const yemekId = p.yemek?.id?.trim() || '';
  const mutfakId = (p.tedarikciId || p.yemek?.mutfak_id || '').trim();
  let liste = p.mevcutSubeUrunleri.filter((u) => u.sube_id === p.subeId);
  try {
    const canli = await subeKoleksiyonuGetir<SubeUrunu>('sube_stoklari', p.subeId);
    if (canli.length > 0) liste = canli.filter((u) => u.sube_id === p.subeId);
  } catch {}

  const normAd = p.urunAdi.toLocaleLowerCase('tr');
  const mevcut = liste.find(
    (u) => u.sube_id === p.subeId && ((yemekId && u.yemek_id === yemekId) || (u.ad && u.ad.trim().toLocaleLowerCase('tr') === normAd))
  );
  if (mevcut?.id) {
    const yeniStok = (Number(mevcut.stok_adedi) || 0) + p.teslimAdedi;
    const ok = await belgeKaydet('sube_stoklari', mevcut.id, {
      id: mevcut.id, sube_id: p.subeId, stok_adedi: yeniStok,
      gunluk_gelen_adet: (Number(mevcut.gunluk_gelen_adet) || 0) + p.teslimAdedi,
      alis_fiyati: p.birimAlisFiyati, fiyat: p.satisFiyati, tedarikci_id: p.tedarikciId,
      tedarikci_adi: p.tedarikciAdi, hazir_mi: true, gunluk_taze_mi: true,
      ...(yemekId ? { yemek_id: yemekId } : {}),
      ...(!mevcut.aciklama && p.urunAciklama ? { aciklama: p.urunAciklama } : {}),
      ...(!mevcut.kategori && p.urunKategori ? { kategori: p.urunKategori } : {}),
      ...(!mevcut.gorsel_url && p.urunGorselUrl ? { gorsel_url: p.urunGorselUrl } : {}),
    });
    if (!ok) throw new Error('Şube stoğu güncellenemedi.');
    if (mutfakId) {
      await mutfagaStokUyariBildirimiGonder({
        mutfakId, subeId: p.subeId, yemekId: yemekId || mevcut.yemek_id,
        urunAdi: p.urunAdi, yeniStokAdedi: yeniStok, islemTipi: 'guncelleme',
      }).catch(() => {});
    }
    return mevcut.id;
  }

  const temizSube = p.subeId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!temizSube) throw new Error('Geçerli bir aktif şube kimliği bulunamadı.');
  const hedefId = `sube_stok_${temizSube}_${yemekId ? yemekId.replace(/[^a-zA-Z0-9_-]/g, '') : `ozel_${Date.now()}`}`;
  const yeni: SubeUrunu = {
    id: hedefId, sube_id: p.subeId, yemek_id: yemekId, ad: p.urunAdi, aciklama: p.urunAciklama,
    fiyat: p.satisFiyati, gorsel_url: p.urunGorselUrl, stok_adedi: p.teslimAdedi,
    kategori: p.urunKategori, marka: 'Afyon Ev Lezzetleri', hazir_mi: true, gunluk_taze_mi: true,
    tedarikci_id: p.tedarikciId, tedarikci_adi: p.tedarikciAdi, alis_fiyati: p.birimAlisFiyati,
    gunluk_gelen_adet: p.teslimAdedi, satilan_adet: 0,
  };
  const ok = await belgeKaydet('sube_stoklari', hedefId, yeni);
  if (!ok) throw new Error('Şube stoğu oluşturulamadı.');
  if (mutfakId) {
    await mutfagaStokUyariBildirimiGonder({
      mutfakId, subeId: p.subeId, yemekId,
      urunAdi: p.urunAdi, yeniStokAdedi: p.teslimAdedi, islemTipi: 'giris',
    }).catch(() => {});
  }
  return hedefId;
}
