export interface SistemDurumuHam {
  id?: string;
  kimlik?: string;
  bakim_modu_aktif?: boolean | number | string;
  baslik?: string;
  mesaj?: string;
  tahmini_sure?: string;
  guncellenme_tarihi?: string;
}

export interface SistemDurumu {
  bakimModuAktif: boolean;
  baslik: string;
  mesaj: string;
  tahminiSure: string;
  guncellenmeTarihi: string;
}

export interface SistemHataBildirimi {
  hata_kodu: string;
  mesaj: string;
  kaynak: string;
  uygulama: string;
}

export const VARSAYILAN_BAKIM_DURUMU: SistemDurumu = {
  bakimModuAktif: false,
  baslik: 'Kısa Bir Bakım Arasındayız',
  mesaj: 'Sistemimizi sizin için daha hızlı ve güvenilir hale getiriyoruz. Lütfen kısa bir süre sonra tekrar deneyin.',
  tahminiSure: '',
  guncellenmeTarihi: '',
};
