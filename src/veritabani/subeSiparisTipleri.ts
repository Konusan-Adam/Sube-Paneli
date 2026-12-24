export type SubeSiparisDurumu =
  | 'hazirlaniyor'
  | 'teslime_hazir'
  | 'yolda'
  | 'kuryede'
  | 'kurye_yolda'
  | 'kurye_teslim_aldi'
  | 'kuryeye_teslim_edildi'
  | 'teslim_edildi'
  | 'iptal';

export interface SubeSiparisUrunu {
  urun_id: string;
  ad: string;
  adet: number;
  fiyat: number;
}

export interface SubeSiparisi {
  id: string;
  siparis_kodu: string;
  sube_id: string;
  sube_adi: string;
  musteri_id?: string;
  musteri_adi: string;
  musteri_telefon: string;
  teslimat_tipi?: 'gel_al' | 'teslimat';
  teslimat_adresi_metni?: string;
  adres_notu?: string;
  durum: SubeSiparisDurumu;
  toplam_tutar: number;
  odeme_yontemi: string;
  odeme_durumu?: 'odendi' | 'bekliyor' | 'kapida';
  paytr_oid?: string;
  pin_kodu: string;
  tahmini_hazirlanma_dakika?: number;
  olusturma_tarihi: string;
  asama?: string;
  durum_aciklamasi?: string;
  guncellenme_tarihi?: string;
  teslim_tarihi?: string;
  iptal_tarihi?: string;
  stok_iade_edildi_mi?: boolean;
  kurye_id?: string;
  kurye_adi?: string;
  kurye_telefon?: string;
  urunler?: SubeSiparisUrunu[];
}
