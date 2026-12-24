import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { belgeGetir, mariaDbBelgeKaydetDetayli } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { siparisMaliAlanlariniHazirla } from './siparisMaliAlanYardimcisi';

export async function tamamlananSiparisiMariaDbArsivle(
  siparisId: string,
  yeniDurum: 'teslim_edildi' | 'iptal',
  mevcutSubeSiparisi?: Partial<SubeSiparisi> | null
): Promise<boolean> {
  if (!siparisId) return false;
  try {
    const [subeKaydi, anaKayit] = await Promise.all([
      mevcutSubeSiparisi ? Promise.resolve(mevcutSubeSiparisi) : belgeGetir<SubeSiparisi>('sube_siparisleri', siparisId),
      belgeGetir<Record<string, unknown>>('siparisler', siparisId),
    ]);
    const simdikiZaman = new Date().toISOString();
    const durumDegeri = yeniDurum === 'iptal' ? 'iptal' : 'teslim_edildi';
    const arsivDurumu = yeniDurum === 'iptal' ? 'iptal_edildi' : 'teslim_edildi';
    const maliTemel = siparisMaliAlanlariniHazirla({ ...(anaKayit || {}), ...(subeKaydi || {}) });

    const birlesik: Record<string, unknown> = {
      ...maliTemel,
      id: siparisId,
      durum: durumDegeri,
      asama: durumDegeri,
      arsiv_durumu: arsivDurumu,
      arsiv_kaynagi: 'sube_paneli',
      guncellenme_tarihi: simdikiZaman,
      arsivlenme_tarihi: simdikiZaman,
      ...(yeniDurum === 'teslim_edildi' ? { teslim_tarihi: subeKaydi?.teslim_tarihi || (anaKayit?.teslim_tarihi as string) || simdikiZaman } : {}),
      ...(yeniDurum === 'iptal' ? { iptal_tarihi: subeKaydi?.iptal_tarihi || (anaKayit?.iptal_tarihi as string) || simdikiZaman } : {}),
    };
    const yanit = await mariaDbBelgeKaydetDetayli('tamamlanan_siparisler', siparisId, birlesik, true);
    if (yanit.durum !== 'basarili') {
      console.warn('MariaDB tamamlanan_siparisler arşivleme başarısız:', yanit);
      return false;
    }
    return true;
  } catch (hata) {
    console.warn('Tamamlanan sipariş MariaDB arşivleme hatası:', hata);
    return false;
  }
}
