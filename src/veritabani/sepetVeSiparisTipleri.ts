import { MutfakTipi, YemekTipi } from './mutfakYemekTipleri';

export interface SepetElemaniTipi {
  id: string; yemek: YemekTipi; adet: number; birim_fiyat: number;
}

export interface OrtakSepet {
  kimlik: string; sepet_kodu: string; olusturan_musteri_kimligi: string;
  durum: 'aktif' | 'siparis_verildi' | 'iptal'; olusturulma_tarihi?: string;
}

export interface OrtakSepetKatilimci {
  kimlik: string; ortak_sepet_kimligi: string; katilimci_adi: string; katilma_tarihi?: string;
}

export interface OrtakSepetElemani {
  kimlik: string; ortak_sepet_kimligi: string; ekleyen_katilimci_adi?: string;
  katilimci_adi?: string; katilimci_kimligi?: string; yemek_kimligi: string;
  yemek_basligi?: string; adet: number; birim_fiyat?: number; fiyat: number; yemek?: YemekTipi;
}

export interface SepetElemani {
  id: string; musteri_id?: string; yemek_id?: string; yemek?: YemekTipi; adet: number;
  birim_fiyat: number; secilen_ekstralar?: any[]; mutfak_id?: string; mutfak?: MutfakTipi;
  eklenme_tarihi?: string; coklu_menu_mu?: boolean; coklu_menu_baslik?: string;
  coklu_menu_gorsel?: string; secilen_ogeler?: Array<{ id: string; baslik: string; not?: string }>;
  varyasyon?: string;
}

export interface CokluMenuKalemiTipi {
  id: string; sira: number; ad: string; aciklama: string; fiyat: number;
  gorsel_url: string; not_izinli_mi?: boolean; varsayilan_secili?: boolean; zorunlu_mu?: boolean;
}

export interface CokluMenuTipi {
  id: string; mutfak_id: string; mutfak_adi?: string; baslik: string; aciklama?: string;
  fiyat_tipi: 'paket' | 'kalem_toplam'; fiyat: number; hazirlanma_suresi?: string;
  kapak_gorselleri: string[]; kalemler: CokluMenuKalemiTipi[]; stokta_var_mi?: boolean;
  tukendi_mi?: boolean; onay_durumu?: string; onayli_mi?: boolean;
  olusturma_tarihi?: string; guncellenme_tarihi?: string;
}
