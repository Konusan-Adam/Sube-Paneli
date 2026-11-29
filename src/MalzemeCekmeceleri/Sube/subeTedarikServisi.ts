import { collection, doc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { TedarikciHakedis, SubeUrunu, SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import {
  belgeKaydet,
  subeKoleksiyonuGetir,
  subeKoleksiyonunuCanliDinle,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { firebaseHatasiniTurkcelestir } from '@/src/veritabani/firebaseHataMesaji';
import { patronBildirimiEkle } from '@/src/MalzemeCekmeceleri/PatronBildirimServisi';
import { hukukiOnayDamgalaVeKaydet } from '@/src/MalzemeCekmeceleri/Hukuki/hukukiDelilServisi';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';

export interface TedarikTeslimatGirdisi {
  subeId: string;
  subeAdi: string;
  tedarikciId: string;
  tedarikciAdi: string;
  yemek: YemekTipi | null;
  ozelUrunAdi?: string;
  ozelUrunKategorisi?: string;
  mevcutSubeUrunleri: SubeUrunu[];
  teslimAdedi: number;
  birimAlisFiyati: number;
  satisFiyati: number;
}

export interface TedarikTeslimatSonucu {
  basarili: boolean;
  stokEklendi?: boolean;
  hata?: string;
  urunId?: string;
}

export async function onayliMutfaklariGetir(): Promise<{
  mutfaklar: MutfakTipi[];
  hata?: string;
}> {
  if (!canliFirebaseAktifMi()) {
    return { mutfaklar: [], hata: 'Veritabanı bağlantısı aktif değil.' };
  }
  try {
    const snap = await getDocs(collection(firebaseVeritabani, 'mutfaklar'));
    const liste = snap.docs
      .map((d) => {
        const veri = d.data() as MutfakTipi;
        return {
          ...veri,
          id: veri.id || d.id,
          kimlik: veri.kimlik || d.id,
          ad: veri.ad || veri.mutfak_adi || d.id,
        };
      })
      .filter((m) => m.onayli_mi !== false)
      .sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
    return { mutfaklar: liste };
  } catch (err) {
    console.warn('Onaylı mutfaklar okuma uyarısı:', err);
    return {
      mutfaklar: [],
      hata: firebaseHatasiniTurkcelestir(err, 'Mutfak listesi yüklenemedi.'),
    };
  }
}

export async function mutfakYemekleriniGetir(mutfakId: string): Promise<{
  yemekler: YemekTipi[];
  hata?: string;
}> {
  if (!canliFirebaseAktifMi() || !mutfakId) {
    return { yemekler: [] };
  }
  try {
    const q = query(
      collection(firebaseVeritabani, 'yemekler'),
      where('mutfak_id', '==', mutfakId)
    );
    const snap = await getDocs(q);
    const liste = snap.docs
      .map((d) => {
        const veri = d.data() as YemekTipi;
        return {
          ...veri,
          id: veri.id || d.id,
          baslik: veri.baslik || '',
          aciklama: veri.aciklama || '',
          kategori: veri.kategori || 'Ev Yemekleri',
          gorsel_url: veri.gorsel_url || '',
          fiyat: Number(veri.fiyat) || 0,
        };
      })
      .filter((y) => Boolean(y.baslik))
      .sort((a, b) => (a.baslik || '').localeCompare(b.baslik || '', 'tr'));
    return { yemekler: liste };
  } catch (err) {
    console.warn('Mutfak yemekleri okuma uyarısı:', err);
    return {
      yemekler: [],
      hata: firebaseHatasiniTurkcelestir(err, 'Seçilen mutfağın yemekleri yüklenemedi.'),
    };
  }
}

export async function tedarikciHakedisKaydet(hakedis: TedarikciHakedis): Promise<boolean> {
  if (!hakedis.sube_id) return false;
  const yetki = yetkiliYazmaIzniniDogrula(hakedis.sube_id);
  if (!yetki.yetkili) {
    throw new Error(yetki.hata || 'Yetkisiz hak ediş yazma denemesi.');
  }
  if (canliFirebaseAktifMi()) {
    await setDoc(doc(firebaseVeritabani, 'tedarikci_hakedisleri', hakedis.id), hakedis, {
      merge: true,
    });
    patronBildirimiEkle(
      'hakedis_talebi',
      'Yeni Şube Tedarikçi Hak Edişi 💰',
      `${hakedis.tedarikci_adi} tedarikçisinin ${hakedis.toplam_hakedis} ₺ tutarındaki hak edişi patron onayına sunuldu.`,
      hakedis.id,
      { subeId: hakedis.sube_id }
    );
    void hukukiOnayDamgalaVeKaydet({
      islemTuru: 'hakedis',
      sozlesmeTuru: 'tedarikci_hakedis_mutabakati',
      ilgiliKayitId: hakedis.id,
      ekDetay: `Şube: ${hakedis.sube_adi} (${hakedis.sube_id}) | Tedarikçi: ${hakedis.tedarikci_adi} | Ürün: ${hakedis.urun_adi} (${hakedis.teslim_adedi} adet) | Tutar: ${hakedis.toplam_hakedis} ₺`,
    });
    return true;
  }
  return false;
}

export async function subeTedarikTeslimatiOnaylaVeKaydet(
  girdi: TedarikTeslimatGirdisi
): Promise<TedarikTeslimatSonucu> {
  const yetki = yetkiliYazmaIzniniDogrula(girdi.subeId);
  if (!yetki.yetkili) {
    return { basarili: false, hata: yetki.hata || 'Bu işlem için yetkiniz yok.' };
  }
  if (!canliFirebaseAktifMi()) {
    return { basarili: false, hata: 'Veritabanı bağlantısı aktif değil.' };
  }

  const subeId = girdi.subeId.trim();
  const subeAdi = girdi.subeAdi.trim();
  const tedarikciId = girdi.tedarikciId.trim();
  const tedarikciAdi = girdi.tedarikciAdi.trim();
  const yemekId = girdi.yemek?.id?.trim() || '';
  const urunAdi = (girdi.yemek?.baslik || girdi.ozelUrunAdi || '').trim();
  const urunAciklama = (girdi.yemek?.aciklama || '').trim();
  const urunKategori = (girdi.yemek?.kategori || girdi.ozelUrunKategorisi || 'Ev Yemekleri').trim();
  const urunGorselUrl = (girdi.yemek?.gorsel_url || '').trim();
  const teslimAdedi = Math.floor(Number(girdi.teslimAdedi) || 0);
  const birimAlisFiyati = Number(girdi.birimAlisFiyati) || 0;
  const satisFiyati = Number(girdi.satisFiyati) || 0;

  if (!subeId || !tedarikciId || !tedarikciAdi) {
    return { basarili: false, hata: 'Lütfen onaylı bir mutfak / tedarikçi seçiniz.' };
  }
  if (!urunAdi) {
    return { basarili: false, hata: 'Lütfen teslim alınan ürünü seçiniz veya ürün adını yazınız.' };
  }
  if (teslimAdedi < 1) {
    return { basarili: false, hata: 'Teslim adedi en az 1 olmalıdır.' };
  }
  if (birimAlisFiyati < 0 || satisFiyati < 0) {
    return { basarili: false, hata: 'Alış ve satış fiyatları negatif olamaz.' };
  }

  // 1. Şubenin mevcut sube_stoklari kayıtlarını tazeleyerek aynı yemek_id / ürün adı kontrolünü yap
  let guncelStokListesi = girdi.mevcutSubeUrunleri.filter((u) => u.sube_id === subeId);
  try {
    const canliStok = await subeKoleksiyonuGetir<SubeUrunu>('sube_stoklari', subeId);
    if (canliStok.length > 0) {
      guncelStokListesi = canliStok.filter((u) => u.sube_id === subeId);
    }
  } catch {
    // Ön okuma başarısızsa mevcut liste üzerinden devam et
  }

  const normalizeAd = urunAdi.toLocaleLowerCase('tr');
  const mevcutUrun = guncelStokListesi.find(
    (u) =>
      u.sube_id === subeId &&
      ((yemekId && u.yemek_id === yemekId) ||
        (u.ad && u.ad.trim().toLocaleLowerCase('tr') === normalizeAd))
  );

  let hedefUrunId = mevcutUrun?.id || '';

  try {
    if (mevcutUrun && hedefUrunId) {
      const yeniStok = (Number(mevcutUrun.stok_adedi) || 0) + teslimAdedi;
      const yeniGunlukGelen = (Number(mevcutUrun.gunluk_gelen_adet) || 0) + teslimAdedi;

      await setDoc(
        doc(firebaseVeritabani, 'sube_stoklari', hedefUrunId),
        {
          stok_adedi: yeniStok,
          gunluk_gelen_adet: yeniGunlukGelen,
          alis_fiyati: birimAlisFiyati,
          fiyat: satisFiyati,
          tedarikci_id: tedarikciId,
          tedarikci_adi: tedarikciAdi,
          hazir_mi: true,
          gunluk_taze_mi: true,
          ...(yemekId ? { yemek_id: yemekId } : {}),
          ...(!mevcutUrun.aciklama && urunAciklama ? { aciklama: urunAciklama } : {}),
          ...(!mevcutUrun.kategori && urunKategori ? { kategori: urunKategori } : {}),
          ...(!mevcutUrun.gorsel_url && urunGorselUrl ? { gorsel_url: urunGorselUrl } : {}),
        },
        { merge: true }
      );
    } else {
      const temizSube = subeId.replace(/[^a-zA-Z0-9_-]/g, '');
      if (!temizSube) {
        return { basarili: false, hata: 'Geçerli bir aktif şube kimliği bulunamadı.' };
      }
      const temizYemek = yemekId
        ? yemekId.replace(/[^a-zA-Z0-9_-]/g, '')
        : `ozel_${Date.now()}`;
      hedefUrunId = `sube_stok_${temizSube}_${temizYemek}`;

      const yeniUrun: SubeUrunu = {
        id: hedefUrunId,
        sube_id: subeId,
        yemek_id: yemekId,
        ad: urunAdi,
        aciklama: urunAciklama,
        fiyat: satisFiyati,
        gorsel_url: urunGorselUrl,
        stok_adedi: teslimAdedi,
        kategori: urunKategori,
        marka: 'Afyon Ev Lezzetleri',
        hazir_mi: true,
        gunluk_taze_mi: true,
        tedarikci_id: tedarikciId,
        tedarikci_adi: tedarikciAdi,
        alis_fiyati: birimAlisFiyati,
        gunluk_gelen_adet: teslimAdedi,
        satilan_adet: 0,
      };

      await setDoc(doc(firebaseVeritabani, 'sube_stoklari', hedefUrunId), yeniUrun);
    }
  } catch (stokHata) {
    console.warn('Şube stoğu yazma uyarısı:', stokHata);
    return {
      basarili: false,
      stokEklendi: false,
      hata: firebaseHatasiniTurkcelestir(
        stokHata,
        'Ürün şube stoğuna kaydedilemedi. Lütfen veritabanı yetkilerini kontrol edin.'
      ),
    };
  }

  // 2. Aynı işlemde tedarikci_hakedisleri kaydını oluştur (mutfağın yemekler stoğuna dokunulmaz)
  const toplamHakedis = Number((teslimAdedi * birimAlisFiyati).toFixed(2));
  const hakedisKaydi: TedarikciHakedis = {
    id: `tedarik-${Date.now()}`,
    sube_id: subeId,
    sube_adi: subeAdi,
    tedarikci_id: tedarikciId,
    tedarikci_adi: tedarikciAdi,
    urun_id: hedefUrunId,
    urun_adi: urunAdi,
    teslim_adedi: teslimAdedi,
    satilan_adet: 0,
    birim_alis_fiyati: birimAlisFiyati,
    toplam_hakedis: toplamHakedis,
    durum: 'beklemede',
    tarih: new Date().toISOString(),
  };

  try {
    await tedarikciHakedisKaydet(hakedisKaydi);
    return { basarili: true, stokEklendi: true, urunId: hedefUrunId };
  } catch (hakedisHata) {
    console.warn('Tedarikçi hakediş kaydı uyarısı:', hakedisHata);
    return {
      basarili: false,
      stokEklendi: true,
      urunId: hedefUrunId,
      hata:
        'Ürün şube stoğuna eklendi ancak tedarikçi hak edişi kaydedilirken yetki veya bağlantı sorunu oluştu.',
    };
  }
}

export async function tedarikciHakedisleriGetir(subeId: string): Promise<TedarikciHakedis[]> {
  if (!canliFirebaseAktifMi() || !subeId) return [];
  const liste = await subeKoleksiyonuGetir<TedarikciHakedis>('tedarikci_hakedisleri', subeId);
  return (liste || []).filter((h) => h.sube_id === subeId);
}

export function tedarikciHakedisleriniCanliDinle(
  subeId: string,
  onGuncelle: (hakedisler: TedarikciHakedis[]) => void,
  onHata?: (hata: Error) => void
): () => void {
  if (!canliFirebaseAktifMi() || !subeId) return () => {};
  return subeKoleksiyonunuCanliDinle<TedarikciHakedis>(
    'tedarikci_hakedisleri',
    subeId,
    (liste) => {
      const filtrelenmis = (liste || []).filter((h) => h.sube_id === subeId);
      onGuncelle(filtrelenmis);
    },
    onHata
  );
}

export async function tedarikciHakedisDurumuGuncelle(
  hakedisId: string,
  yeniDurum: 'onaylandi' | 'odendi' | 'beklemede' | 'reddedildi'
): Promise<boolean> {
  const yetki = yetkiliYazmaIzniniDogrula();
  if (!yetki.yetkili) return false;
  if (canliFirebaseAktifMi()) {
    return belgeKaydet('tedarikci_hakedisleri', hakedisId, { durum: yeniDurum });
  }
  return false;
}

export function subeGunlukRaporHesapla(
  _urunler: SubeUrunu[],
  hakedisler: TedarikciHakedis[],
  siparisler: SubeSiparisi[]
) {
  const tamamlananSiparisler = siparisler.filter((s) => s.durum === 'teslim_edildi');
  const toplamCiro = tamamlananSiparisler.reduce((toplam, s) => toplam + (s.toplam_tutar || 0), 0);
  const toplamTedarikciMaliyeti = hakedisler.reduce((toplam, h) => toplam + (h.toplam_hakedis || 0), 0);
  const netSubeKari = Math.max(0, toplamCiro - toplamTedarikciMaliyeti);

  return {
    toplamCiro,
    toplamTedarikciMaliyeti,
    netSubeKari,
    toplamTeslimat: tamamlananSiparisler.length,
    bekleyenHakedis: hakedisler.filter((h) => h.durum === 'beklemede').length,
  };
}
