import { Kullanici } from '@/src/veritabani/VeriTipleri';

export const FCM_FIREBASE_AYARLARI = {
  apiKey: 'AIzaSyA51ZkBX48fqkZMVeFzojgDIOXkgdVZRW0',
  authDomain: 'afyon-ev-lezzetleri-54dfc.firebaseapp.com',
  projectId: 'afyon-ev-lezzetleri-54dfc',
  storageBucket: 'afyon-ev-lezzetleri-54dfc.firebasestorage.app',
  messagingSenderId: '110249498303',
  appId: '1:110249498303:web:5d3f8e5a99397d4daf980a',
};

export const FCM_VAPID_ANAHTARI =
  'BBqRZpgpMude63aOxOUOBOIQX0HDpmEau4vmGeirFT7pHjZ9GQmXWKAZ8uFpM1sRuAL2CfU1keXV8lu6hKjuNiU';

export type FcmHedefTablosu = 'mutfaklar' | 'gel_al_subeleri' | 'kullanicilar';

export interface FcmHedefBilgisi {
  koleksiyon: FcmHedefTablosu;
  hedef_tablo: FcmHedefTablosu;
  hedef_id: string;
  kullanici_id: string;
  rol: string;
}

const KULLANICI_TABLO_ROLLERI = new Set(['kurye', 'admin', 'patron', 'super_admin', 'yonetici', 'merkez_yonetici']);
const MUTFAK_ROLLERI = new Set(['mutfak', 'asci', 'ev_mutfagi', 'ticari_restoran', 'tedarikci']);

export function kendiAlanAdindaFcmUygunMu(): boolean {
  if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator)) return false;
  const { protocol, hostname, origin } = window.location;
  if (hostname === 'appassets.androidplatform.net') return false;
  const guvenliKoken = protocol === 'https:' || hostname === 'localhost' || hostname === '127.0.0.1';
  return guvenliKoken && new URL('/firebase-messaging-sw.js', origin).origin === origin;
}

export function fcmHedefBilgisiCoz(kullanici: Kullanici, aktifSubeId: string): FcmHedefBilgisi | null {
  const kullaniciId = String(kullanici.id || kullanici.kimlik || '').trim();
  const rol = String(kullanici.rol || '').trim().toLowerCase();
  if (!kullaniciId && !aktifSubeId) return null;

  if (KULLANICI_TABLO_ROLLERI.has(rol)) {
    return kullaniciId ? { koleksiyon: 'kullanicilar', hedef_tablo: 'kullanicilar', hedef_id: kullaniciId, kullanici_id: kullaniciId, rol } : null;
  }
  if (MUTFAK_ROLLERI.has(rol) || rol.includes('mutfak')) {
    const mutfakId = String((kullanici as unknown as Record<string, unknown>).mutfak_id || kullaniciId).trim();
    return mutfakId ? { koleksiyon: 'mutfaklar', hedef_tablo: 'mutfaklar', hedef_id: mutfakId, kullanici_id: kullaniciId, rol } : null;
  }
  const subeId = String(aktifSubeId || kullanici.sube_id || '').trim();
  if (rol.includes('sube') || Boolean(subeId)) {
    const hedefId = subeId || kullaniciId;
    return hedefId ? { koleksiyon: 'gel_al_subeleri', hedef_tablo: 'gel_al_subeleri', hedef_id: hedefId, kullanici_id: kullaniciId, rol } : null;
  }
  return kullaniciId ? { koleksiyon: 'kullanicilar', hedef_tablo: 'kullanicilar', hedef_id: kullaniciId, kullanici_id: kullaniciId, rol } : null;
}
