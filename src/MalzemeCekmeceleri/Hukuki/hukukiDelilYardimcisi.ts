import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { HukukiDelilGirdisi } from './hukukiDelilTipleri';

const OTURUM_ANAHTARI = 'afyon_sube_paneli_oturum';

export function aktifSubeMuduruOku(): Partial<Kullanici> {
  if (typeof window === 'undefined') return {};
  try {
    const ham = localStorage.getItem(OTURUM_ANAHTARI);
    return ham ? (JSON.parse(ham) as Partial<Kullanici>) : {};
  } catch {
    return {};
  }
}

export function cihazBilgisiAl(): string {
  if (typeof navigator === 'undefined') return 'bilinmiyor';
  const ua = navigator.userAgent || 'bilinmiyor';
  const dil = navigator.language || '';
  const ekran =
    typeof window !== 'undefined' && window.screen
      ? `${window.screen.width}x${window.screen.height}`
      : '';
  return [ua.slice(0, 200), dil, ekran].filter(Boolean).join(' | ').slice(0, 280);
}

export async function yerelSha256Hex(metin: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const veri = new TextEncoder().encode(metin);
      const ozet = await crypto.subtle.digest('SHA-256', veri);
      return Array.from(new Uint8Array(ozet))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {}
  return '';
}

export function sozlesmeMetniOlustur(girdi: HukukiDelilGirdisi): string {
  if (girdi.sozlesmeMetni && girdi.sozlesmeMetni.trim()) return girdi.sozlesmeMetni.trim();
  if (girdi.sozlesmeTuru === 'sube_teslimat_onayi') {
    return 'Afyon Ev Lezzetleri şube siparişi müşteriye eksiksiz teslim edilmiş ve şube yöneticisi tarafından onaylanmıştır.';
  }
  if (girdi.sozlesmeTuru === 'iptal_iade_kosullari') {
    return 'Afyon Ev Lezzetleri şube siparişi iptal edilmiş ve ilgili ürün stokları şube tezgahına atomik olarak iade edilmiştir.';
  }
  return 'Afyon Ev Lezzetleri tedarikçi ürün teslimatı ve hak ediş tutarı şube müdürü ile mutabakat altına alınmıştır.';
}
