import { DamgaDurumu, HukukiIslemTuru, HukukiSozlesmeTuru } from './hukukiDelilTipleri';
import { sunucuTabanUrlAl, sunucuUcNoktasiHazirMi } from '@/src/MalzemeCekmeceleri/Mobil/sunucuTabanUrlYardimcisi';

export interface SunucuDamgaYaniti {
  sunucuUtc: string; ipAdresi: string; ozetHash: string; sozlesmeMetinHash: string;
  tsaSaglayici: string; tsaTokenBase64: string; damgaDurumu: DamgaDurumu; sunucuImzasi: string;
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
  if (!sunucuUcNoktasiHazirMi()) return varsayilan;
  const controller = new AbortController();
  const zamanlayici = setTimeout(() => controller.abort(), 7500);
  try {
    const yanit = await fetch(`${sunucuTabanUrlAl()}/api/zaman-damgasi/damgala`, {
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
