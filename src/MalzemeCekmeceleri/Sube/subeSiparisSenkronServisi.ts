import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { mariaDbBelgeGetir, mariaDbBelgeKaydet } from '@/src/veritabani/mariaDbApiIstemcisi';

export function durumMetinleriniBelirle(yeniDurum: SubeSiparisi['durum']): { asama: string; durumAciklamasi: string } {
  switch (yeniDurum) {
    case 'hazirlaniyor': return { asama: 'ocakta', durumAciklamasi: 'Şube siparişiniz alındı, tezgahta hazırlanıyor.' };
    case 'teslime_hazir': return { asama: 'hazir', durumAciklamasi: 'Siparişiniz paketlendi, şubeden teslime hazır.' };
    case 'yolda':
    case 'kuryede':
    case 'kurye_yolda':
    case 'kurye_teslim_aldi':
    case 'kuryeye_teslim_edildi':
      return { asama: 'yolda', durumAciklamasi: 'Siparişiniz kurye ile teslimat için yola çıktı.' };
    case 'teslim_edildi': return { asama: 'teslim_edildi', durumAciklamasi: 'Şube siparişiniz teslim edildi. Afiyet olsun!' };
    case 'iptal': return { asama: 'iptal', durumAciklamasi: 'Şube siparişiniz iptal edildi.' };
    default: return { asama: 'isleniyor', durumAciklamasi: 'Sipariş durumu güncellendi.' };
  }
}

export async function anaSiparisDurumunuSenkronizeEt(
  siparisId: string,
  yeniDurum: SubeSiparisi['durum'],
  kuryeId?: string
): Promise<boolean> {
  if (!yetkiliYazmaIzniniDogrula().yetkili || !siparisId) return false;
  try {
    const mevcut = await mariaDbBelgeGetir<Record<string, unknown>>('siparisler', siparisId);
    if (!mevcut) return false;
    const { asama, durumAciklamasi } = durumMetinleriniBelirle(yeniDurum);
    const simdikiZaman = new Date().toISOString();
    const guncelleme: Record<string, unknown> = {
      durum: yeniDurum, asama, durum_aciklamasi: durumAciklamasi, guncellenme_tarihi: simdikiZaman,
      ...(kuryeId ? { kurye_id: kuryeId } : {}),
    };
    if (yeniDurum === 'teslim_edildi') guncelleme.teslim_tarihi = simdikiZaman;
    else if (yeniDurum === 'iptal') guncelleme.iptal_tarihi = simdikiZaman;
    return await mariaDbBelgeKaydet('siparisler', siparisId, guncelleme, true);
  } catch (hata) {
    console.warn('MariaDB ana sipariş senkronizasyon uyarısı:', hata);
    return false;
  }
}
