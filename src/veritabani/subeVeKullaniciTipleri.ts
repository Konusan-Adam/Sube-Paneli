export interface MusteriAdresi {
  id?: string; kimlik?: string; musteri_kimligi?: string; baslik?: string;
  adres_basligi?: string; adres_tarifi?: string; acik_adres_tarifi?: string;
  mahalle?: string; cadde_sokak?: string; ilce?: string; il?: string;
  bina_no?: string; kat?: string; daire_no?: string; telefon?: string;
  varsayilan_mi?: boolean; olusturma_tarihi?: string; enlem?: number; boylam?: number;
}

export interface GelAlSubesi {
  id?: string; kimlik?: string; ad: string; adres: string; ilce?: string;
  mahalle?: string; telefon?: string; eposta?: string; acik_mi?: boolean; calisma_saatleri?: string;
  hazirlanma_suresi?: string; enlem?: number; boylam?: number;
  youtube_canli_yayin_linki?: string; canli_yayin_aktif_mi?: boolean; gorsel?: string;
  aciklama?: string; puan?: number; degerlendirme_sayisi?: number;
  acilis_saati?: string; kapanis_saati?: string; hijyen_puani?: number;
}

export interface Kullanici {
  id?: string; kimlik?: string; firebase_uid?: string; ad_soyad: string;
  telefon: string; eposta?: string; rol: string; isletme_adi?: string;
  sube_id?: string; arac_tipi?: string; plaka?: string; ilce?: string;
  guvenlik_sorusu?: string; guvenlik_cevabi?: string; onayli_mi?: boolean;
  onay_durumu?: string; aktif_mi?: boolean; askida_mi?: boolean; olusturma_tarihi?: string;
}

export type KullaniciRolu =
  | 'musteri'
  | 'asci'
  | 'kurye'
  | 'yonetici'
  | 'sube_admin'
  | 'ev_mutfagi'
  | 'ticari_restoran'
  | string;

export interface FiltreKriterleri {
  aramaMetni?: string; kategori?: string; altKategori?: string; minPuan?: number;
  minFiyat?: number; maxFiyat?: number; maksFiyat?: number; sadecePopuler?: boolean;
  siralama?: 'varsayilan' | 'fiyat_artan' | 'fiyat_azalan' | 'puan_azalan';
}
