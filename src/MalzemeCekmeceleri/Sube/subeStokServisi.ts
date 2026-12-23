import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { belgeKaydet } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { veritabaniHatasiniTurkcelestir } from '@/src/veritabani/veritabaniHataMesaji';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { mutfagaStokUyariBildirimiGonder } from './subeStokUyariServisi';

export interface StokGuncellemeSonucu {
  basarili: boolean;
  hataMesaji?: string;
}

export async function subeUrunStokGuncelle(
  subeId: string,
  urun: SubeUrunu,
  miktarDegisimi: number
): Promise<StokGuncellemeSonucu> {
  const yetki = yetkiliYazmaIzniniDogrula(subeId);
  if (!yetki.yetkili) {
    return {
      basarili: false,
      hataMesaji: yetki.hata || 'Bu işlem için yetkiniz yok.',
    };
  }
  if (urun.sube_id !== subeId) {
    return { basarili: false, hataMesaji: 'Seçili şube ile ürün eşleşmiyor.' };
  }

  const yeniStok = Math.max(0, urun.stok_adedi + miktarDegisimi);
  if (yeniStok === urun.stok_adedi) return { basarili: true };

  try {
    const ok = await belgeKaydet('sube_stoklari', urun.id, { stok_adedi: yeniStok, sube_id: subeId });
    if (!ok) {
      return {
        basarili: false,
        hataMesaji: 'Stok güncellenemedi. Veritabanı bağlantısını kontrol edin.',
      };
    }
    if (urun.tedarikci_id) {
      await mutfagaStokUyariBildirimiGonder({
        mutfakId: urun.tedarikci_id,
        subeId,
        yemekId: urun.yemek_id,
        urunAdi: urun.ad,
        yeniStokAdedi: yeniStok,
        islemTipi: 'guncelleme',
      }).catch(() => {});
    }
    return { basarili: true };
  } catch (err) {
    console.warn('Stok güncellenemedi:', err);
    return {
      basarili: false,
      hataMesaji: veritabaniHatasiniTurkcelestir(err, 'Stok güncellenemedi.'),
    };
  }
}
