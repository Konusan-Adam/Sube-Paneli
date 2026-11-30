import { MOBIL_OPERATOR_HARITASI, OperatorBilgisi } from './telefonOperatorHaritasi';
import { telefonMaskele, telefonRakamlariniAyikla, telefonuStandartlastir } from './telefonMaskelemeYardimcisi';

export type { OperatorBilgisi };
export { telefonRakamlariniAyikla, telefonMaskele, telefonuStandartlastir };

export interface TelefonCanliDurumu {
  hata: string | null;
  operator: OperatorBilgisi | null;
  tamamlandiMi: boolean;
  gecerliMi: boolean;
}

export const telefonCanliDurumunuGetir = (telefonMetni: string): TelefonCanliDurumu => {
  const rakamlar = telefonRakamlariniAyikla(telefonMetni);
  if (!rakamlar) return { hata: null, operator: null, tamamlandiMi: false, gecerliMi: false };
  if (rakamlar[0] !== '0') {
    return { hata: 'Cep telefonu 0 ile başlamalıdır (Örn: 0542...).', operator: null, tamamlandiMi: false, gecerliMi: false };
  }
  if (rakamlar.length >= 2 && rakamlar[1] !== '5') {
    return { hata: `Hatalı numara! Cep telefonları 05 ile başlar (0${rakamlar[1]} geçersizdir).`, operator: null, tamamlandiMi: false, gecerliMi: false };
  }
  if (rakamlar.length < 4) return { hata: null, operator: null, tamamlandiMi: false, gecerliMi: false };

  const kod = rakamlar.substring(1, 4);
  const op = MOBIL_OPERATOR_HARITASI[kod];
  if (!op) {
    return { hata: `Geçersiz operatör kodu (0${kod})! Türkiye'de böyle bir mobil hat bloğu yoktur.`, operator: null, tamamlandiMi: false, gecerliMi: false };
  }
  if (rakamlar.length === 11) {
    const safOn = rakamlar.substring(1);
    if (/^(\d)\1{9}$/.test(safOn)) {
      return { hata: 'Sahte numara tespit edildi! Lütfen gerçek telefonunuzu giriniz.', operator: op, tamamlandiMi: true, gecerliMi: false };
    }
    const sonYedi = safOn.substring(3);
    if (['1234567', '7654321', '0000000', '1111111'].includes(sonYedi)) {
      return { hata: 'Geçersiz test/sıralı numara formatı!', operator: op, tamamlandiMi: true, gecerliMi: false };
    }
    return { hata: null, operator: op, tamamlandiMi: true, gecerliMi: true };
  }
  return { hata: null, operator: op, tamamlandiMi: false, gecerliMi: false };
};

export const telefonGecerliMi = (telefon: string): { gecerli: boolean; hata?: string } => {
  if (!telefon?.trim()) return { gecerli: false, hata: 'Lütfen cep telefonu numaranızı giriniz.' };
  const durum = telefonCanliDurumunuGetir(telefon);
  if (durum.hata) return { gecerli: false, hata: durum.hata };
  if (telefonRakamlariniAyikla(telefon).length < 11) {
    return { gecerli: false, hata: 'Cep telefonu 11 haneli olmalıdır (Örn: 0542 333 44 55).' };
  }
  return durum.gecerliMi ? { gecerli: true } : { gecerli: false, hata: 'Lütfen geçerli bir cep telefonu numarası giriniz.' };
};
