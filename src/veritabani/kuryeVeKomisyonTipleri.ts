export interface KuryeCanliKonumVerisi {
  kimlik?: string; siparis_id: string; kurye_id?: string; enlem: number; boylam: number;
  kurye_adi: string; kurye_telefon: string; arac_tipi?: string; plaka?: string;
  tahmini_dakika?: number; kalan_dakika?: number; kalan_metre?: number;
  anlik_hiz_kmh?: number; tamamlandi_mi?: boolean;
  guncellenme_zamani?: string; guncellenme_tarihi?: string;
}

export interface KuryeAyarlari {
  id: string; taban_ucret: number; km_basi_ucret: number; elektrikli_bonusu: number;
  yagmurlu_hava_carpani: number; gece_vardiyasi_primi: number;
  ucretsiz_teslimat_aktif?: boolean; ucretsiz_teslimat_esigi?: number;
}

export interface KomisyonAyarTipi {
  id: string; tip: 'genel' | 'mutfak' | 'kategori' | 'urun'; hedefId?: string;
  oran: number; platformSabitUcret?: number; aktif_mi: boolean;
  olusturma_tarihi?: string; guncellenme_tarihi?: string;
}
