import { useEffect, useRef, useState } from 'react';

export function useAltMenuGorunurluk(aktifSekme: string, sirenCaliyor: boolean) {
  const [altMenuGorunur, setAltMenuGorunur] = useState(true);
  const sonKaydirmaYRef = useRef<number>(0);

  useEffect(() => {
    if (sirenCaliyor) setAltMenuGorunur(true);
  }, [sirenCaliyor]);

  useEffect(() => {
    setAltMenuGorunur(true);
  }, [aktifSekme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    sonKaydirmaYRef.current = Math.max(0, window.scrollY || 0);
    let beklemede = false;

    const kaydirmaYonet = () => {
      if (beklemede) return;
      beklemede = true;
      window.requestAnimationFrame(() => {
        const simdikiY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
        const fark = simdikiY - sonKaydirmaYRef.current;
        if (simdikiY <= 40 || fark < -10) {
          setAltMenuGorunur(true);
          sonKaydirmaYRef.current = simdikiY;
        } else if (fark > 14) {
          setAltMenuGorunur(false);
          sonKaydirmaYRef.current = simdikiY;
        }
        beklemede = false;
      });
    };

    window.addEventListener('scroll', kaydirmaYonet, { passive: true });
    return () => window.removeEventListener('scroll', kaydirmaYonet);
  }, []);

  return altMenuGorunur;
}
