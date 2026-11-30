import {
  GorselKlasorTipi,
  YuklemeSonucu,
  dosyaGorselMi,
  gorselUrlGuvenliYap,
  gorseliWebpOptimizeEt,
} from './gorselOptimizasyonYardimcisi';

export type { GorselKlasorTipi, YuklemeSonucu };
export { gorselUrlGuvenliYap };

export async function sunucuyaGorselYukle(
  dosya: File,
  klasor: GorselKlasorTipi = 'yemekler'
): Promise<YuklemeSonucu> {
  if (!dosyaGorselMi(dosya)) {
    return { basarili: false, hata: 'Lütfen geçerli bir görsel dosyası seçin (PNG, JPG, WEBP).' };
  }
  const opt = await gorseliWebpOptimizeEt(dosya, klasor);
  const dosyaAdi = opt?.dosyaAdi || `afyon_${klasor}_${Date.now()}_${dosya.name}`;

  try {
    const form = new FormData();
    form.append('dosya', opt?.blob || dosya, dosyaAdi);
    form.append('klasor', klasor);
    const yanit = await fetch('https://yedek.pazarafyon.com.tr/yukle.php', { method: 'POST', body: form });
    if (yanit.ok) {
      const veri = await yanit.json();
      if ((veri.basarili === true || veri.durum === 'basarili') && veri.url) {
        return { basarili: true, url: veri.url, klasor: veri.klasor || klasor, dosyaAdi: veri.dosyaAdi || dosyaAdi };
      }
    }
  } catch {}

  if (opt?.veriUrl) {
    try {
      const yanit = await fetch('/api/gorsel-yukle', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resimBase64: opt.veriUrl, dosyaAdi, klasor }),
      });
      if (yanit.ok) {
        const veri = await yanit.json();
        const url = veri.url || veri.yerelUrl;
        if ((veri.basarili === true || veri.durum === 'basarili') && url) {
          return { basarili: true, url, klasor: veri.klasor || klasor, dosyaAdi: veri.dosyaAdi || dosyaAdi };
        }
      }
    } catch {}
    return { basarili: true, url: opt.veriUrl, klasor, dosyaAdi };
  }
  return { basarili: false, hata: 'Görsel işlenemedi. Lütfen geçerli bir resim dosyası seçin.' };
}
