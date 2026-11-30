import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { telefonGecerliMi } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';
import { subeMuduruRoluGecerliMi, yetkiliSubeKullanicisiMi } from './yetkiSabitleri';
import { sadeceSubeMuduruBelgesiGetir } from './subeMuduruSorgulayici';

export async function kullaniciGuvenlikSorusuGetir(
  telefon: string
): Promise<{ kimlik: string; soru: string } | null> {
  if (!telefonGecerliMi(telefon).gecerli || !canliFirebaseAktifMi()) return null;
  try {
    const kayit = await sadeceSubeMuduruBelgesiGetir(telefon);
    if (!kayit || !yetkiliSubeKullanicisiMi(kayit.kullanici)) return null;
    if (kayit.kullanici.guvenlik_sorusu?.trim()) {
      return { kimlik: kayit.belgeId, soru: kayit.kullanici.guvenlik_sorusu.trim() };
    }
  } catch (hata) {
    console.warn('Güvenlik sorusu getirme hatası:', hata);
  }
  return null;
}

export async function sifreSifirlaGuvenlikSorusuIle(
  telefon: string,
  cevap: string,
  yeniSifre: string
): Promise<boolean> {
  if (!telefonGecerliMi(telefon).gecerli || !cevap.trim() || yeniSifre.trim().length < 4 || !canliFirebaseAktifMi()) {
    return false;
  }
  try {
    const kayit = await sadeceSubeMuduruBelgesiGetir(telefon);
    if (!kayit || !subeMuduruRoluGecerliMi(kayit.kullanici.rol)) return false;
    if (kayit.kullanici.guvenlik_cevabi?.trim().toLowerCase() === cevap.trim().toLowerCase()) {
      return await belgeKaydet('kullanicilar', kayit.belgeId, { sifre: yeniSifre.trim() });
    }
  } catch (hata) {
    console.warn('Şifre sıfırlama hatası:', hata);
  }
  return false;
}
