import { firestoreHatasiniYonet, IslemTipi } from './FirebaseHataYoneticisi';

export function yetkiHatasiMi(hata: unknown): boolean {
  if (!hata) return false;
  const mesaj = hata instanceof Error ? hata.message : String(hata);
  return mesaj.includes('permission') || mesaj.includes('insufficient') || (hata as any)?.code === 'permission-denied';
}

export function tanimsizAlanlariTemizle(obj: any): any {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(tanimsizAlanlariTemizle);
  const sonuc: any = {};
  for (const anahtar of Object.keys(obj)) {
    const deger = obj[anahtar];
    if (deger !== undefined) sonuc[anahtar] = tanimsizAlanlariTemizle(deger);
  }
  return sonuc;
}

export function canliDinlemeHatasiIsle(
  hata: unknown,
  tip: IslemTipi,
  yol: string,
  hataCagirim?: (hata: Error) => void
): void {
  if (yetkiHatasiMi(hata)) {
    if (hataCagirim) {
      console.warn(`Firebase ${yol} canlı dinleme yetki uyarısı:`, hata);
      hataCagirim(hata instanceof Error ? hata : new Error(String(hata)));
      return;
    }
    firestoreHatasiniYonet(hata, tip, yol);
  }
  console.warn(`Firebase ${yol} canlı dinleme hatası:`, hata);
}
