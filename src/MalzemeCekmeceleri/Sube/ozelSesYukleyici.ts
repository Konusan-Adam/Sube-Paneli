import { AZAMI_OZEL_SES_BOYUTU_BAYT } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';

export function ozelZilDosyasiOku(
  dosya: File,
  onBasarili: (ad: string, veriUrl: string) => void,
  onHata: (mesaj: string) => void
) {
  const adKucuk = dosya.name.toLowerCase();
  const gecerliUzanti = adKucuk.endsWith('.mp3') || adKucuk.endsWith('.wav') || adKucuk.endsWith('.ogg');
  if (!gecerliUzanti && !dosya.type.startsWith('audio/')) {
    onHata('Yalnızca .mp3, .wav veya .ogg ses dosyası yükleyebilirsiniz.');
    return;
  }
  if (dosya.size > AZAMI_OZEL_SES_BOYUTU_BAYT) {
    onHata('Ses dosyası en fazla 2.5 MB boyutunda olabilir.');
    return;
  }

  const okuyucu = new FileReader();
  okuyucu.onload = () => {
    const sonuc = typeof okuyucu.result === 'string' ? okuyucu.result : '';
    if (!sonuc.startsWith('data:audio/')) {
      onHata('Ses dosyası okunamadı, farklı bir dosya deneyin.');
      return;
    }
    onBasarili(dosya.name, sonuc);
  };
  okuyucu.onerror = () => onHata('Ses dosyası okunurken bir hata oluştu.');
  okuyucu.readAsDataURL(dosya);
}
