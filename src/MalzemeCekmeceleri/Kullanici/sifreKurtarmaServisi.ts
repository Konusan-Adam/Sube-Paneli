import { belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { telefonGecerliMi } from '@/src/MalzemeCekmeceleri/Dogrulama/telefonDogrulayici';
import { basarisizGirisDenemesiKaydet, girisDenemeSayaciniSifirla, girisKilitDurumunuAl } from '@/src/MalzemeCekmeceleri/Dogrulama/girisGuvenligi';
import { subeMuduruRoluGecerliMi, yetkiliSubeKullanicisiMi } from './yetkiSabitleri';
import { sadeceSubeMuduruBelgesiGetir } from './subeMuduruSorgulayici';

export async function kullaniciGuvenlikSorusuGetir(telefon: string): Promise<{ kimlik: string; soru: string } | null> {
  if (!telefonGecerliMi(telefon).gecerli || girisKilitDurumunuAl().kilitliMi) return null;
  try {
    const kayit = await sadeceSubeMuduruBelgesiGetir(telefon);
    if (!kayit || !yetkiliSubeKullanicisiMi(kayit.kullanici)) return null;
    if (kayit.kullanici.guvenlik_sorusu?.trim()) {
      return { kimlik: kayit.belgeId, soru: kayit.kullanici.guvenlik_sorusu.trim() };
    }
  } catch (hata) { console.warn('Güvenlik sorusu getirme hatası:', hata); }
  return null;
}

export async function sifreSifirlaGuvenlikSorusuIle(
  telefon: string,
  cevap: string,
  yeniSifre: string
): Promise<{ basarili: boolean; hata?: string }> {
  if (girisKilitDurumunuAl().kilitliMi) return { basarili: false, hata: 'Çok fazla deneme yapıldı. Lütfen bekleyin.' };
  if (!telefonGecerliMi(telefon).gecerli || !cevap.trim() || yeniSifre.trim().length < 6) {
    return { basarili: false, hata: 'Geçerli bilgi ve en az 6 karakterli yeni şifre girin.' };
  }
  try {
    const kayit = await sadeceSubeMuduruBelgesiGetir(telefon);
    if (!kayit || !subeMuduruRoluGecerliMi(kayit.kullanici.rol)) return { basarili: false, hata: 'Yetkili şube hesabı bulunamadı.' };
    if (kayit.kullanici.guvenlik_cevabi?.trim().toLowerCase() === cevap.trim().toLowerCase()) {
      const ok = await belgeKaydet('kullanicilar', kayit.belgeId, { sifre: yeniSifre.trim() });
      if (ok) { girisDenemeSayaciniSifirla(); return { basarili: true }; }
      return { basarili: false, hata: 'Yeni şifre sunucuya kaydedilemedi.' };
    }
    basarisizGirisDenemesiKaydet();
    return { basarili: false, hata: 'Güvenlik sorusu cevabı eşleşmedi.' };
  } catch (hata) {
    console.warn('Şifre sıfırlama hatası:', hata);
    return { basarili: false, hata: 'Bağlantı hatası oluştu.' };
  }
}
