import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { belgeGetir, mariaDbSorgula } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { telefonuStandartlastir } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';
import { YETKILI_SUBE_ROLLERI } from './yetkiSabitleri';
import { telefonStandartCekirdek } from './telefonYardimcisi';

export type GuvenlikliKullanici = Kullanici & {
  sifre?: string | number;
  parola?: string | number;
  guvenlik_sorusu?: string;
  guvenlik_cevabi?: string;
};

export function subeKullaniciBelgeIdOlustur(
  telefon: string,
  rol: (typeof YETKILI_SUBE_ROLLERI)[number] = 'sube_muduru'
): string {
  return `${telefonuStandartlastir(telefon)}_${rol}`;
}

export async function sadeceSubeMuduruBelgesiGetir(
  telefon: string
): Promise<{ belgeId: string; kullanici: GuvenlikliKullanici } | null> {
  const standart05 = telefonuStandartlastir(telefon);
  const cekirdek10 = telefonStandartCekirdek(telefon);
  if (!standart05 || standart05.length !== 11 || !cekirdek10) return null;

  const adaylar = YETKILI_SUBE_ROLLERI.flatMap((rol) => [`${standart05}_${rol}`, `${cekirdek10}_${rol}`]);
  for (const belgeId of adaylar) {
    const kayit = await belgeGetir<GuvenlikliKullanici>('kullanicilar', belgeId);
    if (kayit) return { belgeId, kullanici: kayit };
  }

  try {
    const kayitlar = await mariaDbSorgula<GuvenlikliKullanici>({
      koleksiyon: 'kullanicilar',
      alan: 'rol',
      degerler: [...YETKILI_SUBE_ROLLERI],
      maks: 100,
    });
    for (const veri of kayitlar) {
      if (telefonStandartCekirdek(veri.telefon || '') === cekirdek10) {
        const belgeId = String(veri.id || veri.kimlik || '').trim();
        if (belgeId) return { belgeId, kullanici: { ...veri, id: belgeId } };
      }
    }
  } catch (sorguHatasi) {
    console.warn('Şube yöneticisi rol sorgusu uyarısı:', sorguHatasi);
  }
  return null;
}
