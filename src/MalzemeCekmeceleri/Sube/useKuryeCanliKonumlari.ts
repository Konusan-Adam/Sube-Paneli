import { useEffect, useState } from 'react';
import { KuryeCanliKonumVerisi } from '@/src/veritabani/VeriTipleri';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { koleksiyonuCanliDinle } from '@/src/veritabani/phpApiKoleksiyonServisi';

const gecerliKoordinatMi = (konum: KuryeCanliKonumVerisi): boolean => {
  const enlem = Number(konum.enlem);
  const boylam = Number(konum.boylam);
  return Number.isFinite(enlem) && Number.isFinite(boylam) && (enlem !== 0 || boylam !== 0);
};

export function useKuryeCanliKonumlari(aktifMi: boolean): KuryeCanliKonumVerisi[] {
  const [konumlar, setKonumlar] = useState<KuryeCanliKonumVerisi[]>([]);

  useEffect(() => {
    if (!aktifMi) {
      setKonumlar([]);
      return;
    }
    let iptal = false;
    const durdur = koleksiyonuCanliDinle<KuryeCanliKonumVerisi>(
      'kurye_konumlari',
      (gelen) => {
        if (!iptal) setKonumlar(Array.isArray(gelen) ? gelen : []);
      },
      (hata) => console.warn('Kurye konumları okuma uyarısı:', hata.message)
    );
    return () => {
      iptal = true;
      durdur();
    };
  }, [aktifMi]);

  return konumlar;
}

export function siparisKuryeKonumunuBul(
  konumlar: KuryeCanliKonumVerisi[],
  siparis: SubeSiparisi
): KuryeCanliKonumVerisi | null {
  if (!konumlar.length || siparis.teslimat_tipi !== 'teslimat') return null;
  if (siparis.durum === 'iptal' || siparis.durum === 'teslim_edildi') return null;

  const aktifListe = konumlar.filter((k) => k && !k.tamamlandi_mi && gecerliKoordinatMi(k));
  const siparisId = String(siparis.id || '').trim();
  const siparisKodu = String(siparis.siparis_kodu || '').trim();
  const kuryeId = String(siparis.kurye_id || '').trim();

  const siparisEslesen = aktifListe.find(
    (k) => (siparisId && k.siparis_id === siparisId) || (siparisKodu && k.siparis_id === siparisKodu)
  );
  if (siparisEslesen) return siparisEslesen;

  if (kuryeId) {
    return aktifListe.find((k) => String(k.kurye_id || '').trim() === kuryeId) || null;
  }
  return null;
}
