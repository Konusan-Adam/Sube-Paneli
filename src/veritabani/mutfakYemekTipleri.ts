export interface MutfakTipi {
  id: string; kimlik?: string; ad: string; mutfak_adi?: string; aciklama?: string;
  adres?: string; ilce?: string; mahalle?: string; min_siparis_tutari?: number;
  teslimat_ucreti?: number; puan: number; degerlendirme_sayisi?: number; gorsel_url?: string;
  hijyen_onayli_mi?: boolean; esnaf_muafiyet_onayli_mi?: boolean;
  vergi_levhali_mi?: boolean; gvk_onayli_mi?: boolean; satici_turu?: 'ticari_isletme' | 'sube_alti_uretici';
  gida_kayit_onayli_mi?: boolean; onayli_mi?: boolean;
  onay_durumu?: string; acik_mi?: boolean; mola_durumu?: boolean; mola_bitis_zamani?: string;
  mola_bitis_saati?: string; calisma_saatleri?: string; hazirlanma_suresi?: string;
  belgeler?: any; tip?: string; askida_mi?: boolean; eposta?: string;
}

export interface YemekTipi {
  id: string; mutfak_id: string; baslik: string; aciklama: string; fiyat: number;
  birim?: string; gunluk_stok?: number; kalan_stok?: number; sinirsiz_stok?: boolean;
  kategori: string; alt_kategori?: string; gorsel_url: string; populer?: boolean;
  puan: number; hazirlanma_suresi?: string; stokta_var_mi?: boolean;
  alerjenler?: string[] | string; kalori_bilgisi?: string | number; tarif?: string; malzemeler?: string[] | string;
  secenek_gruplari?: any[]; tukendi_mi?: boolean; onay_durumu?: string; onayli_mi?: boolean;
}

export interface KategoriTipi {
  id: string; ad: string; slug: string; ikon: string; aciklama?: string; sira?: number;
}

export interface KampanyaTipi {
  id: string; baslik: string; aciklama: string; gorsel_url: string;
  gorselTipi?: 'arka_plan' | 'sag_taraf'; link: string; aktif_mi: boolean;
}

export interface MutfakAfisi {
  id?: string; mutfak_id: string; mutfak_adi: string; rozet?: string; baslik: string;
  aciklama?: string; gorsel_url?: string; aktif_mi: boolean;
  onay_durumu?: 'beklemede' | 'onaylandi' | 'reddedildi'; onayli_mi?: boolean; konum_y?: number;
}

export type Yemek = YemekTipi;
export type Mutfak = MutfakTipi;
