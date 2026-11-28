import React, { useEffect, useState } from 'react';
import { X, Plus, PackageCheck, AlertCircle, Store, UtensilsCrossed } from 'lucide-react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { MutfakTipi, YemekTipi } from '@/src/veritabani/VeriTipleri';
import {
  mutfakYemekleriniGetir,
  onayliMutfaklariGetir,
  subeTedarikTeslimatiOnaylaVeKaydet,
} from '@/src/MalzemeCekmeceleri/Sube/subeTedarikServisi';

interface Props {
  subeId: string;
  subeAdi: string;
  urunler: SubeUrunu[];
  acikMi: boolean;
  onKapat: () => void;
  onBasarili: () => void;
}

const OZEL_URUN_SECENEGI = '__sube_ozel_urun__';

export const SubeTedarikGirisModali: React.FC<Props> = ({
  subeId,
  subeAdi,
  urunler,
  acikMi,
  onKapat,
  onBasarili,
}) => {
  const [mutfaklar, setMutfaklar] = useState<MutfakTipi[]>([]);
  const [mutfaklarYukleniyor, setMutfaklarYukleniyor] = useState<boolean>(false);
  const [secilenTedarikciId, setSecilenTedarikciId] = useState<string>('');

  const [yemekler, setYemekler] = useState<YemekTipi[]>([]);
  const [yemeklerYukleniyor, setYemeklerYukleniyor] = useState<boolean>(false);
  const [secilenYemekId, setSecilenYemekId] = useState<string>('');

  const [ozelUrunAdi, setOzelUrunAdi] = useState<string>('');
  const [ozelKategori, setOzelKategori] = useState<string>('Ev Yemekleri');

  const [teslimAdedi, setTeslimAdedi] = useState<number>(20);
  const [birimAlisFiyati, setBirimAlisFiyati] = useState<number>(30);
  const [satisFiyati, setSatisFiyati] = useState<number>(50);

  const [yukleniyor, setYukleniyor] = useState<boolean>(false);
  const [hata, setHata] = useState<string>('');

  // Modal açıldığında onaylı mutfakları canlı Firestore'dan çek
  useEffect(() => {
    if (!acikMi) return;
    let iptal = false;
    setHata('');
    setMutfaklarYukleniyor(true);

    onayliMutfaklariGetir().then(({ mutfaklar: gelenMutfaklar, hata: okumaHatasi }) => {
      if (iptal) return;
      setMutfaklar(gelenMutfaklar);
      setMutfaklarYukleniyor(false);
      if (okumaHatasi) {
        setHata(okumaHatasi);
      }
      if (gelenMutfaklar.length > 0) {
        setSecilenTedarikciId((mevcut) =>
          gelenMutfaklar.some((m) => (m.id || m.kimlik) === mevcut)
            ? mevcut
            : gelenMutfaklar[0].id || gelenMutfaklar[0].kimlik || ''
        );
      } else {
        setSecilenTedarikciId('');
      }
    });

    return () => {
      iptal = true;
    };
  }, [acikMi]);

  // Seçilen mutfağa göre yemekler koleksiyonundan yemekleri çek
  useEffect(() => {
    if (!acikMi || !secilenTedarikciId) {
      setYemekler([]);
      setSecilenYemekId('');
      return;
    }

    let iptal = false;
    setYemeklerYukleniyor(true);
    setHata('');

    mutfakYemekleriniGetir(secilenTedarikciId).then(({ yemekler: gelenYemekler, hata: okumaHatasi }) => {
      if (iptal) return;
      setYemekler(gelenYemekler);
      setYemeklerYukleniyor(false);
      if (okumaHatasi) {
        setHata(okumaHatasi);
      }
      if (gelenYemekler.length > 0) {
        const ilk = gelenYemekler[0];
        setSecilenYemekId(ilk.id);
        setSatisFiyati(Number(ilk.fiyat) || 0);
      } else {
        setSecilenYemekId(OZEL_URUN_SECENEGI);
      }
    });

    return () => {
      iptal = true;
    };
  }, [acikMi, secilenTedarikciId]);

  if (!acikMi) return null;

  const secilenMutfak = mutfaklar.find((m) => (m.id || m.kimlik) === secilenTedarikciId) || null;
  const ozelUrunModu = secilenYemekId === OZEL_URUN_SECENEGI;
  const secilenYemek = !ozelUrunModu
    ? yemekler.find((y) => y.id === secilenYemekId) || null
    : null;

  const urunSecimiDegisti = (yeniDeger: string) => {
    setSecilenYemekId(yeniDeger);
    if (yeniDeger === OZEL_URUN_SECENEGI) {
      return;
    }
    const bulunan = yemekler.find((y) => y.id === yeniDeger);
    if (bulunan) {
      setSatisFiyati(Number(bulunan.fiyat) || 0);
    }
  };

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secilenMutfak) {
      setHata('Lütfen onaylı bir tedarikçi / mutfak seçiniz.');
      return;
    }
    if (ozelUrunModu && !ozelUrunAdi.trim()) {
      setHata('Lütfen şubeye eklenecek ürün adını yazınız.');
      return;
    }
    if (!ozelUrunModu && !secilenYemek) {
      setHata('Lütfen teslim alınan ürünü seçiniz.');
      return;
    }

    setYukleniyor(true);
    setHata('');

    const tedarikciId = secilenMutfak.id || secilenMutfak.kimlik || '';
    const tedarikciAdi = secilenMutfak.ad || secilenMutfak.mutfak_adi || tedarikciId;

    const sonuc = await subeTedarikTeslimatiOnaylaVeKaydet({
      subeId,
      subeAdi,
      tedarikciId,
      tedarikciAdi,
      yemek: secilenYemek,
      ozelUrunAdi: ozelUrunModu ? ozelUrunAdi : undefined,
      ozelUrunKategorisi: ozelUrunModu ? ozelKategori : undefined,
      mevcutSubeUrunleri: urunler,
      teslimAdedi,
      birimAlisFiyati,
      satisFiyati,
    });

    setYukleniyor(false);

    if (!sonuc.basarili) {
      setHata(sonuc.hata || 'Teslimat kaydedilemedi.');
      if (sonuc.stokEklendi) {
        onBasarili();
      }
      return;
    }

    setOzelUrunAdi('');
    onBasarili();
    onKapat();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#180A1F] border border-[#521E5C] text-white w-full max-w-lg rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#3E1646] pb-3">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[#DDAF53]" />
            <div>
              <h3 className="font-bold text-sm">Tedarikçi Teslimatı Girişi</h3>
              <p className="text-[11px] text-[#A872B5]">
                Onaylı mutfaklardan ürün seçin ve şube tezgahına aktarın
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onKapat}
            className="p-1.5 rounded-lg hover:bg-[#2A102E] text-stone-400 hover:text-white cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {hata && (
          <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{hata}</span>
          </div>
        )}

        <form onSubmit={kaydet} className="space-y-3.5 text-xs">
          {/* 1. Onaylı Mutfak Seçimi */}
          <div>
            <label className="block text-[#CFA353] font-semibold mb-1">
              Tedarikçi / Ev Mutfağı (Onaylı Mutfaklar)
            </label>
            <div className="relative">
              <Store className="w-4 h-4 text-[#A872B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={secilenTedarikciId}
                onChange={(e) => setSecilenTedarikciId(e.target.value)}
                disabled={mutfaklarYukleniyor || mutfaklar.length === 0}
                className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-[#DDAF53] disabled:opacity-60"
                required
              >
                {mutfaklarYukleniyor ? (
                  <option value="">Onaylı mutfaklar yükleniyor...</option>
                ) : mutfaklar.length === 0 ? (
                  <option value="">Onaylı mutfak bulunamadı</option>
                ) : (
                  mutfaklar.map((m) => {
                    const mId = m.id || m.kimlik || '';
                    const mAd = m.ad || m.mutfak_adi || mId;
                    return (
                      <option key={mId} value={mId}>
                        {mAd} {m.ilce ? `(${m.ilce})` : ''}
                      </option>
                    );
                  })
                )}
              </select>
            </div>
          </div>

          {/* 2. Seçilen Mutfağın Yemekleri (veya Şubeye Özel Yeni Ürün) */}
          <div>
            <label className="block text-[#CFA353] font-semibold mb-1">
              Teslim Alınan Ürün (Mutfağın Menüsünden)
            </label>
            <div className="relative">
              <UtensilsCrossed className="w-4 h-4 text-[#A872B5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={secilenYemekId}
                onChange={(e) => urunSecimiDegisti(e.target.value)}
                disabled={!secilenTedarikciId || yemeklerYukleniyor}
                className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl pl-9 pr-3 py-2.5 text-white focus:outline-none focus:border-[#DDAF53] disabled:opacity-60"
              >
                {yemeklerYukleniyor ? (
                  <option value="">Mutfağın yemekleri yükleniyor...</option>
                ) : (
                  <>
                    {yemekler.map((y) => (
                      <option key={y.id} value={y.id}>
                        {y.baslik} • {y.kategori} (Varsayılan: {y.fiyat} ₺)
                      </option>
                    ))}
                    <option value={OZEL_URUN_SECENEGI}>
                      + Şubeye Özel Yeni Ürün Adı Yaz
                    </option>
                  </>
                )}
              </select>
            </div>
          </div>

          {/* Seçili Yemek Önizleme Kartı */}
          {secilenYemek && (
            <div className="p-3 rounded-xl bg-[#220E29] border border-[#3E1646] flex items-center gap-3">
              {secilenYemek.gorsel_url ? (
                <img
                  src={secilenYemek.gorsel_url}
                  alt={secilenYemek.baslik}
                  className="w-12 h-12 rounded-lg object-cover border border-[#521E5C] shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-[#2A102E] border border-[#521E5C] flex items-center justify-center text-[#DDAF53] shrink-0">
                  <UtensilsCrossed className="w-5 h-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-white truncate">{secilenYemek.baslik}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#6D237A]/50 text-[#DDAF53] border border-[#9633A7]/50 shrink-0">
                    {secilenYemek.kategori}
                  </span>
                </div>
                {secilenYemek.aciklama && (
                  <p className="text-[11px] text-stone-400 line-clamp-2 mt-0.5">
                    {secilenYemek.aciklama}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* İsteğe Bağlı Şubeye Özel Ürün Girişi */}
          {ozelUrunModu && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#220E29] border border-[#3E1646]">
              <div>
                <label className="block text-[#CFA353] font-semibold mb-1">
                  Şubeye Özel Ürün Adı
                </label>
                <input
                  type="text"
                  value={ozelUrunAdi}
                  onChange={(e) => setOzelUrunAdi(e.target.value)}
                  placeholder="Örn: Haşhaşlı Bükme (Tepsi)"
                  className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#DDAF53]"
                  required
                />
              </div>
              <div>
                <label className="block text-[#CFA353] font-semibold mb-1">Kategori</label>
                <input
                  type="text"
                  value={ozelKategori}
                  onChange={(e) => setOzelKategori(e.target.value)}
                  placeholder="Örn: Hamur İşleri"
                  className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white focus:outline-none focus:border-[#DDAF53]"
                />
              </div>
            </div>
          )}

          {/* 3. Adet, Alış Maliyeti ve Şube Satış Fiyatı */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[#CFA353] font-semibold mb-1">Teslim Adedi</label>
              <input
                type="number"
                min={1}
                value={teslimAdedi}
                onChange={(e) => setTeslimAdedi(Math.max(1, Number(e.target.value) || 1))}
                className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#DDAF53]"
                required
              />
            </div>
            <div>
              <label className="block text-[#CFA353] font-semibold mb-1">Birim Alış (Maliyet ₺)</label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={birimAlisFiyati}
                onChange={(e) => setBirimAlisFiyati(Math.max(0, Number(e.target.value) || 0))}
                className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#DDAF53]"
                required
              />
            </div>
            <div>
              <label className="block text-[#CFA353] font-semibold mb-1">Şube Satış Fiyatı (₺)</label>
              <input
                type="number"
                min={0}
                step="0.5"
                value={satisFiyati}
                onChange={(e) => setSatisFiyati(Math.max(0, Number(e.target.value) || 0))}
                className="w-full bg-[#2A102E] border border-[#521E5C] rounded-xl px-3 py-2 text-white tabular-nums focus:outline-none focus:border-[#DDAF53]"
                required
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#2A102E] border border-[#521E5C] text-stone-300 space-y-1">
            <div className="flex justify-between">
              <span>Toplam Tedarikçi Hak Edişi:</span>
              <strong className="text-[#DDAF53] font-bold tabular-nums">
                {(teslimAdedi * birimAlisFiyati).toFixed(2)} ₺
              </strong>
            </div>
            <div className="text-[10px] text-stone-400">
              * Yalnızca bu şubenin stoğu artırılır ve mutfağa ait hak ediş patron onay havuzuna yazılır; mutfağın kendi stokları etkilenmez.
            </div>
          </div>

          <button
            type="submit"
            disabled={yukleniyor || mutfaklarYukleniyor || !secilenTedarikciId}
            className="w-full py-2.5 bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-50 text-white font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-2 border border-[#9633A7]"
          >
            <Plus className="w-4 h-4 text-[#DDAF53]" />
            <span>{yukleniyor ? 'Kaydediliyor...' : 'Teslimatı Onayla & Stoka Ekle'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
