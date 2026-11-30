export const telefonRakamlariniAyikla = (deger: string): string =>
  deger ? deger.replace(/\D/g, '') : '';

export const telefonMaskele = (deger: string): string => {
  let rakamlar = telefonRakamlariniAyikla(deger);
  if (rakamlar.startsWith('90') && rakamlar.length > 10) rakamlar = rakamlar.substring(2);
  if (!rakamlar.startsWith('0') && rakamlar.length > 0) rakamlar = '0' + rakamlar;
  if (rakamlar.length > 11) rakamlar = rakamlar.substring(0, 11);

  if (rakamlar.length <= 4) return rakamlar;
  if (rakamlar.length <= 7) return `${rakamlar.slice(0, 4)} ${rakamlar.slice(4)}`;
  if (rakamlar.length <= 9) return `${rakamlar.slice(0, 4)} ${rakamlar.slice(4, 7)} ${rakamlar.slice(7)}`;
  return `${rakamlar.slice(0, 4)} ${rakamlar.slice(4, 7)} ${rakamlar.slice(7, 9)} ${rakamlar.slice(9, 11)}`;
};

export const telefonuStandartlastir = (telefon: string): string => {
  let rakamlar = telefonRakamlariniAyikla(telefon);
  if (rakamlar.startsWith('90')) rakamlar = rakamlar.substring(2);
  if (!rakamlar.startsWith('0')) rakamlar = '0' + rakamlar;
  return rakamlar;
};
