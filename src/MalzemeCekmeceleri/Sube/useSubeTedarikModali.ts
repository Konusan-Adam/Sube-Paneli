import React, { useState } from 'react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { subeTedarikTeslimatiOnaylaVeKaydet } from './subeTedarikServisi';
import { OZEL_URUN_SECENEGI, useTedarikMutfakYemekListesi } from './useTedarikMutfakYemekListesi';

interface Parametre {
  subeId: string;
  subeAdi: string;
  urunler: SubeUrunu[];
  acikMi: boolean;
  onKapat: () => void;
  onBasarili: () => void;
}

export function useSubeTedarikModali({ subeId, subeAdi, urunler, acikMi, onKapat, onBasarili }: Parametre) {
  const [ozelUrunAdi, setOzelUrunAdi] = useState('');
  const [ozelKategori, setOzelKategori] = useState('Ev Yemekleri');
  const [teslimAdedi, setTeslimAdedi] = useState(20);
  const [birimAlisFiyati, setBirimAlisFiyati] = useState(30);
  const [satisFiyati, setSatisFiyati] = useState(50);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState('');

  const liste = useTedarikMutfakYemekListesi(acikMi, setSatisFiyati, setHata);
  const secilenMutfak = liste.mutfaklar.find((m) => (m.id || m.kimlik) === liste.secilenTedarikciId) || null;
  const ozelUrunModu = liste.secilenYemekId === OZEL_URUN_SECENEGI;
  const secilenYemek = !ozelUrunModu ? liste.yemekler.find((y) => y.id === liste.secilenYemekId) || null : null;

  const urunSecimiDegisti = (yeniDeger: string) => {
    liste.setSecilenYemekId(yeniDeger);
    if (yeniDeger === OZEL_URUN_SECENEGI) return;
    const bulunan = liste.yemekler.find((y) => y.id === yeniDeger);
    if (bulunan) setSatisFiyati(Number(bulunan.fiyat) || 0);
  };

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secilenMutfak) { setHata('Lütfen onaylı bir tedarikçi / mutfak seçiniz.'); return; }
    if (ozelUrunModu && !ozelUrunAdi.trim()) { setHata('Lütfen şubeye eklenecek ürün adını yazınız.'); return; }
    if (!ozelUrunModu && !secilenYemek) { setHata('Lütfen teslim alınan ürünü seçiniz.'); return; }

    setYukleniyor(true); setHata('');
    const tedarikciId = secilenMutfak.id || secilenMutfak.kimlik || '';
    const tedarikciAdi = secilenMutfak.ad || secilenMutfak.mutfak_adi || tedarikciId;
    const tedarikciEposta = String(secilenMutfak.eposta ?? (secilenMutfak as { e_posta?: unknown }).e_posta ?? '').trim();
    const sonuc = await subeTedarikTeslimatiOnaylaVeKaydet({ subeId, subeAdi, tedarikciId, tedarikciAdi, ...(tedarikciEposta ? { eposta: tedarikciEposta } : {}), yemek: secilenYemek, ozelUrunAdi: ozelUrunModu ? ozelUrunAdi : undefined, ozelUrunKategorisi: ozelUrunModu ? ozelKategori : undefined, mevcutSubeUrunleri: urunler, teslimAdedi, birimAlisFiyati, satisFiyati });
    setYukleniyor(false);
    if (!sonuc.basarili) { setHata(sonuc.hata || 'Teslimat kaydedilemedi.'); if (sonuc.stokEklendi) onBasarili(); return; }
    setOzelUrunAdi(''); onBasarili(); onKapat();
  };

  return { ...liste, secilenYemek, ozelUrunModu, ozelUrunAdi, setOzelUrunAdi, ozelKategori, setOzelKategori, teslimAdedi, setTeslimAdedi, birimAlisFiyati, setBirimAlisFiyati, satisFiyati, setSatisFiyati, yukleniyor, hata, urunSecimiDegisti, kaydet };
}
