import { mariaDbBelgeKaydet, mariaDbKoleksiyonGetir, mariaDbSorgula } from '@/src/veritabani/mariaDbApiIstemcisi';
import { SistemBildirimi, SistemBildirimiHam, SistemBildirimOkumaKaydi } from '@/src/veritabani/sistemBildirimTipleri';
import { sistemBildiriminiNormallestir, subeyeUygunSistemBildirimiMi } from './sistemBildirimYardimcisi';

async function okunanBildirimIdleriniGetir(bildirimIdleri: string[], subeKimlikleri: string[]): Promise<Set<string>> {
  const okunanlar = new Set<string>();
  if (bildirimIdleri.length === 0 || subeKimlikleri.length === 0) return okunanlar;
  const beklenenIdler = bildirimIdleri.flatMap((bId) => subeKimlikleri.map((sId) => `${bId}__${sId}`));
  const beklenenSet = new Set(beklenenIdler);

  let kayitlar: SistemBildirimOkumaKaydi[] = [];
  try {
    kayitlar = await mariaDbSorgula<SistemBildirimOkumaKaydi>({
      koleksiyon: 'sistem_bildirim_okumalari',
      belge_idleri: beklenenIdler,
      maks: 200,
    });
  } catch {
    kayitlar = await mariaDbKoleksiyonGetir<SistemBildirimOkumaKaydi>('sistem_bildirim_okumalari', 300).catch(() => []);
  }

  for (const kayit of kayitlar) {
    const id = String(kayit.id || kayit.kimlik || '').trim();
    if (beklenenSet.has(id)) {
      const ayiracIndex = id.lastIndexOf('__');
      if (ayiracIndex > 0) okunanlar.add(id.slice(0, ayiracIndex));
    } else if (kayit.bildirim_id && kayit.sube_id && subeKimlikleri.includes(String(kayit.sube_id).trim())) {
      okunanlar.add(String(kayit.bildirim_id).trim());
    }
  }
  return okunanlar;
}

export async function sistemBildirimleriniGetir(subeKimlikleri: string[]): Promise<SistemBildirimi[]> {
  const hamListe = await mariaDbKoleksiyonGetir<SistemBildirimiHam>('sistem_bildirimleri', 200);
  const simdiMs = Date.now();
  const uygunlar = hamListe.filter((k) => {
    const id = String(k.id || k.kimlik || '').trim();
    return Boolean(id) && subeyeUygunSistemBildirimiMi(k, subeKimlikleri, simdiMs);
  });
  const bildirimIdleri = uygunlar.map((k) => String(k.id || k.kimlik || '').trim());
  const okunanlar = await okunanBildirimIdleriniGetir(bildirimIdleri, subeKimlikleri);

  return uygunlar
    .map((k) => sistemBildiriminiNormallestir(k, okunanlar))
    .sort((a, b) => b.siralamaZamani - a.siralamaZamani || b.id.localeCompare(a.id));
}

export async function sistemBildirimiOkunduKaydet(bildirimId: string, subeId: string): Promise<boolean> {
  const temizBildirimId = String(bildirimId || '').trim();
  const temizSubeId = String(subeId || '').trim();
  if (!temizBildirimId || !temizSubeId) return false;
  const belgeId = `${temizBildirimId}__${temizSubeId}`;
  return mariaDbBelgeKaydet(
    'sistem_bildirim_okumalari',
    belgeId,
    { id: belgeId, rol: 'sube', bildirim_id: temizBildirimId, sube_id: temizSubeId, okundu_mu: true, okunma_tarihi: new Date().toISOString() },
    true
  );
}
