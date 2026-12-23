import { MutfakTipi } from '@/src/veritabani/VeriTipleri';

export function mutfakYasalOnayliMi(
  mutfak: Partial<MutfakTipi> | null | undefined
): boolean {
  return Boolean(
    mutfak &&
      mutfak.hijyen_onayli_mi === true &&
      (mutfak.esnaf_muafiyet_onayli_mi === true || mutfak.vergi_levhali_mi === true || mutfak.gvk_onayli_mi === true) &&
      mutfak.gida_kayit_onayli_mi === true
  );
}

export function mutfakOnayliBelgeSayisi(
  mutfak: Partial<MutfakTipi> | null | undefined
): number {
  if (!mutfak) return 0;
  return [
    mutfak.hijyen_onayli_mi === true,
    mutfak.esnaf_muafiyet_onayli_mi === true || mutfak.vergi_levhali_mi === true || mutfak.gvk_onayli_mi === true,
    mutfak.gida_kayit_onayli_mi === true,
  ].filter(Boolean).length;
}
