import { girisDenemeSayaciniSifirla } from '@/src/MalzemeCekmeceleri/Dogrulama/girisGuvenligi';
import {
  YETKILI_SUBE_ROLLERI,
  YETKISIZ_GIRIS_MESAJI,
  kullaniciOnayliMi,
  subeMuduruRoluGecerliMi,
  yetkiliSubeKullanicisiMi,
} from './yetkiSabitleri';
import { sadeceSubeMuduruBelgesiGetir, subeKullaniciBelgeIdOlustur } from './subeMuduruSorgulayici';
import { kullaniciGuvenlikSorusuGetir, sifreSifirlaGuvenlikSorusuIle } from './sifreKurtarmaServisi';
import {
  GirisDogrulamaSonucu,
  GirisGuvenlikKontrolu,
  basarisizHataMesajiOlustur,
  girisOnDogrulamaYap,
} from './girisOnKontrol';

export {
  YETKILI_SUBE_ROLLERI,
  YETKISIZ_GIRIS_MESAJI,
  kullaniciOnayliMi,
  subeMuduruRoluGecerliMi,
  yetkiliSubeKullanicisiMi,
  subeKullaniciBelgeIdOlustur,
  kullaniciGuvenlikSorusuGetir,
  sifreSifirlaGuvenlikSorusuIle,
};
export type { GirisDogrulamaSonucu, GirisGuvenlikKontrolu };

export async function veritabanindanKullaniciGirisYaptir(
  telefon: string,
  sifre: string,
  guvenlik?: GirisGuvenlikKontrolu
): Promise<GirisDogrulamaSonucu> {
  const onHata = girisOnDogrulamaYap(telefon, sifre, guvenlik);
  if (onHata) return onHata;

  try {
    const kayit = await sadeceSubeMuduruBelgesiGetir(telefon);
    if (!kayit) return basarisizHataMesajiOlustur('Telefon numarası veya şifre hatalı.');
    const { belgeId, kullanici: bulunan } = kayit;

    if (!subeMuduruRoluGecerliMi(bulunan.rol)) return basarisizHataMesajiOlustur(YETKISIZ_GIRIS_MESAJI);
    if (!kullaniciOnayliMi(bulunan)) {
      return basarisizHataMesajiOlustur('Hesabınız henüz Süper Admin tarafından onaylanmamış veya askıya alınmıştır.');
    }

    const kayitliSifre = String(bulunan.sifre ?? bulunan.parola ?? '').trim();
    if (!kayitliSifre || kayitliSifre !== sifre.trim()) {
      return basarisizHataMesajiOlustur('Telefon numarası veya şifre hatalı.');
    }

    girisDenemeSayaciniSifirla();
    const { sifre: _s, parola: _p, guvenlik_cevabi: _c, ...oturumKullanicisi } = bulunan;
    return { kullanici: { ...oturumKullanicisi, id: belgeId, kimlik: bulunan.kimlik || belgeId } };
  } catch (hata) {
    console.warn('Firebase kullanıcı giriş okuma hatası:', hata);
    return { kullanici: null, hata: 'Bağlantı veya yetki doğrulaması sırasında bir sorun oluştu.' };
  }
}
