import { useState, useEffect } from 'react';
import { GelAlSubesi } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  koleksiyonuCanliDinle,
  belgeKaydet,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { yetkiliYazmaIzniniDogrula } from '@/src/MalzemeCekmeceleri/Kullanici/oturumYetkiKoruyucu';

function subeKaydiniNormallestir(sube: GelAlSubesi): GelAlSubesi {
  const gercekId = String(sube.id || sube.kimlik || '').trim();
  return {
    ...sube,
    id: gercekId,
    kimlik: String(sube.kimlik || gercekId).trim(),
  };
}

export function aktifSubeyiCoz(
  subeler: GelAlSubesi[],
  kullaniciSubeId?: string | null,
  secilenSubeId?: string | null
): GelAlSubesi | null {
  if (!Array.isArray(subeler) || subeler.length === 0) {
    return null;
  }

  const temizSecilen = String(secilenSubeId || '').trim();
  if (temizSecilen) {
    const seciliEslesme = subeler.find(
      (s) => s.id === temizSecilen || s.kimlik === temizSecilen
    );
    if (seciliEslesme) return seciliEslesme;
  }

  const temizKullaniciSube = String(kullaniciSubeId || '').trim();
  if (temizKullaniciSube) {
    const kullaniciEslesme = subeler.find(
      (s) => s.id === temizKullaniciSube || s.kimlik === temizKullaniciSube
    );
    if (kullaniciEslesme) return kullaniciEslesme;
  }

  return subeler.find((s) => s.acik_mi !== false) || subeler[0] || null;
}

export function gelAlSubeleriGetir(aktifMi: boolean = true): {
  subeler: GelAlSubesi[];
  yukleniyor: boolean;
  subeEkle: (yeniSube: Omit<GelAlSubesi, 'id' | 'kimlik'>) => Promise<boolean>;
  subeGuncelle: (subeId: string, guncelVeri: Partial<GelAlSubesi>) => Promise<boolean>;
  subeSil: (subeId: string) => Promise<boolean>;
} {
  const [subeler, setSubeler] = useState<GelAlSubesi[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);

  useEffect(() => {
    if (!aktifMi || !canliFirebaseAktifMi()) {
      setSubeler([]);
      setYukleniyor(false);
      return;
    }

    let iptal = false;
    setYukleniyor(true);

    const dinlemeDurdur = koleksiyonuCanliDinle<GelAlSubesi>(
      'gel_al_subeleri',
      (gelenSubeler) => {
        if (iptal) return;
        const normallesmis = (gelenSubeler || [])
          .map(subeKaydiniNormallestir)
          .filter((s) => Boolean(s.id))
          .sort((a, b) => (a.ad || '').localeCompare(b.ad || '', 'tr'));
        setSubeler(normallesmis);
        setYukleniyor(false);
      },
      (hata) => {
        console.warn('Şubeler canlı dinleme uyarısı:', hata.message);
        if (!iptal) {
          setSubeler([]);
          setYukleniyor(false);
        }
      }
    );

    return () => {
      iptal = true;
      dinlemeDurdur();
    };
  }, [aktifMi]);

  const subeEkle = async (_yeniSube: Omit<GelAlSubesi, 'id' | 'kimlik'>): Promise<boolean> => {
    return false;
  };

  const subeGuncelle = async (
    subeId: string,
    guncelVeri: Partial<GelAlSubesi>
  ): Promise<boolean> => {
    const temizId = String(subeId || '').trim();
    const yetki = yetkiliYazmaIzniniDogrula(temizId);
    if (!yetki.yetkili || !temizId || !canliFirebaseAktifMi()) {
      return false;
    }
    const gecerliSube = subeler.some((s) => s.id === temizId || s.kimlik === temizId);
    if (!gecerliSube) {
      return false;
    }

    const basarili = await belgeKaydet('gel_al_subeleri', temizId, guncelVeri);
    if (basarili) {
      setSubeler((eski) =>
        eski.map((s) => (s.id === temizId || s.kimlik === temizId ? { ...s, ...guncelVeri } : s))
      );
      return true;
    }
    return false;
  };

  const subeSil = async (_subeId: string): Promise<boolean> => {
    return false;
  };

  return { subeler, yukleniyor, subeEkle, subeGuncelle, subeSil };
}

