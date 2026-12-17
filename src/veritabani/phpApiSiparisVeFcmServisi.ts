import { mariaDbGetIstek, mariaDbKaydiNormallestir, mariaDbPostIstek } from './mariaDbYardimcisi';
import { koleksiyonDegisimiBildir } from './veriOlayDagiticisi';

export interface AktifSiparislerYaniti<T> {
  veriler: T[];
  sunucuZamani: string;
  degisiklikVar: boolean;
  tamListe: boolean;
}

export async function phpApiAktifSiparislerGetir<T>(parametreler: {
  koleksiyon?: 'siparisler' | 'sube_siparisleri' | 'patron_bildirimleri' | string;
  subeId?: string;
  mutfakId?: string;
  kuryeId?: string;
  rol?: string;
  sonZaman?: string;
  maks?: number;
}): Promise<AktifSiparislerYaniti<T>> {
  const sonuc = await mariaDbGetIstek<T>({
    islem: 'aktif_siparisler_getir',
    koleksiyon: parametreler.koleksiyon || 'sube_siparisleri',
    rol: parametreler.rol || 'sube',
    sube_id: parametreler.subeId || '',
    mutfak_id: parametreler.mutfakId || '',
    kurye_id: parametreler.kuryeId || '',
    son_zaman: parametreler.sonZaman || '',
    maks: parametreler.maks ?? 100,
  });
  if (sonuc.durum !== 'basarili') throw new Error(sonuc.mesaj || 'Aktif kayıtlar okunamadı.');
  const veriler = Array.isArray(sonuc.veriler) ? sonuc.veriler.map((v) => mariaDbKaydiNormallestir<T>(v)) : [];
  const sunucuZamani = String(sonuc.sunucu_zamani || sonuc.son_zaman || parametreler.sonZaman || '');
  const degisiklikVar = sonuc.degisiklik_var !== false && !sonuc.degismedi;
  return { veriler, sunucuZamani, degisiklikVar, tamListe: Boolean(sonuc.tam_liste) };
}

export async function phpApiSiparisOlusturAtomik(siparis: Record<string, unknown>): Promise<boolean> {
  const subeId = String(siparis.sube_id || '').trim();
  const belgeId = String(siparis.id || '').trim();
  const sonuc = await mariaDbPostIstek<Record<string, unknown>>('siparis_olustur_atomik', {
    koleksiyon: 'sube_siparisleri',
    belge_id: belgeId,
    sube_id: subeId,
    veri: siparis,
    siparis,
    kalemler: Array.isArray(siparis.urunler) ? siparis.urunler : [],
  });
  if (sonuc.durum !== 'basarili') return false;
  koleksiyonDegisimiBildir('sube_siparisleri');
  koleksiyonDegisimiBildir('sube_stoklari');
  return true;
}

export async function phpApiFcmTokenKaydet(parametreler: {
  koleksiyon: 'mutfaklar' | 'gel_al_subeleri' | 'kullanicilar';
  hedef_tablo: 'mutfaklar' | 'gel_al_subeleri' | 'kullanicilar';
  hedef_id: string;
  fcm_token: string;
  kullanici_id?: string;
  rol?: string;
}): Promise<boolean> {
  if (!parametreler.hedef_id || !parametreler.fcm_token) return false;
  const sonuc = await mariaDbPostIstek<Record<string, unknown>>('fcm_token_kaydet', parametreler);
  return sonuc.durum === 'basarili';
}
