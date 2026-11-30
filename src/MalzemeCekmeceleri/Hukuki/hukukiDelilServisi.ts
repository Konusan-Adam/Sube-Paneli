import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { DamgaDurumu, HukukiDelilGirdisi, HukukiOnayKaydi } from './hukukiDelilTipleri';
import { aktifSubeMuduruOku, cihazBilgisiAl, sozlesmeMetniOlustur, yerelSha256Hex } from './hukukiDelilYardimcisi';
import { sunucuZamanDamgasiAl } from './zamanDamgasiIstemcisi';

export type { DamgaDurumu, HukukiDelilGirdisi, HukukiIslemTuru, HukukiOnayKaydi, HukukiSozlesmeTuru } from './hukukiDelilTipleri';

export async function hukukiOnayDamgalaVeKaydet(
  girdi: HukukiDelilGirdisi
): Promise<{ basarili: boolean; belgeId?: string; damgaDurumu?: DamgaDurumu }> {
  const ilgiliKayitId = girdi.ilgiliKayitId.trim();
  if (!ilgiliKayitId) return { basarili: false };

  const oturum = girdi.kullanici || aktifSubeMuduruOku();
  const kullaniciKimlik = String(oturum?.kimlik || oturum?.id || '').trim();
  const kullaniciTelefon = String(oturum?.telefon || '').trim();
  const kullaniciAdSoyad = String(oturum?.ad_soyad || '').trim();
  const sozlesmeVersiyonu = (girdi.sozlesmeVersiyonu || '1.0').trim();
  const sozlesmeMetni = sozlesmeMetniOlustur(girdi);
  const tarihSaat = new Date().toISOString();
  const ekDetay = (girdi.ekDetay || '').trim().slice(0, 1500);

  const damga = await sunucuZamanDamgasiAl(
    { islemTuru: girdi.islemTuru, sozlesmeTuru: girdi.sozlesmeTuru, sozlesmeVersiyonu, ilgiliKayitId, sozlesmeMetni, kullaniciKimlik, ekDetay },
    tarihSaat
  );
  const sozlesmeMetinHash = damga.sozlesmeMetinHash || (await yerelSha256Hex(sozlesmeMetni));
  const ozetHash =
    damga.ozetHash ||
    (await yerelSha256Hex(JSON.stringify({ islemTuru: girdi.islemTuru, sozlesmeTuru: girdi.sozlesmeTuru, sozlesmeVersiyonu, ilgiliKayitId, sozlesmeMetinHash, kullaniciKimlik, ekDetay, tarihSaat })));

  if (!canliFirebaseAktifMi()) return { basarili: false, damgaDurumu: damga.damgaDurumu };

  const belgeId = `delil_${girdi.islemTuru}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const kayit: HukukiOnayKaydi = {
    kimlik: belgeId, sozlesmeTuru: girdi.sozlesmeTuru, sozlesmeVersiyonu, islemTuru: girdi.islemTuru,
    tarihSaat, ipAdresi: damga.ipAdresi, cihazBilgisi: cihazBilgisiAl(), onaylandiMi: true,
    sunucuKayitZamani: serverTimestamp(), sunucuUtc: damga.sunucuUtc, ozetHash, sozlesmeMetinHash,
    tsaSaglayici: damga.tsaSaglayici, tsaTokenBase64: damga.tsaTokenBase64, damgaDurumu: damga.damgaDurumu,
    sunucuImzasi: damga.sunucuImzasi, ilgiliKayitId, kullaniciKimlik, kullaniciTelefon, kullaniciAdSoyad, ekDetay,
  };

  try {
    await setDoc(doc(firebaseVeritabani, 'hukuki_onay_loglari', belgeId), kayit);
    return { basarili: true, belgeId, damgaDurumu: damga.damgaDurumu };
  } catch (hata) {
    console.warn('Hukuki onay logu Firestore kaydı oluşturulamadı:', hata);
    return { basarili: false, belgeId, damgaDurumu: damga.damgaDurumu };
  }
}
