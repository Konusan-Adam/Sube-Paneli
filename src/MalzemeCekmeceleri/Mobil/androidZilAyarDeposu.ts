import { HAZIR_ZIL_SESLERI, SeciliZilKimligi, YerliKopruArayuzu, ZilSesiAyarlari } from './androidKopruTipleri';

const ZIL_TERCIH_ANAHTARI = 'afyon_sube_zil_ayarlari_v1';

export function kopruyuAl(): YerliKopruArayuzu | null {
  if (typeof window === 'undefined') return null;
  return (window as unknown as { AfyonAndroidKopru?: YerliKopruArayuzu }).AfyonAndroidKopru || null;
}

export function sesSeviyesiniSinirla(deger: number): number {
  return Number.isFinite(deger) ? Math.max(0.2, Math.min(1.0, Number(deger.toFixed(2)))) : 0.95;
}

export function zilAyarlariniOku(): ZilSesiAyarlari {
  const varsayilan: ZilSesiAyarlari = { seciliKimlik: 'nukleer_siren', sesSeviyesi: 0.95, ozelSesAdi: '', ozelSesVeriUrl: '' };
  if (typeof window === 'undefined') return varsayilan;
  try {
    const ham = localStorage.getItem(ZIL_TERCIH_ANAHTARI);
    if (!ham) return varsayilan;
    const p = JSON.parse(ham) as Partial<ZilSesiAyarlari>;
    const gecerli = new Set<string>([...HAZIR_ZIL_SESLERI.map((z) => z.kimlik), 'ozel_ses']);
    const secili = p.seciliKimlik && gecerli.has(p.seciliKimlik) ? (p.seciliKimlik as SeciliZilKimligi) : 'nukleer_siren';
    const ozelUrl = typeof p.ozelSesVeriUrl === 'string' && p.ozelSesVeriUrl.startsWith('data:audio/') ? p.ozelSesVeriUrl : '';
    return {
      seciliKimlik: secili === 'ozel_ses' && !ozelUrl ? 'nukleer_siren' : secili,
      sesSeviyesi: sesSeviyesiniSinirla(Number(p.sesSeviyesi ?? 0.95)),
      ozelSesAdi: typeof p.ozelSesAdi === 'string' ? p.ozelSesAdi : '',
      ozelSesVeriUrl: ozelUrl,
    };
  } catch { return varsayilan; }
}

export function zilAyarlariniKaydetVeSenkronizeEt(yeni: ZilSesiAyarlari, ozelDegisti = false): void {
  const guvenli: ZilSesiAyarlari = {
    seciliKimlik: yeni.seciliKimlik === 'ozel_ses' && !yeni.ozelSesVeriUrl ? 'nukleer_siren' : yeni.seciliKimlik,
    sesSeviyesi: sesSeviyesiniSinirla(yeni.sesSeviyesi),
    ozelSesAdi: yeni.ozelSesAdi || '',
    ozelSesVeriUrl: yeni.ozelSesVeriUrl || '',
  };
  if (typeof window !== 'undefined') {
    try { localStorage.setItem(ZIL_TERCIH_ANAHTARI, JSON.stringify(guvenli)); } catch {}
  }
  try {
    const veri = ozelDegisti ? guvenli.ozelSesVeriUrl || 'temizle' : guvenli.seciliKimlik === 'ozel_ses' ? guvenli.ozelSesVeriUrl : '';
    kopruyuAl()?.zilAyarla?.(guvenli.seciliKimlik, guvenli.sesSeviyesi, veri);
  } catch {}
}

export function androidZilAyariniSenkronizeEt(): void {
  const ayar = zilAyarlariniOku();
  try {
    kopruyuAl()?.zilAyarla?.(ayar.seciliKimlik, ayar.sesSeviyesi, ayar.seciliKimlik === 'ozel_ses' ? ayar.ozelSesVeriUrl : '');
  } catch {}
}
