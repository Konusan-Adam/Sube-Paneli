import { AndroidSurumBilgisi, yerliAndroidOrtamindaMi } from './AndroidKopruServisi';

export interface GuncellemeBilgisi {
  yeniSurumVar: boolean; mevcutSurumAdi: string; mevcutSurumKodu: number;
  yeniSurumAdi: string; yeniSurumKodu: number; indirmeUrl: string; kaynak: 'sunucu' | 'github';
}

function surumKarsilastir(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0) ? 1 : -1;
  }
  return 0;
}

function sunucuTabanAdresiAl(): string {
  const ozel = typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL
    ? String(import.meta.env.VITE_API_BASE_URL).trim().replace(/\/+$/, '') : '';
  if (ozel) return ozel;
  return yerliAndroidOrtamindaMi() ? 'https://ais-pre-n7odpzo4uwztdphrws42tc-546261314622.europe-west2.run.app' : '';
}

export async function sunucudanGuncellemeKontrolEt(yerli: AndroidSurumBilgisi): Promise<GuncellemeBilgisi | null> {
  try {
    const taban = sunucuTabanAdresiAl();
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
  const repo = typeof import.meta !== 'undefined' && import.meta.env?.VITE_GITHUB_RELEASES_REPO
    ? String(import.meta.env.VITE_GITHUB_RELEASES_REPO).trim() : '';
  if (!repo || !/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo)) return null;
  try {
    const yanit = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!yanit.ok) return null;
    const surum = (await yanit.json()) as { tag_name?: string; assets?: Array<{ name?: string; browser_download_url?: string }> };
    const etiket = String(surum.tag_name || '').replace(/^v/i, '');
    const apk = surum.assets?.find((a) => a.name?.endsWith('.apk') && a.browser_download_url?.startsWith('https://'));
    if (!etiket || !apk?.browser_download_url || surumKarsilastir(etiket, yerli.surumAdi) <= 0) return null;
    return { yeniSurumVar: true, mevcutSurumAdi: yerli.surumAdi, mevcutSurumKodu: yerli.surumKodu, yeniSurumAdi: etiket, yeniSurumKodu: yerli.surumKodu + 1, indirmeUrl: apk.browser_download_url, kaynak: 'github' };
  } catch { return null; }
}
