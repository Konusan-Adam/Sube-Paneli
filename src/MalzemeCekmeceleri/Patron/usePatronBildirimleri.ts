import { useEffect, useRef, useState } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { koleksiyonGetir, koleksiyonuCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { masaustuBildirimGonder } from './masaustuBildirimServisi';
import { YEREL_PATRON_BILDIRIMLERI_KEY, patronBildirimiSil, patronBildirimleriniGetir, patronBildirimleriniOkunduIsaretle } from './patronBildirimDeposu';
import { PatronBildirimi } from './patronBildirimTipleri';
import { patronZilSesiCal } from './patronSesBildirimMotoru';

export function usePatronBildirimleri() {
  const [bildirimler, setBildirimler] = useState<PatronBildirimi[]>(patronBildirimleriniGetir());
  const bilinenIdlerRef = useRef<Set<string>>(new Set(patronBildirimleriniGetir().map((b) => b.id)));
  const ilkYuklemeBittiRef = useRef<boolean>(false);

  useEffect(() => {
    let aktif = true;
    let durdur = () => {};
    const depoyuGuncelle = (liste: PatronBildirimi[]) => {
      liste.sort((a, b) => (b.id > a.id ? 1 : -1));
      liste.forEach((b) => bilinenIdlerRef.current.add(b.id));
      setBildirimler(liste);
      try { localStorage.setItem(YEREL_PATRON_BILDIRIMLERI_KEY, JSON.stringify(liste)); } catch {}
    };

    if (canliFirebaseAktifMi()) {
      koleksiyonGetir<PatronBildirimi>('patron_bildirimleri').then((fbListe) => {
        if (!aktif) return;
        if (fbListe?.length) depoyuGuncelle(fbListe);
        ilkYuklemeBittiRef.current = true;
      });
      durdur = koleksiyonuCanliDinle<PatronBildirimi>('patron_bildirimleri', (liste) => {
        if (!aktif || !Array.isArray(liste)) return;
        if (ilkYuklemeBittiRef.current) {
          const yeni = liste.filter((b) => !bilinenIdlerRef.current.has(b.id) && !b.okundu_mu);
          if (yeni.length > 0) { patronZilSesiCal(); masaustuBildirimGonder(yeni[0].baslik, yeni[0].detay); }
        }
        depoyuGuncelle(liste);
      });
    } else ilkYuklemeBittiRef.current = true;

    const yerelGuncelle = () => setBildirimler(patronBildirimleriniGetir());
    window.addEventListener('afyon_patron_yeni_bildirim', yerelGuncelle);
    return () => { aktif = false; durdur(); window.removeEventListener('afyon_patron_yeni_bildirim', yerelGuncelle); };
  }, []);

  return {
    bildirimler,
    okunmamisSayisi: bildirimler.filter((b) => !b.okundu_mu).length,
    okunduIsaretle: patronBildirimleriniOkunduIsaretle,
    bildirimSil: patronBildirimiSil,
    zilSesiCal: patronZilSesiCal,
  };
}
