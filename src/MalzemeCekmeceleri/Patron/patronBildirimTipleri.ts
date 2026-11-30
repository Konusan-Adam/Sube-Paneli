export type PatronBildirimTuru =
  | 'yeni_musteri'
  | 'yeni_mutfak'
  | 'yeni_kurye'
  | 'yeni_yemek'
  | 'iade_talebi'
  | 'hakedis_talebi'
  | 'yeni_siparis'
  | 'eksik_belge'
  | 'siparis_durumu'
  | 'genel';

export interface PatronBildirimi {
  id: string;
  tur: PatronBildirimTuru;
  baslik: string;
  detay: string;
  tarihSaat: string;
  okundu_mu: boolean;
  ilgiliKimlik?: string;
  hedefSekme?: 'sube_siparisleri' | 'siparisler';
  subeId?: string;
}

export interface BildirimEklemeSecenekleri {
  sessizMi?: boolean;
  hedefSekme?: 'sube_siparisleri' | 'siparisler';
  subeId?: string;
}
