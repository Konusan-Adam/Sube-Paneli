import { useEffect } from 'react';
import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { yetkiliSubeKullanicisiMi } from '@/src/MalzemeCekmeceleri/Kullanici/kullaniciGirisServisi';
import { aktifYetkiliOturumuAyarla, aktifYetkiliOturumuTemizle } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';
import { auth, canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeyiCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { androidOturumBildir, androidOturumKapatBildir, androidZilAyariniSenkronizeEt } from '@/src/MalzemeCekmeceleri/Mobil/AndroidKopruServisi';
import { OTURUM_ANAHTARI } from './oturumDepolamaYardimcisi';

export function useOturumGuvenlikIzleyici(
  rolYetkiliMi: boolean,
  aktifKullanici: Kullanici | null,
  aktifSubeId: string,
  cikisYap: () => void,
  onYetkisizMesaj: (mesaj: string) => void
) {
  useEffect(() => {
    if (typeof window === 'undefined' || rolYetkiliMi) return;
    const yol = window.location.pathname || '/';
    if ((yol !== '/' && yol !== '/index.html') || Boolean(window.location.hash)) {
      try { window.history.replaceState(null, '', '/'); } catch {}
      onYetkisizMesaj('Yönetim ekranlarına doğrudan URL ile erişmek için onaylı şube yöneticisi oturumu açmalısınız.');
    }
  }, [rolYetkiliMi, onYetkisizMesaj]);

  useEffect(() => {
    let iptal = false;
    if (rolYetkiliMi && aktifKullanici) {
      aktifYetkiliOturumuAyarla(aktifKullanici, aktifSubeId);
      try { localStorage.setItem(OTURUM_ANAHTARI, JSON.stringify(aktifKullanici)); } catch {}
      if (!aktifSubeId) return () => { iptal = true; };
      void (async () => {
        let belirtec = '';
        try { if (auth.currentUser) belirtec = await auth.currentUser.getIdToken(); } catch {}
        if (!iptal) { androidOturumBildir(aktifKullanici, belirtec, aktifSubeId); androidZilAyariniSenkronizeEt(); }
      })();
    } else {
      aktifYetkiliOturumuTemizle();
      try { localStorage.removeItem(OTURUM_ANAHTARI); } catch {}
      androidOturumKapatBildir();
    }
    return () => { iptal = true; };
  }, [rolYetkiliMi, aktifKullanici, aktifSubeId]);

  const belgeId = String(aktifKullanici?.id || aktifKullanici?.kimlik || '').trim();
  useEffect(() => {
    if (!rolYetkiliMi || !belgeId || !canliFirebaseAktifMi()) return;
    return belgeyiCanliDinle<Kullanici>('kullanicilar', belgeId, (guncel) => {
      if (!guncel || !yetkiliSubeKullanicisiMi(guncel)) {
        onYetkisizMesaj('Hesap yetkiniz kaldırıldığı veya askıya alındığı için oturumunuz güvenli şekilde kapatıldı.');
        cikisYap();
      }
    }, () => {});
  }, [rolYetkiliMi, belgeId, cikisYap, onYetkisizMesaj]);
}
