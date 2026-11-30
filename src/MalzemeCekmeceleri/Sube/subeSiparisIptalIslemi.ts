import { doc, runTransaction } from 'firebase/firestore';
import { SubeSiparisi, SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';
import { subeKoleksiyonuGetir } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { AlanHatasi } from '@/src/veritabani/firebaseHataMesaji';

export async function subeStokKimlikHaritasiniHazirla(subeId: string): Promise<Map<string, string>> {
  const eslesme = new Map<string, string>();
  try {
    const subeUrunleri = await subeKoleksiyonuGetir<SubeUrunu>('sube_stoklari', subeId);
    for (const urun of subeUrunleri) {
      if (urun.sube_id !== subeId) continue;
      if (urun.id) eslesme.set(urun.id, urun.id);
      if (urun.yemek_id) eslesme.set(urun.yemek_id, urun.id);
      if (urun.ad) eslesme.set(`ad:${urun.ad.trim().toLowerCase()}`, urun.id);
    }
  } catch {}
  return eslesme;
}

export async function atomikIptalVeStokIadeCalistir(
  siparisId: string,
  subeId: string,
  stokKimlikHaritasi: Map<string, string>,
  iadeIsaretiYaz: boolean
): Promise<void> {
  await runTransaction(firebaseVeritabani, async (tx) => {
    const siparisRef = doc(firebaseVeritabani, 'sube_siparisleri', siparisId);
    const siparisSnap = await tx.get(siparisRef);
    if (!siparisSnap.exists()) throw new AlanHatasi('Sipariş belgesi bulunamadı.');
    const siparisData = siparisSnap.data() as SubeSiparisi;
    if (siparisData.sube_id !== subeId) throw new AlanHatasi('Bu siparişe müdahale yetkiniz yok.');
    if (siparisData.durum === 'teslim_edildi') throw new AlanHatasi('Teslim edilmiş sipariş iptal edilemez.');
    if (siparisData.durum === 'iptal') throw new AlanHatasi('Bu sipariş zaten iptal edilmiş.');

    const kalemler = !siparisData.stok_iade_edildi_mi && Array.isArray(siparisData.urunler)
      ? siparisData.urunler.filter((u) => u && (u.urun_id || u.ad) && Number(u.adet) > 0) : [];
    const stokToplanan = new Map<string, number>();
    for (const k of kalemler) {
      const hamId = k.urun_id ? String(k.urun_id).trim() : '';
      const adKey = k.ad ? `ad:${k.ad.trim().toLowerCase()}` : '';
      const docId = (hamId && stokKimlikHaritasi.get(hamId)) || (adKey && stokKimlikHaritasi.get(adKey)) || hamId;
      if (docId) stokToplanan.set(docId, (stokToplanan.get(docId) || 0) + (Number(k.adet) || 0));
    }
    const okunan = [];
    for (const [stokDocId, adet] of stokToplanan.entries()) {
      const stokRef = doc(firebaseVeritabani, 'sube_stoklari', stokDocId);
      const stokSnap = await tx.get(stokRef);
      if (stokSnap.exists() && (stokSnap.data() as { sube_id?: string }).sube_id === subeId) {
        okunan.push({ ref: stokRef, mevcutStok: Number((stokSnap.data() as { stok_adedi?: number }).stok_adedi) || 0, adet });
      }
    }
    for (const k of okunan) tx.update(k.ref, { stok_adedi: k.mevcutStok + k.adet });
    tx.update(siparisRef, iadeIsaretiYaz ? { durum: 'iptal', stok_iade_edildi_mi: true } : { durum: 'iptal' });
  });
}
