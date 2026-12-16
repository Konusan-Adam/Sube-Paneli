import { getApp, getApps, initializeApp } from 'firebase/app';
import { getMessaging, getToken, isSupported, onMessage } from 'firebase/messaging';
import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { phpApiFcmTokenKaydet } from '@/src/veritabani/phpApiSiparisVeFcmServisi';
import { subeSireniniBaslat } from '@/src/MalzemeCekmeceleri/Sube/subeZilServisi';
import { koleksiyonDegisimiBildir } from '@/src/veritabani/veriOlayDagiticisi';
import { FCM_FIREBASE_AYARLARI, FCM_VAPID_ANAHTARI, fcmHedefBilgisiCoz, kendiAlanAdindaFcmUygunMu } from './fcmAyarlari';

const oturumTokenKayitlari = new Set<string>();
let dinleyicilerKurulduMu = false;

function onPlanBildirimVeSesTetikle(baslik?: string, govde?: string): void {
  subeSireniniBaslat();
  koleksiyonDegisimiBildir('sube_siparisleri');
  if (typeof Notification !== 'undefined' && Notification.permission === 'granted' && baslik) {
    try {
      new Notification(baslik, {
        body: govde || 'Yeni şube siparişi bildirimi alındı.',
        icon: '/marka_logosu.jpg',
        tag: 'afyon-sube-siparis',
        requireInteraction: true,
      });
    } catch {}
  }
}

export async function fcmBildirimleriniBaslat(kullanici: Kullanici, aktifSubeId: string): Promise<void> {
  if (!kendiAlanAdindaFcmUygunMu()) return;
  const hedef = fcmHedefBilgisiCoz(kullanici, aktifSubeId);
  if (!hedef) return;

  try {
    if (!(await isSupported())) return;
    const izin = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (izin !== 'granted') return;

    const swKayit = await navigator.serviceWorker.register('/firebase-messaging-sw.js', { scope: '/' });
    const uygulama = getApps().length > 0 ? getApp() : initializeApp(FCM_FIREBASE_AYARLARI);
    const mesajlasma = getMessaging(uygulama);

    if (!dinleyicilerKurulduMu) {
      dinleyicilerKurulduMu = true;
      onMessage(mesajlasma, (yuk) => {
        const veri = (yuk.data || {}) as Record<string, string>;
        onPlanBildirimVeSesTetikle(yuk.notification?.title || veri.baslik || veri.title, yuk.notification?.body || veri.detay || veri.body);
      });
      navigator.serviceWorker.addEventListener('message', (olay) => {
        if (olay.data?.tur === 'AFYON_FCM_YENI_BILDIRIM') {
          onPlanBildirimVeSesTetikle(olay.data?.baslik, olay.data?.detay);
        }
      });
    }

    const token = await getToken(mesajlasma, { vapidKey: FCM_VAPID_ANAHTARI, serviceWorkerRegistration: swKayit });
    if (!token) return;
    const kayitOzeti = `${hedef.hedef_tablo}:${hedef.hedef_id}:${token}`;
    if (oturumTokenKayitlari.has(kayitOzeti)) return;

    const basarili = await phpApiFcmTokenKaydet({ ...hedef, fcm_token: token });
    if (basarili) oturumTokenKayitlari.add(kayitOzeti);
  } catch (hata) {
    console.warn('FCM bildirim başlatma uyarısı:', hata);
  }
}
