import { mariaDbBelgeKaydet, mariaDbKoleksiyonGetir, mariaDbSorgula } from '@/src/veritabani/mariaDbApiIstemcisi';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { SubeDegerlendirme, SubeDegerlendirmeHam } from '@/src/veritabani/subeDegerlendirmeTipleri';
import { degerlendirmeyiNormallestir, subeyeUygunDegerlendirmeMi } from './subeDegerlendirmeYardimcisi';

export async function subeDegerlendirmeleriniGetir(subeKimlikleri: string[]): Promise<SubeDegerlendirme[]> {
  const temizKimlikler = Array.from(new Set(subeKimlikleri.map((x) => String(x || '').trim()).filter(Boolean)));
  if (temizKimlikler.length === 0) return [];
  const kimlikSet = new Set(temizKimlikler);

  let hamKayitlar: SubeDegerlendirmeHam[] = [];
  try {
    hamKayitlar =
      temizKimlikler.length === 1
        ? await mariaDbSorgula<SubeDegerlendirmeHam>({
            koleksiyon: 'degerlendirmeler',
            alan: 'sube_id',
            deger: temizKimlikler[0],
            maks: 200,
          })
        : await mariaDbSorgula<SubeDegerlendirmeHam>({
            koleksiyon: 'degerlendirmeler',
            alan: 'sube_id',
            degerler: temizKimlikler,
            maks: 200,
          });
  } catch {
    hamKayitlar = await mariaDbKoleksiyonGetir<SubeDegerlendirmeHam>('degerlendirmeler', 300);
  }

  return hamKayitlar
    .filter((k) => Boolean(String(k.id || k.kimlik || '').trim()) && subeyeUygunDegerlendirmeMi(k, kimlikSet))
    .map(degerlendirmeyiNormallestir)
    .sort((a, b) => b.siralamaZamani - a.siralamaZamani || b.id.localeCompare(a.id));
}

export async function subeDegerlendirmeYanitiKaydet(
  degerlendirmeId: string,
  subeId: string,
  yanit: string
): Promise<{ basarili: boolean; hata?: string }> {
  const temizId = String(degerlendirmeId || '').trim();
  const temizSubeId = String(subeId || '').trim();
  const temizYanit = String(yanit || '').trim().slice(0, 400);
  const yetki = yetkiliYazmaIzniniDogrula(temizSubeId);
  if (!yetki.yetkili) return { basarili: false, hata: yetki.hata || 'Yanıt vermek için yetkiniz yok.' };
  if (!temizId || !temizSubeId) return { basarili: false, hata: 'Geçersiz değerlendirme kaydı.' };
  if (!temizYanit) return { basarili: false, hata: 'Lütfen yanıt metni giriniz.' };

  const ok = await mariaDbBelgeKaydet(
    'degerlendirmeler',
    temizId,
    { id: temizId, sube_id: temizSubeId, yanit: temizYanit, yanit_tarihi: new Date().toISOString() },
    true
  );
  return ok ? { basarili: true } : { basarili: false, hata: 'Yanıt sunucuya kaydedilemedi.' };
}
