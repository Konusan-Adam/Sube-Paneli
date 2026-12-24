import { TedarikciHakedis, SubeUrunu, SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { YemekTipi } from '@/src/veritabani/VeriTipleri';
import { veritabaniHatasiniTurkcelestir } from '@/src/veritabani/veritabaniHataMesaji';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { onayliMutfaklariGetir, mutfakYemekleriniGetir } from './tedarikMutfakSorguServisi';
import { subeStokBelgesiYazVeyaArtir } from './tedarikStokYazmaServisi';
import { tedarikciHakedisKaydet, tedarikciHakedisleriGetir, tedarikciHakedisleriniCanliDinle, tedarikciHakedisDurumuGuncelle } from './tedarikHakedisServisi';

export { onayliMutfaklariGetir, mutfakYemekleriniGetir, tedarikciHakedisKaydet, tedarikciHakedisleriGetir, tedarikciHakedisleriniCanliDinle, tedarikciHakedisDurumuGuncelle };

export interface TedarikTeslimatGirdisi {
  subeId: string; subeAdi: string; tedarikciId: string; tedarikciAdi: string; eposta?: string;
  yemek: YemekTipi | null; ozelUrunAdi?: string; ozelUrunKategorisi?: string;
  mevcutSubeUrunleri: SubeUrunu[]; teslimAdedi: number; birimAlisFiyati: number; satisFiyati: number;
}
export interface TedarikTeslimatSonucu { basarili: boolean; stokEklendi?: boolean; hata?: string; urunId?: string; }

export async function subeTedarikTeslimatiOnaylaVeKaydet(girdi: TedarikTeslimatGirdisi): Promise<TedarikTeslimatSonucu> {
  const yetki = yetkiliYazmaIzniniDogrula(girdi.subeId);
  if (!yetki.yetkili) return { basarili: false, hata: yetki.hata || 'Bu işlem için yetkiniz yok.' };

  const subeId = girdi.subeId.trim(), subeAdi = girdi.subeAdi.trim(), tedarikciId = girdi.tedarikciId.trim(), tedarikciAdi = girdi.tedarikciAdi.trim();
  const urunAdi = (girdi.yemek?.baslik || girdi.ozelUrunAdi || '').trim().slice(0, 80);
  const teslimAdedi = Math.floor(Number(girdi.teslimAdedi) || 0), birimAlisFiyati = Number(girdi.birimAlisFiyati) || 0, satisFiyati = Number(girdi.satisFiyati) || 0;
  if (!subeId || !tedarikciId || !tedarikciAdi) return { basarili: false, hata: 'Lütfen onaylı bir mutfak / tedarikçi seçiniz.' };
  if (!urunAdi) return { basarili: false, hata: 'Lütfen teslim alınan ürünü seçiniz veya ürün adını yazınız.' };
  if (teslimAdedi < 1 || teslimAdedi > 10000) return { basarili: false, hata: 'Teslim adedi 1 ile 10.000 arasında olmalıdır.' };
  if (birimAlisFiyati <= 0 || satisFiyati <= 0 || birimAlisFiyati > 50000 || satisFiyati > 50000) return { basarili: false, hata: 'Alış ve satış fiyatları 0 ile 50.000 ₺ arasında olmalıdır.' };
  if (satisFiyati < birimAlisFiyati) return { basarili: false, hata: 'Şube satış fiyatı, birim alış maliyetinden düşük olamaz.' };

  let hedefUrunId = '';
  try {
    hedefUrunId = await subeStokBelgesiYazVeyaArtir({ subeId, tedarikciId, tedarikciAdi, yemek: girdi.yemek, urunAdi, urunAciklama: (girdi.yemek?.aciklama || '').trim(), urunKategori: (girdi.yemek?.kategori || girdi.ozelUrunKategorisi || 'Ev Yemekleri').trim(), urunGorselUrl: (girdi.yemek?.gorsel_url || '').trim(), teslimAdedi, birimAlisFiyati, satisFiyati, mevcutSubeUrunleri: girdi.mevcutSubeUrunleri });
  } catch (stokHata) {
    return { basarili: false, stokEklendi: false, hata: veritabaniHatasiniTurkcelestir(stokHata, 'Ürün şube stoğuna kaydedilemedi. Lütfen veritabanı yetkilerini kontrol edin.') };
  }

  try {
    const temizEposta = String(girdi.eposta || '').trim();
    await tedarikciHakedisKaydet({ id: `tedarik-${Date.now()}`, sube_id: subeId, sube_adi: subeAdi, tedarikci_id: tedarikciId, tedarikci_adi: tedarikciAdi, ...(temizEposta ? { eposta: temizEposta } : {}), urun_id: hedefUrunId, urun_adi: urunAdi, teslim_adedi: teslimAdedi, satilan_adet: 0, birim_alis_fiyati: birimAlisFiyati, toplam_hakedis: Number((teslimAdedi * birimAlisFiyati).toFixed(2)), durum: 'beklemede', tarih: new Date().toISOString() });
    return { basarili: true, stokEklendi: true, urunId: hedefUrunId };
  } catch {
    return { basarili: false, stokEklendi: true, urunId: hedefUrunId, hata: 'Ürün şube stoğuna eklendi ancak tedarikçi hak edişi kaydedilirken yetki veya bağlantı sorunu oluştu.' };
  }
}

export function subeGunlukRaporHesapla(_u: SubeUrunu[], hakedisler: TedarikciHakedis[], siparisler: SubeSiparisi[]) {
  const tamamlanan = siparisler.filter((s) => s.durum === 'teslim_edildi');
  const toplamCiro = tamamlanan.reduce((t, s) => t + (s.toplam_tutar || 0), 0);
  const toplamTedarikciMaliyeti = hakedisler.reduce((t, h) => t + (h.toplam_hakedis || 0), 0);
  return { toplamCiro, toplamTedarikciMaliyeti, netSubeKari: Math.max(0, toplamCiro - toplamTedarikciMaliyeti), toplamTeslimat: tamamlanan.length, bekleyenHakedis: hakedisler.filter((h) => h.durum === 'beklemede').length };
}
