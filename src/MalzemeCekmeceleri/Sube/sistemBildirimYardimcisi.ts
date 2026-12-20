import { SistemBildirimi, SistemBildirimiHam } from '@/src/veritabani/sistemBildirimTipleri';

export function tarihDamgasiCoz(deger: unknown): number | null {
  if (deger === null || deger === undefined || deger === '') return null;
  if (typeof deger === 'number' && Number.isFinite(deger)) return deger < 1e12 ? deger * 1000 : deger;
  const metin = String(deger).trim();
  if (!metin) return null;
  if (/^\d+(\.\d+)?$/.test(metin)) { const sayi = Number(metin); return sayi < 1e12 ? sayi * 1000 : sayi; }
  const norm = /^\d{4}-\d{2}-\d{2}$/.test(metin) ? `${metin}T23:59:59` : /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(metin) ? metin.replace(' ', 'T') : metin;
  const damga = Date.parse(norm);
  return Number.isNaN(damga) ? null : damga;
}

export function bildirimSuresiGecmisMi(kayit: SistemBildirimiHam, simdiMs = Date.now()): boolean {
  const bitis = kayit.son_gecerlilik_tarihi ?? kayit.bitis_tarihi ?? kayit.gecerlilik_bitis ?? kayit.son_tarih ?? kayit.bitis_zamani ?? kayit.expires_at ?? kayit.gecerlilik_tarihi;
  const damga = tarihDamgasiCoz(bitis);
  return damga !== null && damga <= simdiMs;
}

export function subeyeUygunSistemBildirimiMi(kayit: SistemBildirimiHam, subeKimlikleri: string[], simdiMs = Date.now()): boolean {
  if (!(Number(kayit.aktif) === 1 || kayit.aktif === true)) return false;
  if (bildirimSuresiGecmisMi(kayit, simdiMs)) return false;
  const hedefRol = String(kayit.hedef_rol ?? '').trim().toLowerCase();
  if (hedefRol !== 'tumu' && hedefRol !== 'sube') return false;
  const hedefId = String(kayit.hedef_id ?? '').trim();
  if (!hedefId) return true;
  return subeKimlikleri.includes(hedefId);
}

function oncelikCoz(kayit: SistemBildirimiHam): 'bilgi' | 'uyari' | 'acil' {
  const ham = String(kayit.oncelik || kayit.tur || kayit.tip || '').trim().toLowerCase();
  if (ham === 'acil' || ham === 'kritik' || ham === 'yuksek' || ham === 'hata') return 'acil';
  if (ham === 'uyari' || ham === 'dikkat') return 'uyari';
  return 'bilgi';
}

export function sistemBildiriminiNormallestir(kayit: SistemBildirimiHam, okunanlar: Set<string>): SistemBildirimi {
  const id = String(kayit.id || kayit.kimlik || '').trim();
  const hamTarih = kayit.yayin_tarihi ?? kayit.olusturma_tarihi ?? kayit.created_at ?? kayit.tarih;
  const damga = tarihDamgasiCoz(hamTarih);
  return {
    id,
    baslik: String(kayit.baslik || kayit.title || 'Sistem Bildirimi').trim(),
    mesaj: String(kayit.mesaj || kayit.icerik || kayit.detay || kayit.aciklama || kayit.body || '').trim(),
    hedefRol: String(kayit.hedef_rol ?? 'tumu').trim().toLowerCase(),
    hedefId: String(kayit.hedef_id ?? '').trim(),
    tiklamaEylemi: String(kayit.tiklama_eylemi ?? '').trim().toLowerCase(),
    oncelik: oncelikCoz(kayit),
    tarihMetni: damga ? new Date(damga).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '',
    siralamaZamani: damga ?? 0,
    okunduMu: okunanlar.has(id),
  };
}

export function siparisListesineOdakGerekliMi(tiklamaEylemi: string): boolean {
  const eylem = String(tiklamaEylemi || '').trim().toLowerCase();
  return eylem === 'sube_siparisleri' || eylem === 'siparislerim';
}
