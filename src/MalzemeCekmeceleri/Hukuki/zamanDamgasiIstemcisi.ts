import { DamgaDurumu, HukukiIslemTuru, HukukiSozlesmeTuru } from './hukukiDelilTipleri';

export interface SunucuDamgaYaniti {
  sunucuUtc: string; ipAdresi: string; ozetHash: string; sozlesmeMetinHash: string;
  tsaSaglayici: string; tsaTokenBase64: string; damgaDurumu: DamgaDurumu; sunucuImzasi: string;
}

function ucNoktaAl(): string {
  const ozel = typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).trim().replace(/\/+$/, '') : '';
  if (ozel) return `${ozel}/api/zaman-damgasi/damgala`;
  if (typeof window !== 'undefined') {
    const kopru = (window as unknown as { AfyonAndroidKopru?: unknown }).AfyonAndroidKopru;
    if (Boolean(kopru) || window.location.hostname === 'appassets.androidplatform.net') {
      return 'https://ais-pre-n7odpzo4uwztdphrws42tc-546261314622.europe-west2.run.app/api/zaman-damgasi/damgala';
    }
  }
  return '/api/zaman-damgasi/damgala';
}

export async function sunucuZamanDamgasiAl(
  govde: {
    islemTuru: HukukiIslemTuru; sozlesmeTuru: HukukiSozlesmeTuru; sozlesmeVersiyonu: string;
    ilgiliKayitId: string; sozlesmeMetni: string; kullaniciKimlik: string; ekDetay: string;
  },
  varsayilanTarih: string
): Promise<SunucuDamgaYaniti> {
  const varsayilan: SunucuDamgaYaniti = {
    sunucuUtc: varsayilanTarih, ipAdresi: 'bilinmiyor', ozetHash: '', sozlesmeMetinHash: '',
    tsaSaglayici: 'yerel', tsaTokenBase64: '', damgaDurumu: 'yerel_ozet', sunucuImzasi: '',
  };
  const controller = new AbortController();
  const zamanlayici = setTimeout(() => controller.abort(), 7500);
  try {
    const yanit = await fetch(ucNoktaAl(), {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(govde), signal: controller.signal,
    });
    const veri = yanit.ok ? await yanit.json() : null;
    if (!veri?.basarili) return varsayilan;
    return {
      sunucuUtc: String(veri.sunucuUtc || varsayilanTarih), ipAdresi: String(veri.ipAdresi || 'bilinmiyor'),
      ozetHash: String(veri.ozetHash || ''), sozlesmeMetinHash: String(veri.sozlesmeMetinHash || ''),
      tsaSaglayici: String(veri.tsaSaglayici || 'sunucu'), tsaTokenBase64: String(veri.tsaTokenBase64 || ''),
      damgaDurumu: veri.damgaDurumu === 'rfc3161_onayli' || veri.damgaDurumu === 'sunucu_muhurlu' ? veri.damgaDurumu : 'sunucu_muhurlu',
      sunucuImzasi: String(veri.sunucuImzasi || ''),
    };
  } catch { return varsayilan; } finally { clearTimeout(zamanlayici); }
}
