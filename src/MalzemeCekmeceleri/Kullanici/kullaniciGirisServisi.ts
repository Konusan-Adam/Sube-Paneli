import { collection, getDocs, query, where } from 'firebase/firestore';
import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeGetir, belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { telefonGecerliMi, telefonuStandartlastir } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';
import {
  basarisizGirisDenemesiKaydet,
  botTuzagiTetiklendiMi,
  formAcilisSuresiGecerliMi,
  girisDenemeSayaciniSifirla,
  girisKilitDurumunuAl,
} from '@/src/MalzemeCekmeceleri/Dogrulama/girisGuvenligi';
import {
  YETKILI_SUBE_ROLLERI,
  YETKISIZ_GIRIS_MESAJI,
  kullaniciOnayliMi,
  subeMuduruRoluGecerliMi,
  yetkiliSubeKullanicisiMi,
} from './oturumYetkiKoruyucu';
import { telefonStandartCekirdek } from './telefonYardimcisi';

export {
  YETKILI_SUBE_ROLLERI,
  YETKISIZ_GIRIS_MESAJI,
  kullaniciOnayliMi,
  subeMuduruRoluGecerliMi,
  yetkiliSubeKullanicisiMi,
};

type GuvenlikliKullanici = Kullanici & {
  sifre?: string | number;
  parola?: string | number;
  guvenlik_sorusu?: string;
  guvenlik_cevabi?: string;
};

export interface GirisGuvenlikKontrolu {
  tuzakDegeri?: string;
  formAcilisZamani?: number;
}

export function subeKullaniciBelgeIdOlustur(
  telefon: string,
  rol: (typeof YETKILI_SUBE_ROLLERI)[number] = 'sube_muduru'
): string {
  const standart05 = telefonuStandartlastir(telefon);
  return `${standart05}_${rol}`;
}

async function sadeceSubeMuduruBelgesiGetir(
  telefon: string
): Promise<{ belgeId: string; kullanici: GuvenlikliKullanici } | null> {
  const standart05 = telefonuStandartlastir(telefon);
  const cekirdek10 = telefonStandartCekirdek(telefon);
  if (!standart05 || standart05.length !== 11 || !cekirdek10) return null;

  // 1. Önce bileşik doküman anahtarlarını doğrudan kontrol et
  const adayBelgeIdleri: string[] = [];
  for (const rol of YETKILI_SUBE_ROLLERI) {
    adayBelgeIdleri.push(`${standart05}_${rol}`, `${cekirdek10}_${rol}`);
  }

  for (const belgeId of adayBelgeIdleri) {
    const kayit = await belgeGetir<GuvenlikliKullanici>('kullanicilar', belgeId);
    if (kayit) {
      return { belgeId, kullanici: kayit };
    }
  }

  // 2. Bileşik ID ile bulunamazsa yalnızca yetkili şube yöneticisi rollerini sorgula
  try {
    const rolSorgusu = query(
      collection(firebaseVeritabani, 'kullanicilar'),
      where('rol', 'in', [...YETKILI_SUBE_ROLLERI])
    );
    const snap = await getDocs(rolSorgusu);
    for (const d of snap.docs) {
      const veri = d.data() as GuvenlikliKullanici;
      if (telefonStandartCekirdek(veri.telefon || '') === cekirdek10) {
        return {
          belgeId: d.id,
          kullanici: { ...veri, id: d.id },
        };
      }
    }
  } catch (sorguHatasi) {
    console.warn('Şube yöneticisi rol sorgusu uyarısı:', sorguHatasi);
  }

  return null;
}

export interface GirisDogrulamaSonucu {
  kullanici: Kullanici | null;
  hata?: string;
  kalanKilitSaniyesi?: number;
}

function basarisizHataMesajiOlustur(temelMesaj: string): GirisDogrulamaSonucu {
  const durum = basarisizGirisDenemesiKaydet();
  if (durum.kilitliMi) {
    return {
      kullanici: null,
      kalanKilitSaniyesi: durum.kalanSaniye,
      hata: `Çok fazla başarısız giriş denemesi. Güvenlik nedeniyle ${durum.kalanSaniye} saniye bekleyiniz.`,
    };
  }
  return {
    kullanici: null,
    hata:
      durum.kalanDeneme <= 2
        ? `${temelMesaj} (Kalan deneme hakkı: ${durum.kalanDeneme})`
        : temelMesaj,
  };
}

