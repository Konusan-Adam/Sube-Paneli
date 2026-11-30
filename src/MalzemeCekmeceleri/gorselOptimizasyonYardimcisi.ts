export type GorselKlasorTipi = 'yemekler' | 'kategoriler' | 'afisler' | 'mutfaklar' | 'belgeler';

export interface YuklemeSonucu {
  basarili: boolean;
  url?: string;
  klasor?: string;
  dosyaAdi?: string;
  hata?: string;
}

export function dosyaGorselMi(dosya: File): boolean {
  if (dosya.type && dosya.type.startsWith('image/')) return true;
  return /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i.test((dosya.name || '').toLowerCase());
}

export function gorselUrlGuvenliYap(url?: string): string {
  if (!url) return '';
  const temiz = url.trim();
  if (temiz.startsWith('data:image/') || temiz.startsWith('blob:')) return temiz;
  return temiz.includes('yedek.pazarafyon.com.tr/') ? temiz.replace('http://', 'https://') : temiz;
}

export function gorseliWebpOptimizeEt(
  dosya: File,
  klasor: GorselKlasorTipi
): Promise<{ blob: Blob; veriUrl: string; dosyaAdi: string } | null> {
  return new Promise((resolve) => {
    const okuyucu = new FileReader();
    okuyucu.onload = (e) => {
      const resim = new Image();
      resim.onload = () => {
        const max = klasor === 'afisler' ? 1200 : 800;
        let genislik = resim.width;
        let yukseklik = resim.height;
        if (genislik > max || yukseklik > max) {
          if (genislik > yukseklik) { yukseklik = Math.round((yukseklik * max) / genislik); genislik = max; }
          else { genislik = Math.round((genislik * max) / yukseklik); yukseklik = max; }
        }
        const tuval = document.createElement('canvas');
        tuval.width = genislik;
        tuval.height = yukseklik;
        const ctx = tuval.getContext('2d');
        if (!ctx) return resolve(null);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(resim, 0, 0, genislik, yukseklik);
        const dosyaAdi = `afyon_${klasor}_${Date.now()}.webp`;
        const veriUrl = tuval.toDataURL('image/webp', 0.85);
        tuval.toBlob((blob) => resolve(blob ? { blob, veriUrl, dosyaAdi } : null), 'image/webp', 0.85);
      };
      resim.onerror = () => resolve(null);
      resim.src = e.target?.result as string;
    };
    okuyucu.onerror = () => resolve(null);
    okuyucu.readAsDataURL(dosya);
  });
}
