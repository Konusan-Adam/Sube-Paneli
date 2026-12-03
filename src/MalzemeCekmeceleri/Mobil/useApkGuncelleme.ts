import { useCallback, useEffect, useState } from 'react';
import { androidApkGuncelle, androidSurumBilgisiAl } from './AndroidKopruServisi';
import { GuncellemeBilgisi, githubdanGuncellemeKontrolEt, kurulanEtiketiKaydet, sunucudanGuncellemeKontrolEt, surumKarsilastir } from './apkSurumKontrolServisi';

export type { GuncellemeBilgisi };
type OtaDurumu = 'bosta' | 'indiriliyor' | 'kurulum_baslatildi' | 'izin_gerekli' | 'hata';

function semverMi(deger: string): boolean {
  return /^v?\d+\.\d+\.\d+$/i.test(deger.trim());
}

export function useApkGuncelleme() {
  const [guncelleme, setGuncelleme] = useState<GuncellemeBilgisi | null>(null);
  const [otaDurum, setOtaDurum] = useState<OtaDurumu>('bosta');
  const [otaMesaj, setOtaMesaj] = useState<string>('');
  const [gizlendi, setGizlendi] = useState<boolean>(false);

  const kontrolEt = useCallback(async () => {
    const yerli = androidSurumBilgisiAl();
    if (!yerli?.native) return;
    const [sunucu, github] = await Promise.all([sunucudanGuncellemeKontrolEt(yerli), githubdanGuncellemeKontrolEt(yerli)]);
    const bulunan = github && sunucu
      ? (semverMi(github.yeniSurumAdi) && surumKarsilastir(sunucu.yeniSurumAdi, github.yeniSurumAdi) > 0 ? sunucu : github)
      : (github || sunucu);
    if (bulunan) setGuncelleme(bulunan);
  }, []);

  useEffect(() => { void kontrolEt(); }, [kontrolEt]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const dinle = (olay: Event) => {
      const detay = (olay as CustomEvent<{ durum?: string; mesaj?: string }>).detail;
      if (!detay) return;
      if (detay.durum === 'indiriliyor') { setOtaDurum('indiriliyor'); setOtaMesaj('Yeni APK indiriliyor...'); }
      else if (detay.durum === 'kurulum_baslatildi') { kurulanEtiketiKaydet(guncelleme?.etiket); setOtaDurum('kurulum_baslatildi'); setOtaMesaj('Kurulum penceresi açıldı.'); }
      else if (detay.durum === 'hata') {
        setOtaDurum('hata');
        const ham = typeof detay.mesaj === 'string' ? detay.mesaj.trim() : '';
        const turkce = /[çğıöşüÇĞİÖŞÜ]/.test(ham) || ham.startsWith('Sunucu HTTP');
        setOtaMesaj(turkce ? ham : 'Güncelleme indirilemedi. Lütfen bağlantınızı kontrol edin.');
      }
    };
    window.addEventListener('afyon-ota-durum', dinle);
    return () => window.removeEventListener('afyon-ota-durum', dinle);
  }, [guncelleme?.etiket]);

  const simdiGuncelle = () => {
    if (!guncelleme?.indirmeUrl) return;
    const yanit = androidApkGuncelle(guncelleme.indirmeUrl);
    if (yanit === 'kurulum_izni_gerekli') {
      setOtaDurum('izin_gerekli');
      setOtaMesaj('Lütfen açılan ayarlardan uygulama kurulum izni verip tekrar dokunun.');
    } else if (yanit === 'baslatildi') { setOtaDurum('indiriliyor'); setOtaMesaj('Yeni sürüm indiriliyor...'); }
    else { setOtaDurum('hata'); setOtaMesaj('Güncelleme başlatılamadı.'); }
  };

  return { guncelleme: gizlendi ? null : guncelleme, otaDurum, otaMesaj, simdiGuncelle, uyariyiKapat: () => setGizlendi(true) };
}
