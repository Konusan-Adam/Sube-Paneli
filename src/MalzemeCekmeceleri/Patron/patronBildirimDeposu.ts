import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeKaydet, belgeSil } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { masaustuBildirimGonder } from './masaustuBildirimServisi';
import { BildirimEklemeSecenekleri, PatronBildirimTuru, PatronBildirimi } from './patronBildirimTipleri';
import { patronZilSesiCal } from './patronSesBildirimMotoru';

export const YEREL_PATRON_BILDIRIMLERI_KEY = 'afyon_patron_canli_bildirimler_v1';
const olayTetikle = (detay: PatronBildirimi | null) => {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('afyon_patron_yeni_bildirim', { detail: detay }));
};

export const patronBildirimleriniGetir = (): PatronBildirimi[] => {
  try { const kayitli = localStorage.getItem(YEREL_PATRON_BILDIRIMLERI_KEY); return kayitli ? JSON.parse(kayitli) : []; } catch { return []; }
};

export const patronBildirimiEkle = (
  tur: PatronBildirimTuru, baslik: string, detay: string, ilgiliKimlik?: string, secenekler?: BildirimEklemeSecenekleri
): PatronBildirimi => {
  const yeni: PatronBildirimi = {
    id: `bildirim_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    tur, baslik, detay, tarihSaat: new Date().toLocaleString('tr-TR'), okundu_mu: false, ilgiliKimlik,
    ...(secenekler?.hedefSekme ? { hedefSekme: secenekler.hedefSekme } : {}),
    ...(secenekler?.subeId ? { subeId: secenekler.subeId } : {}),
  };
  try {
    const mevcut = [yeni, ...patronBildirimleriniGetir()].slice(0, 100);
    localStorage.setItem(YEREL_PATRON_BILDIRIMLERI_KEY, JSON.stringify(mevcut));
    if (canliFirebaseAktifMi()) belgeKaydet('patron_bildirimleri', yeni.id, yeni).catch(() => {});
    if (!secenekler?.sessizMi) { patronZilSesiCal(); masaustuBildirimGonder(baslik, detay); }
    olayTetikle(yeni);
  } catch (e) { console.error('Patron bildirimi kaydedilemedi:', e); }
  return yeni;
};

export const patronBildirimleriniOkunduIsaretle = (): void => {
  try {
    const mevcut = patronBildirimleriniGetir();
    const okunmamislar = mevcut.filter((b) => !b.okundu_mu);
    localStorage.setItem(YEREL_PATRON_BILDIRIMLERI_KEY, JSON.stringify(mevcut.map((b) => ({ ...b, okundu_mu: true }))));
    if (canliFirebaseAktifMi() && okunmamislar.length > 0) {
      void (async () => { for (const b of okunmamislar) await belgeKaydet('patron_bildirimleri', b.id, { okundu_mu: true }).catch((h) => console.warn('Bildirim okundu hatası:', h)); })();
    }
    olayTetikle(null);
  } catch (e) { console.warn('Bildirim okundu işaretlenemedi:', e); }
};

export const patronBildirimiSil = (id: string): void => {
  try {
    localStorage.setItem(YEREL_PATRON_BILDIRIMLERI_KEY, JSON.stringify(patronBildirimleriniGetir().filter((b) => b.id !== id)));
    if (canliFirebaseAktifMi()) belgeSil('patron_bildirimleri', id).catch((h) => console.warn('Bildirim silme hatası:', h));
    olayTetikle(null);
  } catch (e) { console.warn('Bildirim silinemedi:', e); }
};
