import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { telefonGecerliMi } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';
import {
  basarisizGirisDenemesiKaydet,
  botTuzagiTetiklendiMi,
  formAcilisSuresiGecerliMi,
  girisKilitDurumunuAl,
} from '@/src/MalzemeCekmeceleri/Dogrulama/girisGuvenligi';

export interface GirisGuvenlikKontrolu {
  tuzakDegeri?: string;
  formAcilisZamani?: number;
}

export interface GirisDogrulamaSonucu {
  kullanici: Kullanici | null;
  hata?: string;
  kalanKilitSaniyesi?: number;
}

export function basarisizHataMesajiOlustur(temelMesaj: string): GirisDogrulamaSonucu {
  const durum = basarisizGirisDenemesiKaydet();
  if (durum.kilitliMi) {
    return { kullanici: null, kalanKilitSaniyesi: durum.kalanSaniye, hata: `Çok fazla başarısız giriş denemesi. Güvenlik nedeniyle ${durum.kalanSaniye} saniye bekleyiniz.` };
  }
  return { kullanici: null, hata: durum.kalanDeneme <= 2 ? `${temelMesaj} (Kalan deneme hakkı: ${durum.kalanDeneme})` : temelMesaj };
}

export function girisOnDogrulamaYap(telefon: string, sifre: string, guvenlik?: GirisGuvenlikKontrolu): GirisDogrulamaSonucu | null {
  const kilit = girisKilitDurumunuAl();
  if (kilit.kilitliMi) {
    return { kullanici: null, kalanKilitSaniyesi: kilit.kalanSaniye, hata: `Çok fazla başarısız giriş denemesi. Güvenlik nedeniyle ${kilit.kalanSaniye} saniye bekleyiniz.` };
  }
  if (guvenlik?.tuzakDegeri !== undefined && botTuzagiTetiklendiMi(guvenlik.tuzakDegeri)) {
    return basarisizHataMesajiOlustur('Güvenlik doğrulaması başarısız oldu.');
  }
  if (guvenlik?.formAcilisZamani !== undefined && !formAcilisSuresiGecerliMi(guvenlik.formAcilisZamani)) {
    return basarisizHataMesajiOlustur('Lütfen formu çok hızlı göndermeyin; birkaç saniye bekleyip tekrar deneyin.');
  }
  const tel = telefonGecerliMi(telefon);
  if (!tel.gecerli) return basarisizHataMesajiOlustur(tel.hata || 'Geçersiz telefon numarası.');
  if (!sifre.trim()) return basarisizHataMesajiOlustur('Lütfen şifrenizi giriniz.');
  if (!canliFirebaseAktifMi()) return { kullanici: null, hata: 'Veritabanı bağlantısı aktif değil.' };
  return null;
}
