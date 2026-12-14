import { useState, useEffect } from 'react';
import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';
import { subeSiparisleriniCanliDinle, subeSiparisiDurumGuncelle, subeSiparisiIptalEtVeStokIadeEt } from './subeSiparisServisi';
import { hukukiOnayDamgalaVeKaydet } from '@/src/MalzemeCekmeceleri/Hukuki/hukukiDelilServisi';
import { subeSireniniDurdur } from './subeZilServisi';

export function useSubeSiparisKontrol(subeId: string, disSiparisler?: SubeSiparisi[]) {
  const [yerelSiparisler, setYerelSiparisler] = useState<SubeSiparisi[]>([]);
  const [yetkiHatasi, setYetkiHatasi] = useState('');
  const [islemHatasi, setIslemHatasi] = useState('');
  const [iptalOnayId, setIptalOnayId] = useState<string | null>(null);
  const [islemdeId, setIslemdeId] = useState<string | null>(null);

  const siparisler = disSiparisler ?? yerelSiparisler;

  useEffect(() => {
    if (disSiparisler !== undefined) return;
    setYetkiHatasi('');
    if (!subeId) { setYerelSiparisler([]); return; }
    const durdur = subeSiparisleriniCanliDinle(
      subeId,
      (liste) => { setYetkiHatasi(''); setYerelSiparisler(liste); },
      () => setYetkiHatasi('Şube siparişleri için Firestore okuma yetkisi bulunamadı.')
    );
    return () => durdur();
  }, [subeId, disSiparisler]);

  const durumGuncelle = async (siparisId: string, yeniDurum: SubeSiparisi['durum']) => {
    const hedef = siparisler.find((s) => s.id === siparisId && s.sube_id === subeId);
    if (!hedef || (yeniDurum === 'teslim_edildi' && hedef.teslimat_tipi === 'teslimat')) return;
    setIslemHatasi(''); setIslemdeId(siparisId);
    try {
      const ok = await subeSiparisiDurumGuncelle(siparisId, yeniDurum, hedef);
      if (!ok) { setIslemHatasi('Sipariş durumu güncellenemedi. Lütfen tekrar deneyin.'); return; }
      subeSireniniDurdur();
      if (yeniDurum === 'teslim_edildi') {
        void hukukiOnayDamgalaVeKaydet({ islemTuru: 'teslimat', sozlesmeTuru: 'sube_teslimat_onayi', ilgiliKayitId: hedef.siparis_kodu || hedef.id, ekDetay: `Şube: ${hedef.sube_adi || subeId} | Sipariş: ${hedef.siparis_kodu || hedef.id} | Müşteri: ${hedef.musteri_adi} | Tip: ${hedef.teslimat_tipi || 'gel_al'} | Tutar: ${hedef.toplam_tutar} ₺` });
      }
    } catch { setIslemHatasi('Sipariş durumu güncellenirken yetki veya bağlantı hatası oluştu.'); } finally { setIslemdeId(null); }
  };

  const siparisiIptalEt = async (siparisId: string) => {
    const hedef = siparisler.find((s) => s.id === siparisId && s.sube_id === subeId);
    if (!hedef || islemdeId) return;
    setIslemHatasi(''); setIslemdeId(siparisId);
    try {
      const sonuc = await subeSiparisiIptalEtVeStokIadeEt(siparisId, subeId, hedef);
      if (!sonuc.basarili) { setIslemHatasi(sonuc.hata || 'Sipariş iptal edilemedi.'); return; }
      subeSireniniDurdur(); setIptalOnayId(null);
      void hukukiOnayDamgalaVeKaydet({ islemTuru: 'iptal', sozlesmeTuru: 'iptal_iade_kosullari', ilgiliKayitId: hedef.siparis_kodu || hedef.id, ekDetay: `Şube: ${hedef.sube_adi || subeId} | Sipariş: ${hedef.siparis_kodu || hedef.id} | Müşteri: ${hedef.musteri_adi} | Tutar: ${hedef.toplam_tutar} ₺ | Stok İade: Evet` });
    } finally { setIslemdeId(null); }
  };

  return { siparisler, yetkiHatasi, islemHatasi, iptalOnayId, setIptalOnayId, islemdeId, durumGuncelle, siparisiIptalEt };
}
