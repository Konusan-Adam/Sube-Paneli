import { AndroidSurumBilgisi, yerliAndroidOrtamindaMi } from './AndroidKopruServisi';
import {
  envDegeriAl, KURULAN_ETIKET_ANAHTARI, kurulanEtiketiKaydet, surumKarsilastir, VARSAYILAN_GITHUB_REPO,
} from './surumYardimcisi';

export { kurulanEtiketiKaydet, surumKarsilastir };

export interface GuncellemeBilgisi {
  yeniSurumVar: boolean; mevcutSurumAdi: string; mevcutSurumKodu: number;
  yeniSurumAdi: string; yeniSurumKodu: number; indirmeUrl: string; kaynak: 'sunucu' | 'github'; etiket?: string;
}

export async function sunucudanGuncellemeKontrolEt(yerli: AndroidSurumBilgisi): Promise<GuncellemeBilgisi | null> {
  try {
    const ozel = envDegeriAl('VITE_API_BASE_URL').replace(/\/+$/, '');
    const taban = ozel || (yerliAndroidOrtamindaMi() ? 'https://ais-pre-n7odpzo4uwztdphrws42tc-546261314622.europe-west2.run.app' : '');
    const yanit = await fetch(`${taban}/apk/apk-meta.json`, { cache: 'no-store' });
    if (!yanit.ok) return null;
    const meta = (await yanit.json()) as { surumKodu?: number; surumAdi?: string; indirmeYolu?: string };
    const kod = Number(meta.surumKodu) || 0;
    const ad = String(meta.surumAdi || '1.0.0');
    if (!(kod > yerli.surumKodu || surumKarsilastir(ad, yerli.surumAdi) > 0) || !meta.indirmeYolu) return null;
    const url = meta.indirmeYolu.startsWith('https://') ? meta.indirmeYolu : `${taban}${meta.indirmeYolu.startsWith('/') ? '' : '/'}${meta.indirmeYolu}`;
    if (!url.startsWith('https://')) return null;
    return { yeniSurumVar: true, mevcutSurumAdi: yerli.surumAdi, mevcutSurumKodu: yerli.surumKodu, yeniSurumAdi: ad, yeniSurumKodu: kod, indirmeUrl: url, kaynak: 'sunucu' };
  } catch { return null; }
}

export async function githubdanGuncellemeKontrolEt(yerli: AndroidSurumBilgisi): Promise<GuncellemeBilgisi | null> {
  const ozel = envDegeriAl('VITE_GITHUB_RELEASES_REPO');
  const repo = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(ozel) ? ozel : VARSAYILAN_GITHUB_REPO;
  const yerliEtiket = envDegeriAl('VITE_GITHUB_RELEASE_TAG');
  const derlemeMs = Date.parse(envDegeriAl('VITE_DERLEME_ZAMANI')) || 0;
  try {
    const yanit = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } });
    if (!yanit.ok) return null;
    const surum = (await yanit.json()) as { tag_name?: string; name?: string; body?: string; published_at?: string; assets?: Array<{ name?: string; browser_download_url?: string }> };
    const apk = surum.assets?.find((a) => a.name?.toLowerCase().endsWith('.apk') && a.browser_download_url?.startsWith('https://'));
    const etiket = String(surum.tag_name || '').trim();
    if (!apk?.browser_download_url || !etiket) return null;
    const semver = `${etiket} ${surum.name || ''} ${surum.body || ''}`.match(/\bv?(\d+\.\d+\.\d+)\b/i)?.[1];
    const yayinMs = surum.published_at ? Date.parse(surum.published_at) : 0;
    const kayitliEtiket = typeof localStorage !== 'undefined' ? localStorage.getItem(KURULAN_ETIKET_ANAHTARI) : null;
    const guncelMi = yerli.surumKodu <= 1 ? true
      : yerliEtiket ? etiket !== yerliEtiket
      : semver ? surumKarsilastir(semver, yerli.surumAdi) > 0
      : yayinMs > derlemeMs && kayitliEtiket !== etiket;
    if (!guncelMi) return null;
    return { yeniSurumVar: true, mevcutSurumAdi: yerli.surumAdi, mevcutSurumKodu: yerli.surumKodu, yeniSurumAdi: semver || etiket, yeniSurumKodu: yerli.surumKodu + 1, indirmeUrl: apk.browser_download_url, kaynak: 'github', etiket };
  } catch { return null; }
}
