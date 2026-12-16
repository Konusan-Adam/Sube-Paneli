export function tanimsizAlanlariTemizle<T>(deger: T): T {
  if (deger === null || typeof deger !== 'object') return deger;
  if (Array.isArray(deger)) return deger.map(tanimsizAlanlariTemizle) as unknown as T;
  const sonuc: Record<string, unknown> = {};
  for (const anahtar of Object.keys(deger as Record<string, unknown>)) {
    const alt = (deger as Record<string, unknown>)[anahtar];
    if (alt !== undefined) sonuc[anahtar] = tanimsizAlanlariTemizle(alt);
  }
  return sonuc as T;
}
