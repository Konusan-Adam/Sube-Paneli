const sayiYuvarla = (deger: unknown): number => {
  const n = Number(deger);
  return Number.isFinite(n) ? Number(n.toFixed(2)) : 0;
};

const opsiyonelSayiCoz = (deger: unknown): number | null => {
  if (deger === null || deger === undefined || String(deger).trim() === '') return null;
  const n = Number(deger);
  return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
};

export function siparisMaliAlanlariniHazirla(kaynak: Record<string, unknown>): Record<string, unknown> {
  const temizKaynak = { ...kaynak };
  const subeId = String(temizKaynak.sube_id ?? '').trim();
  const mutfakId = subeId ? '' : String(temizKaynak.mutfak_id ?? '').trim();
  const gelAlMi = String(temizKaynak.teslimat_tipi ?? '').trim().toLowerCase() === 'gel_al';

  const toplamTutar = sayiYuvarla(temizKaynak.toplam_tutar);
  const teslimatUcreti = gelAlMi ? 0 : sayiYuvarla(temizKaynak.teslimat_ucreti);
  const kuryePayi = gelAlMi ? 0 : (opsiyonelSayiCoz(temizKaynak.kurye_payi) ?? teslimatUcreti);
  const urunTutari = opsiyonelSayiCoz(temizKaynak.urun_tutari) ?? Number(Math.max(0, toplamTutar - teslimatUcreti).toFixed(2));

  const hamKomisyon = opsiyonelSayiCoz(temizKaynak.komisyon_orani);
  const hamNetHakedis = opsiyonelSayiCoz(temizKaynak.net_hakedis);
  delete temizKaynak.komisyon_orani;
  delete temizKaynak.net_hakedis;

  const mutfakHakedisAlanlari =
    mutfakId && (hamKomisyon !== null || hamNetHakedis !== null)
      ? {
          komisyon_orani: hamKomisyon ?? 0,
          net_hakedis: hamNetHakedis ?? Number((urunTutari * (1 - (hamKomisyon ?? 0) / 100)).toFixed(2)),
        }
      : {};

  return {
    ...temizKaynak,
    sube_id: subeId,
    mutfak_id: mutfakId,
    toplam_tutar: toplamTutar,
    urun_tutari: urunTutari,
    teslimat_ucreti: teslimatUcreti,
    kurye_payi: kuryePayi,
    ...mutfakHakedisAlanlari,
  };
}
