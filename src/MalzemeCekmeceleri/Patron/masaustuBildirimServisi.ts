import { sesMotorunuBaslat } from './patronSesBildirimMotoru';

export const masaustuBildirimIzniIste = async (): Promise<boolean> => {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  try {
    sesMotorunuBaslat();
    if (Notification.permission === 'granted') return true;
    if (Notification.permission !== 'denied') {
      const izin = await Notification.requestPermission();
      return izin === 'granted';
    }
  } catch {}
  return false;
};

export const masaustuBildirimGonder = (baslik: string, detay: string) => {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({
        type: 'BILDIRIM_GOSTER',
        baslik,
        detay,
        icon: '/favicon.png',
        tag: 'afyon-patron-' + Date.now(),
      });
      return;
    }

    const bildirim = new Notification(baslik, {
      body: detay,
      icon: '/favicon.png',
      tag: 'afyon-patron-' + Date.now(),
    });
    bildirim.onclick = () => {
      window.focus();
      bildirim.close();
    };
  } catch (hata) {
    console.warn('Masaüstü bildirim gönderme uyarısı:', hata);
  }
};
