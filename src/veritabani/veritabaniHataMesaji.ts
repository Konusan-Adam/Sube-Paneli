export class AlanHatasi extends Error {
  constructor(mesaj: string) {
    super(mesaj);
    this.name = 'AlanHatasi';
  }
}

export function veritabaniHatasiniTurkcelestir(
  hata: unknown,
  varsayilanMesaj = 'İşlem sırasında beklenmeyen bir veritabanı hatası oluştu.'
): string {
  if (!hata) return varsayilanMesaj;
  if (hata instanceof AlanHatasi) return hata.message;
  const kod = String((hata as { code?: unknown })?.code || '').toLowerCase();
  const mesaj = (hata instanceof Error ? hata.message : String(hata)).trim().toLowerCase();
  if (kod.includes('permission') || mesaj.includes('yetki') || mesaj.includes('401') || mesaj.includes('403')) {
    return 'API erişim yetkisi bulunamadı. Lütfen oturum ve güvenlik anahtarını kontrol edin.';
  }
  if (mesaj.includes('failed to fetch') || mesaj.includes('network') || mesaj.includes('offline')) {
    return 'İnternet veya PHP API sunucusuyla bağlantı kurulamadı. Lütfen bağlantınızı kontrol edin.';
  }
  if (mesaj.includes('bulunamad') || kod.includes('not-found')) {
    return 'İlgili veritabanı kaydı bulunamadı.';
  }
  if (mesaj.includes('timeout') || kod.includes('deadline')) {
    return 'Sunucu yanıt süresi doldu. Lütfen tekrar deneyin.';
  }
  return varsayilanMesaj;
}
