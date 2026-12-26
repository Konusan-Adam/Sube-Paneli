import { MARIADB_API_URL, phpApiKeyAl } from '@/src/veritabani/mariaDbYardimcisi';
import { SistemHataBildirimi } from '@/src/veritabani/sistemDurumTipleri';

const UYGULAMA_ADI = 'sube_paneli';
const TEKRAR_ENGEL_MS = 60_000;
const gonderimGecmisi = new Map<string, number>();

export interface HataBildirimGirdisi {
  hataKodu: string;
  mesaj: string;
  kaynak: string;
}

export function gereksizTarayiciHatasiMi(mesaj: string): boolean {
  const kucuk = mesaj.trim().toLowerCase();
  return (
    !kucuk ||
    kucuk === 'script error.' ||
    kucuk.includes('resizeobserver loop') ||
    kucuk.includes('aborterror')
  );
}

export async function sistemHatasiBildir(girdi: HataBildirimGirdisi): Promise<void> {
  const temizMesaj = String(girdi.mesaj || 'Bilinmeyen ekran hatası').trim().slice(0, 500);
  if (gereksizTarayiciHatasiMi(temizMesaj)) return;

  const temizKod = String(girdi.hataKodu || 'EKRAN_HATASI').trim().slice(0, 64);
  const temizKaynak = String(girdi.kaynak || 'sube_paneli').trim().slice(0, 240);
  const anahtar = `${temizKod}::${temizMesaj}`;
  const simdi = Date.now();
  const sonZaman = gonderimGecmisi.get(anahtar) || 0;
  if (simdi - sonZaman < TEKRAR_ENGEL_MS) return;
  gonderimGecmisi.set(anahtar, simdi);

  const govde: SistemHataBildirimi = {
    hata_kodu: temizKod,
    mesaj: temizMesaj,
    kaynak: temizKaynak,
    uygulama: UYGULAMA_ADI,
  };

  try {
    await fetch(`${MARIADB_API_URL}?islem=sistem_hatasi_bildir`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Api-Key': phpApiKeyAl() },
      body: JSON.stringify(govde),
      keepalive: true,
    });
  } catch {
    // Hata bildirimi sirasindaki ag sorunlari ikinci bir hata dongusu olusturmamali.
  }
}
