import { TedarikciHakedis } from '@/src/veritabani/SubeTipleri';
import { belgeGetir, belgeKaydet, subeKoleksiyonuGetir, subeKoleksiyonunuCanliDinle } from '@/src/veritabani/phpApiKoleksiyonServisi';
import { patronBildirimiEkle } from '@/src/MalzemeCekmeceleri/PatronBildirimServisi';
import { hukukiOnayDamgalaVeKaydet } from '@/src/MalzemeCekmeceleri/Hukuki/hukukiDelilServisi';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';

function epostaTemizle(deger: unknown): string {
  return deger === undefined || deger === null ? '' : String(deger).trim();
}

export async function tedarikciHakedisKaydet(hakedis: TedarikciHakedis): Promise<boolean> {
  if (!hakedis.sube_id) return false;
  const yetki = yetkiliYazmaIzniniDogrula(hakedis.sube_id);
  if (!yetki.yetkili) throw new Error(yetki.hata || 'Yetkisiz hak ediş yazma denemesi.');
  const temizEposta = epostaTemizle(hakedis.eposta ?? (hakedis as { e_posta?: unknown }).e_posta);
  const kayitVerisi: TedarikciHakedis = {
    ...hakedis,
    ...(temizEposta ? { eposta: temizEposta } : {}),
  };
  const ok = await belgeKaydet('tedarikci_hakedisleri', hakedis.id, kayitVerisi);
  if (!ok) throw new Error('Tedarikçi hak edişi veritabanına kaydedilemedi.');
  patronBildirimiEkle('hakedis_talebi', 'Yeni Şube Tedarikçi Hak Edişi 💰', `${hakedis.tedarikci_adi} tedarikçisinin ${hakedis.toplam_hakedis} ₺ tutarındaki hak edişi patron onayına sunuldu.`, hakedis.id, { subeId: hakedis.sube_id });
  void hukukiOnayDamgalaVeKaydet({
    islemTuru: 'hakedis', sozlesmeTuru: 'tedarikci_hakedis_mutabakati', ilgiliKayitId: hakedis.id,
    ekDetay: `Şube: ${hakedis.sube_adi} (${hakedis.sube_id}) | Tedarikçi: ${hakedis.tedarikci_adi} | Ürün: ${hakedis.urun_adi} (${hakedis.teslim_adedi} adet) | Tutar: ${hakedis.toplam_hakedis} ₺`,
  });
  return true;
}

export async function tedarikciHakedisleriGetir(subeId: string): Promise<TedarikciHakedis[]> {
  if (!subeId) return [];
  const liste = await subeKoleksiyonuGetir<TedarikciHakedis>('tedarikci_hakedisleri', subeId);
  return (liste || []).filter((h) => h.sube_id === subeId);
}

export function tedarikciHakedisleriniCanliDinle(subeId: string, onGuncelle: (h: TedarikciHakedis[]) => void, onHata?: (e: Error) => void): () => void {
  if (!subeId) return () => {};
  return subeKoleksiyonunuCanliDinle<TedarikciHakedis>('tedarikci_hakedisleri', subeId, (liste) => onGuncelle((liste || []).filter((h) => h.sube_id === subeId)), onHata);
}

export async function tedarikciHakedisDurumuGuncelle(
  hakedisId: string,
  yeniDurum: 'onaylandi' | 'odendi' | 'beklemede' | 'reddedildi' | 'iptal',
  bilinenHakedis?: Partial<TedarikciHakedis>
): Promise<boolean> {
  if (!yetkiliYazmaIzniniDogrula(bilinenHakedis?.sube_id).yetkili) return false;
  const mevcut = bilinenHakedis ?? await belgeGetir<TedarikciHakedis>('tedarikci_hakedisleri', hakedisId).catch(() => null);
  const temizEposta = epostaTemizle(mevcut?.eposta ?? (mevcut as { e_posta?: unknown } | null)?.e_posta);
  const guncelVeri: Record<string, unknown> = {
    durum: yeniDurum,
    ...(mevcut?.sube_id ? { sube_id: mevcut.sube_id } : {}),
    ...(temizEposta ? { eposta: temizEposta } : {}),
  };
  return belgeKaydet('tedarikci_hakedisleri', hakedisId, guncelVeri);
}
