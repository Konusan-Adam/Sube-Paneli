import { SubeDegerlendirme, SubeDegerlendirmeHam, SubeDegerlendirmeOzeti } from '@/src/veritabani/subeDegerlendirmeTipleri';

function gecerliPuanMi(deger: unknown): number | null {
  if (deger === undefined || deger === null || deger === '') return null;
  const sayi = Number(deger);
  if (!Number.isFinite(sayi) || sayi <= 0 || sayi > 5) return null;
  return Number(sayi.toFixed(1));
}

export function degerlendirmeOnayliMi(kayit: SubeDegerlendirmeHam): boolean {
  const ham = kayit.onayli_mi;
  if (ham === true || ham === 1) return true;
  const metin = String(ham ?? '').trim().toLowerCase();
  return metin === 'true' || metin === '1' || metin === 'evet';
}

export function subeyeUygunDegerlendirmeMi(kayit: SubeDegerlendirmeHam, subeKimlikSet: Set<string>): boolean {
  if (!degerlendirmeOnayliMi(kayit)) return false;
  const kayitSubeId = String(kayit.sube_id || '').trim();
  const temizTur = String(kayit.tur || '').trim().toLowerCase();
  const subeEslesiyor = Boolean(kayitSubeId && subeKimlikSet.has(kayitSubeId));
  if (!subeEslesiyor) return false;
  if (!temizTur) return true;
  return temizTur === 'sube' || temizTur === 'gel_al' || temizTur === 'gel-al';
}

export function degerlendirmeyiNormallestir(kayit: SubeDegerlendirmeHam): SubeDegerlendirme {
  const id = String(kayit.id || kayit.kimlik || '').trim();
  const hamTarih = String(kayit.olusturma_tarihi || kayit.tarih || kayit.created_at || '').trim();
  const zaman = hamTarih ? Date.parse(hamTarih) : 0;
  return {
    id,
    sube_id: String(kayit.sube_id || '').trim(),
    sube_adi: String(kayit.sube_adi || '').trim(),
    tur: String(kayit.tur || 'sube').trim(),
    onayli_mi: true,
    musteri_adi: String(kayit.musteri_adi || '').trim() || 'Misafir Müşteri',
    siparis_kodu: String(kayit.siparis_kodu || kayit.siparis_id || '').trim(),
    puan: gecerliPuanMi(kayit.puan),
    lezzet_puani: gecerliPuanMi(kayit.lezzet_puani),
    hijyen_puani: gecerliPuanMi(kayit.hijyen_puani),
    yorum: String(kayit.yorum || kayit.metin || kayit.aciklama || '').trim(),
    yanit: String(kayit.yanit || '').trim(),
    tarih: hamTarih,
    siralamaZamani: Number.isFinite(zaman) ? zaman : 0,
  };
}

export function degerlendirmeOzetiHesapla(liste: SubeDegerlendirme[]): SubeDegerlendirmeOzeti {
  let lezzetToplam = 0;
  let lezzetSayisi = 0;
  let hijyenToplam = 0;
  let hijyenSayisi = 0;

  for (const d of liste) {
    if (d.lezzet_puani !== null) {
      lezzetToplam += d.lezzet_puani;
      lezzetSayisi += 1;
    }
    if (d.hijyen_puani !== null) {
      hijyenToplam += d.hijyen_puani;
      hijyenSayisi += 1;
    }
  }

  return {
    toplamSayi: liste.length,
    ortalamaLezzet: lezzetSayisi > 0 ? Number((lezzetToplam / lezzetSayisi).toFixed(1)) : null,
    ortalamaHijyen: hijyenSayisi > 0 ? Number((hijyenToplam / hijyenSayisi).toFixed(1)) : null,
    lezzetPuanSayisi: lezzetSayisi,
    hijyenPuanSayisi: hijyenSayisi,
  };
}

export function degerlendirmeTarihMetni(tarih: string): string {
  if (!tarih) return 'Tarih belirtilmedi';
  const d = new Date(tarih);
  if (Number.isNaN(d.getTime())) return tarih;
  return d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
}
