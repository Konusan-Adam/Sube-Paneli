import { mariaDbBelgeGetir } from '@/src/veritabani/mariaDbApiIstemcisi';
import { akilliPollingBaslat } from '@/src/veritabani/mariaDbDinlemeServisi';
import { SistemDurumu, SistemDurumuHam, VARSAYILAN_BAKIM_DURUMU } from '@/src/veritabani/sistemDurumTipleri';

const SISTEM_DURUMU_ARALIK_MS = 10_000;

function bakimModuAcikMi(deger: SistemDurumuHam['bakim_modu_aktif']): boolean {
  if (deger === true || deger === 1) return true;
  if (typeof deger === 'string') {
    const temiz = deger.trim().toLowerCase();
    return temiz === 'true' || temiz === '1';
  }
  return false;
}

export function sistemDurumuNormallestir(ham: SistemDurumuHam | null | undefined): SistemDurumu {
  if (!ham) return VARSAYILAN_BAKIM_DURUMU;
  return {
    bakimModuAktif: bakimModuAcikMi(ham.bakim_modu_aktif),
    baslik: String(ham.baslik || '').trim() || VARSAYILAN_BAKIM_DURUMU.baslik,
    mesaj: String(ham.mesaj || '').trim() || VARSAYILAN_BAKIM_DURUMU.mesaj,
    tahminiSure: String(ham.tahmini_sure || '').trim(),
    guncellenmeTarihi: String(ham.guncellenme_tarihi || '').trim(),
  };
}

export async function sistemDurumuGetir(): Promise<SistemDurumu> {
  const kayit = await mariaDbBelgeGetir<SistemDurumuHam>('genel_ayarlar', 'sistem_durumu');
  return sistemDurumuNormallestir(kayit);
}

export function sistemDurumuCanliDinle(onGuncelle: (durum: SistemDurumu) => void): () => void {
  let iptal = false;
  return akilliPollingBaslat(
    'genel_ayarlar',
    async () => {
      try {
        const durum = await sistemDurumuGetir();
        if (!iptal) onGuncelle(durum);
      } catch {
        // Anlik ag kesintisinde kullaniciyi bakim ekranina kilitleme.
      }
    },
    SISTEM_DURUMU_ARALIK_MS,
    false
  );
}
