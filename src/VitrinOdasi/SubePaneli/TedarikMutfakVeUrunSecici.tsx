import React from 'react';
import { Store, UtensilsCrossed } from 'lucide-react';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import { OZEL_URUN_SECENEGI } from '@/src/MalzemeCekmeceleri/Sube/useTedarikMutfakYemekListesi';

interface Props {
  mutfaklar: MutfakTipi[];
  mutfaklarYukleniyor: boolean;
  secilenTedarikciId: string;
  yemekler: YemekTipi[];
  yemeklerYukleniyor: boolean;
  secilenYemekId: string;
  onTedarikciDegistir: (id: string) => void;
  onUrunSecimiDegistir: (id: string) => void;
}

export const TedarikMutfakVeUrunSecici: React.FC<Props> = ({
  mutfaklar,
  mutfaklarYukleniyor,
  secilenTedarikciId,
  yemekler,
  yemeklerYukleniyor,
  secilenYemekId,
  onTedarikciDegistir,
  onUrunSecimiDegistir,
}) => (
  <>
    <div>
      <label className="block text-[#CFA353] font-semibold mb-1">Tedarikçi / Ev Mutfağı (Onaylı Mutfaklar)</label>
      <div className="relative">
        <Store className="w-4 h-4 text-[#A872B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <select value={secilenTedarikciId} onChange={(e) => onTedarikciDegistir(e.target.value)} disabled={mutfaklarYukleniyor || mutfaklar.length === 0} className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-[#DDAF53] disabled:opacity-60" required>
          {mutfaklarYukleniyor ? <option value="">Onaylı mutfaklar yükleniyor...</option> : mutfaklar.length === 0 ? <option value="">Onaylı mutfak bulunamadı</option> : mutfaklar.map((m) => { const mId = m.id || m.kimlik || ''; const mAd = m.ad || m.mutfak_adi || mId; return <option key={mId} value={mId}>{mAd} {m.ilce ? `(${m.ilce})` : ''}</option>; })}
        </select>
      </div>
    </div>
    <div>
      <label className="block text-[#CFA353] font-semibold mb-1">Teslim Alınan Ürün (Mutfağın Menüsünden)</label>
      <div className="relative">
        <UtensilsCrossed className="w-4 h-4 text-[#A872B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <select value={secilenYemekId} onChange={(e) => onUrunSecimiDegistir(e.target.value)} disabled={!secilenTedarikciId || yemeklerYukleniyor} className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-[#DDAF53] disabled:opacity-60">
          {yemeklerYukleniyor ? <option value="">Mutfağın yemekleri yükleniyor...</option> : (
            <>
              {yemekler.map((y) => <option key={y.id} value={y.id}>{y.baslik} • {y.kategori} (Varsayılan: {y.fiyat} ₺)</option>)}
              <option value={OZEL_URUN_SECENEGI}>+ Şubeye Özel Yeni Ürün Adı Yaz</option>
            </>
          )}
        </select>
      </div>
    </div>
  </>
);
