export interface SubeDegerlendirmeHam {
  id?: string;
  kimlik?: string;
  sube_id?: string;
  sube_adi?: string;
  tur?: string;
  onayli_mi?: boolean | number | string;
  musteri_id?: string;
  musteri_adi?: string;
  siparis_id?: string;
  siparis_kodu?: string;
  puan?: number | string;
  lezzet_puani?: number | string;
  hijyen_puani?: number | string;
  hiz_puani?: number | string;
  yorum?: string;
  metin?: string;
  aciklama?: string;
  yanit?: string;
  olusturma_tarihi?: string;
  tarih?: string;
  created_at?: string;
}

export interface SubeDegerlendirme {
  id: string;
  sube_id: string;
  sube_adi: string;
  tur: string;
  onayli_mi: boolean;
  musteri_adi: string;
  siparis_kodu: string;
  puan: number | null;
  lezzet_puani: number | null;
  hijyen_puani: number | null;
  yorum: string;
  yanit: string;
  tarih: string;
  siralamaZamani: number;
}

export interface SubeDegerlendirmeOzeti {
  toplamSayi: number;
  ortalamaLezzet: number | null;
  ortalamaHijyen: number | null;
  lezzetPuanSayisi: number;
  hijyenPuanSayisi: number;
}

export type DegerlendirmeFiltresi = 'tumu' | 'yuksek' | 'dusuk';
