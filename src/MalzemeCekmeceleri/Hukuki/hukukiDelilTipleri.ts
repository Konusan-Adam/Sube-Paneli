import { serverTimestamp } from 'firebase/firestore';
import { Kullanici } from '@/src/veritabani/VeriTipleri';

export type DamgaDurumu = 'rfc3161_onayli' | 'sunucu_muhurlu' | 'yerel_ozet';
export type HukukiIslemTuru = 'teslimat' | 'iptal' | 'hakedis';
export type HukukiSozlesmeTuru =
  | 'sube_teslimat_onayi'
  | 'iptal_iade_kosullari'
  | 'tedarikci_hakedis_mutabakati';

export interface HukukiDelilGirdisi {
  islemTuru: HukukiIslemTuru;
  sozlesmeTuru: HukukiSozlesmeTuru;
  sozlesmeVersiyonu?: string;
  ilgiliKayitId: string;
  sozlesmeMetni?: string;
  ekDetay?: string;
  kullanici?: Pick<Kullanici, 'id' | 'kimlik' | 'telefon' | 'ad_soyad'> | null;
}

export interface HukukiOnayKaydi {
  kimlik: string;
  sozlesmeTuru: HukukiSozlesmeTuru;
  sozlesmeVersiyonu: string;
  islemTuru: HukukiIslemTuru;
  tarihSaat: string;
  ipAdresi: string;
  cihazBilgisi: string;
  onaylandiMi: boolean;
  sunucuKayitZamani: ReturnType<typeof serverTimestamp>;
  sunucuUtc: string;
  ozetHash: string;
  sozlesmeMetinHash: string;
  tsaSaglayici: string;
  tsaTokenBase64: string;
  damgaDurumu: DamgaDurumu;
  sunucuImzasi: string;
  ilgiliKayitId: string;
  kullaniciKimlik: string;
  kullaniciTelefon: string;
  kullaniciAdSoyad: string;
  ekDetay: string;
}
