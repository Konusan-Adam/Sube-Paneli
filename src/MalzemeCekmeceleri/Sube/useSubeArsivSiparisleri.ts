import { useEffect, useState } from 'react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { subeKoleksiyonunuCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';

export function useSubeArsivSiparisleri(subeId: string): { arsiv: SubeSiparisi[]; arsivHatasi: string } {
  const [arsiv, setArsiv] = useState<SubeSiparisi[]>([]);
  const [arsivHatasi, setArsivHatasi] = useState('');

  useEffect(() => {
    const temizId = String(subeId || '').trim();
    if (!temizId) { setArsiv([]); setArsivHatasi(''); return; }
    let iptal = false;
    setArsivHatasi('');
    const durdur = subeKoleksiyonunuCanliDinle<SubeSiparisi>(
      'tamamlanan_siparisler',
      temizId,
      (liste) => {
        if (!iptal) { setArsivHatasi(''); setArsiv((liste || []).filter((s) => s.sube_id === temizId)); }
      },
      (hata) => {
        console.warn('Arşiv sipariş okuma hatası:', hata.message);
        if (!iptal) setArsivHatasi('Geçmiş sipariş arşivi şu an sunucudan yüklenemedi.');
      }
    );
    return () => { iptal = true; durdur(); };
  }, [subeId]);

  return { arsiv, arsivHatasi };
}

export function canliVeArsivSiparisleriBirlestir(canli: SubeSiparisi[], arsiv: SubeSiparisi[]): SubeSiparisi[] {
  const harita = new Map<string, SubeSiparisi>();
  for (const s of arsiv) if (s?.id) harita.set(s.id, s);
  for (const s of canli) if (s?.id) harita.set(s.id, s);
  return Array.from(harita.values()).sort(
    (a, b) => (new Date(b.olusturma_tarihi || 0).getTime() || 0) - (new Date(a.olusturma_tarihi || 0).getTime() || 0)
  );
}
