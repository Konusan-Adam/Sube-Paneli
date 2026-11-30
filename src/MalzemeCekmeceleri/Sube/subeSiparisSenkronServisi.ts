import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';

function durumMetinleriniBelirle(yeniDurum: SubeSiparisi['durum']): { asama: string; durumAciklamasi: string } {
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
  yeniDurum: SubeSiparisi['durum']
): Promise<boolean> {
  if (!yetkiliYazmaIzniniDogrula().yetkili || !canliFirebaseAktifMi() || !siparisId) return false;
  try {
    const anaSiparisRef = doc(firebaseVeritabani, 'siparisler', siparisId);
    const anaSnap = await getDoc(anaSiparisRef);
    if (!anaSnap.exists()) return false;
    const { asama, durumAciklamasi } = durumMetinleriniBelirle(yeniDurum);
    const simdikiZaman = new Date().toISOString();
    const guncelleme: Record<string, any> = {
      durum: yeniDurum, asama, durum_aciklamasi: durumAciklamasi, guncellenme_tarihi: simdikiZaman,
    };
    if (yeniDurum === 'teslim_edildi') guncelleme.teslim_tarihi = simdikiZaman;
    else if (yeniDurum === 'iptal') guncelleme.iptal_tarihi = simdikiZaman;
    await updateDoc(anaSiparisRef, guncelleme);
    return true;
  } catch (hata) {
    console.warn('Ana sipariş koleksiyonu senkronizasyon uyarısı:', hata);
    return false;
  }
}
