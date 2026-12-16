if (
  self.location &&
  self.location.hostname !== 'appassets.androidplatform.net' &&
  self.registration &&
  self.registration.scope &&
  self.registration.scope.startsWith(self.location.origin)
) {
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js');

  firebase.initializeApp({
    apiKey: 'AIzaSyA51ZkBX48fqkZMVeFzojgDIOXkgdVZRW0',
    authDomain: 'afyon-ev-lezzetleri-54dfc.firebaseapp.com',
    projectId: 'afyon-ev-lezzetleri-54dfc',
    storageBucket: 'afyon-ev-lezzetleri-54dfc.firebasestorage.app',
    messagingSenderId: '110249498303',
    appId: '1:110249498303:web:5d3f8e5a99397d4daf980a',
  });

  const mesajlasma = firebase.messaging();

  mesajlasma.onBackgroundMessage(function (yuk) {
    const veri = (yuk && yuk.data) || {};
    const bildirim = (yuk && yuk.notification) || {};
    const baslik = bildirim.title || veri.baslik || veri.title || 'Yeni Sipariş Bildirimi!';
    const detay = bildirim.body || veri.detay || veri.body || 'Şubenize yeni bir sipariş veya güncelleme ulaştı.';

    const secenekler = {
      body: detay,
      icon: '/marka_logosu.jpg',
      badge: '/favicon.png',
      tag: 'afyon-sube-siparis',
      renotify: true,
      requireInteraction: true,
      silent: false,
      vibrate: [500, 150, 500, 150, 500],
      data: veri,
    };

    const istemciBildir = self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (istemciler) {
        istemciler.forEach(function (istemci) {
          istemci.postMessage({ tur: 'AFYON_FCM_YENI_BILDIRIM', baslik: baslik, detay: detay, veri: veri });
        });
      });

    return Promise.all([self.registration.showNotification(baslik, secenekler), istemciBildir]);
  });

  self.addEventListener('notificationclick', function (olay) {
    olay.notification.close();
    olay.waitUntil(
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (istemciler) {
        for (let i = 0; i < istemciler.length; i += 1) {
          const istemci = istemciler[i];
          if ('focus' in istemci) return istemci.focus();
        }
        if (self.clients.openWindow) return self.clients.openWindow('/');
        return undefined;
      })
    );
  });
}
