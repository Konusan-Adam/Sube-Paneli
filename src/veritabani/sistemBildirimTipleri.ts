export interface SistemBildirimiHam {
  id?: string;
  kimlik?: string;
  baslik?: string;
  title?: string;
  mesaj?: string;
  icerik?: string;
  detay?: string;
  aciklama?: string;
  body?: string;
  aktif?: number | boolean | string;
  hedef_rol?: string;
  hedef_id?: string | null;
  tiklama_eylemi?: string;
  oncelik?: string;
  tur?: string;
  tip?: string;
  bitis_tarihi?: string | number | null;
  son_gecerlilik_tarihi?: string | number | null;
  gecerlilik_bitis?: string | number | null;
  son_tarih?: string | number | null;
  bitis_zamani?: string | number | null;
  expires_at?: string | number | null;
  gecerlilik_tarihi?: string | number | null;
  olusturma_tarihi?: string | number | null;
  yayin_tarihi?: string | number | null;
  created_at?: string | number | null;
  tarih?: string | number | null;
}

export interface SistemBildirimi {
  id: string;
  baslik: string;
  mesaj: string;
  hedefRol: string;
  hedefId: string;
  tiklamaEylemi: string;
  oncelik: 'bilgi' | 'uyari' | 'acil';
  tarihMetni: string;
  siralamaZamani: number;
  okunduMu: boolean;
}

export interface SistemBildirimOkumaKaydi {
  id?: string;
  kimlik?: string;
  rol?: string;
  bildirim_id?: string;
  sube_id?: string;
  okundu_mu?: boolean | number;
  okunma_tarihi?: string;
}
