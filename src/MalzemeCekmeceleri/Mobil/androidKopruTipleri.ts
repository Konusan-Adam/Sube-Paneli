export type HazirZilKimligi =
  | 'nukleer_siren'
  | 'kristal_can'
  | 'hizli_bip_alarm'
  | 'mutfak_zili';

export type SeciliZilKimligi = HazirZilKimligi | 'ozel_ses';

export interface HazirZilTanimi {
  kimlik: HazirZilKimligi;
  ad: string;
  aciklama: string;
  dosyaYolu: string;
}

export interface ZilSesiAyarlari {
  seciliKimlik: SeciliZilKimligi;
  sesSeviyesi: number;
  ozelSesAdi: string;
  ozelSesVeriUrl: string;
}

export interface AndroidSurumBilgisi {
  surumKodu: number;
  surumAdi: string;
  paketAdi: string;
  native: boolean;
}

export interface YerliKopruArayuzu {
  oturumAyarla?: (kullaniciId: string, adSoyad: string, rol: string, subeId: string, firebaseBelirtec: string) => boolean;
  oturumKapat?: () => void;
  zilAyarla?: (seciliKimlik: string, sesSeviyesi: number, ozelSesVeriUrl: string) => boolean;
  zilCal?: (baslik: string, detay: string, kesintisiz: boolean, sureSn: number) => void;
  zilSustur?: () => void;
  pilOptimizasyonuIste?: () => string;
  uygulamaSurumu?: () => string;
  apkGuncelleIndirVeKur?: (indirmeUrl: string) => string;
}

export const AZAMI_OZEL_SES_BOYUTU_BAYT = Math.floor(2.5 * 1024 * 1024);

export const HAZIR_ZIL_SESLERI: HazirZilTanimi[] = [
  { kimlik: 'nukleer_siren', ad: 'Nükleer Siren', aciklama: 'Yüksek frekanslı çift tonlu acil sipariş sireni', dosyaYolu: '/sesler/nukleer_siren.wav' },
  { kimlik: 'kristal_can', ad: 'Kristal Çan', aciklama: 'Net ve berrak üçlü şube bildirim çanı', dosyaYolu: '/sesler/kristal_can.wav' },
  { kimlik: 'hizli_bip_alarm', ad: 'Hızlı Bip Alarmı', aciklama: 'Yoğun mutfak gürültüsünde duyulan kesik uyarı', dosyaYolu: '/sesler/hizli_bip_alarm.wav' },
  { kimlik: 'mutfak_zili', ad: 'Mutfak Zili', aciklama: 'Klasik tezgah sipariş zili tınısı', dosyaYolu: '/sesler/mutfak_zili.wav' },
];