export async function veritabanindanKullaniciGirisYaptir(
  telefon: string,
  sifre: string,
  guvenlik?: GirisGuvenlikKontrolu
): Promise<GirisDogrulamaSonucu> {
  // 1. Hız sınırı / bekleme kilidi kontrolü
  const kilitDurumu = girisKilitDurumunuAl();
  if (kilitDurumu.kilitliMi) {
    return {
      kullanici: null,
      kalanKilitSaniyesi: kilitDurumu.kalanSaniye,
      hata: `Çok fazla başarısız giriş denemesi. Güvenlik nedeniyle ${kilitDurumu.kalanSaniye} saniye bekleyiniz.`,
    };
  }

  // 2. Görünmez bot tuzağı (Honeypot) ve form açılış süresi kontrolü
  if (guvenlik?.tuzakDegeri !== undefined && botTuzagiTetiklendiMi(guvenlik.tuzakDegeri)) {
    return basarisizHataMesajiOlustur('Güvenlik doğrulaması başarısız oldu.');
  }
  if (
    guvenlik?.formAcilisZamani !== undefined &&
    !formAcilisSuresiGecerliMi(guvenlik.formAcilisZamani)
  ) {
    return basarisizHataMesajiOlustur(
      'Lütfen formu çok hızlı göndermeyin; birkaç saniye bekleyip tekrar deneyin.'
    );
  }

  // 3. Telefon ve şifre format doğrulaması
  const dogrulama = telefonGecerliMi(telefon);
  if (!dogrulama.gecerli) {
    return basarisizHataMesajiOlustur(dogrulama.hata || 'Geçersiz telefon numarası.');
  }

  const girilenSifre = sifre.trim();
  if (!girilenSifre) {
    return basarisizHataMesajiOlustur('Lütfen şifrenizi giriniz.');
  }

  if (!canliFirebaseAktifMi()) {
    return { kullanici: null, hata: 'Veritabanı bağlantısı aktif değil.' };
  }

  try {
    const kayit = await sadeceSubeMuduruBelgesiGetir(telefon);
    if (!kayit) {
      return basarisizHataMesajiOlustur('Telefon numarası veya şifre hatalı.');
    }

    const { belgeId, kullanici: bulunan } = kayit;

    // 4. Rol izolasyonu: yalnızca Süper Admin tarafından tanımlı şube yöneticisi / admin rolleri
    if (!subeMuduruRoluGecerliMi(bulunan.rol)) {
      return basarisizHataMesajiOlustur(YETKISIZ_GIRIS_MESAJI);
    }

    // 5. Süper Admin onay ve askı durumu denetimi
    if (!kullaniciOnayliMi(bulunan)) {
      return basarisizHataMesajiOlustur(
        'Hesabınız henüz Süper Admin tarafından onaylanmamış veya askıya alınmıştır.'
      );
    }

    // 6. Birebir şifre doğrulaması (bypass yok)
    const hamSifre = bulunan.sifre ?? bulunan.parola ?? '';
    const kayitliSifre = String(hamSifre).trim();
    if (!kayitliSifre || kayitliSifre !== girilenSifre) {
      return basarisizHataMesajiOlustur('Telefon numarası veya şifre hatalı.');
    }

    girisDenemeSayaciniSifirla();

    // Hassas alanları oturum nesnesinden ayıkla
    const { sifre: _sifre, parola: _parola, guvenlik_cevabi: _cevap, ...oturumKullanicisi } = bulunan;
    return {
      kullanici: {
        ...oturumKullanicisi,
        id: belgeId,
        kimlik: bulunan.kimlik || belgeId,
      },
    };
  } catch (hata) {
    console.warn('Firebase kullanıcı giriş okuma hatası:', hata);
    return { kullanici: null, hata: 'Bağlantı veya yetki doğrulaması sırasında bir sorun oluştu.' };
  }
}

export async function kullaniciGuvenlikSorusuGetir(
  telefon: string
): Promise<{ kimlik: string; soru: string } | null> {
  const dogrulama = telefonGecerliMi(telefon);
  if (!dogrulama.gecerli || !canliFirebaseAktifMi()) return null;

  try {
    const kayit = await sadeceSubeMuduruBelgesiGetir(telefon);
    if (!kayit) return null;
    const { belgeId, kullanici: bulunan } = kayit;

    if (!yetkiliSubeKullanicisiMi(bulunan)) {
      return null;
    }

    if (bulunan.guvenlik_sorusu?.trim()) {
      return {
        kimlik: belgeId,
        soru: bulunan.guvenlik_sorusu.trim(),
      };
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
  const dogrulama = telefonGecerliMi(telefon);
  if (!dogrulama.gecerli || !cevap.trim() || yeniSifre.trim().length < 4) return false;
  if (!canliFirebaseAktifMi()) return false;

  const girilenCevap = cevap.trim().toLowerCase();
  const yeniSifreTemiz = yeniSifre.trim();

  try {
    const kayit = await sadeceSubeMuduruBelgesiGetir(telefon);
    if (!kayit) return false;
    const { belgeId, kullanici: bulunan } = kayit;

    if (!subeMuduruRoluGecerliMi(bulunan.rol)) {
      return false;
    }

    if (bulunan.guvenlik_cevabi?.trim()) {
      if (bulunan.guvenlik_cevabi.trim().toLowerCase() === girilenCevap) {
        return await belgeKaydet('kullanicilar', belgeId, {
          sifre: yeniSifreTemiz,
        });
      }
    }
  } catch (hata) {
    console.warn('Şifre sıfırlama hatası:', hata);
  }

  return false;
}
