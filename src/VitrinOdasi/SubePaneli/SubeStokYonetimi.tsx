import React, { useState } from 'react';
import { Package, Plus, Minus, AlertTriangle, PackagePlus } from 'lucide-react';
import { SubeUrunu } from '@/src/veritabani/SubeTipleri';
import { belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { firebaseHatasiniTurkcelestir } from '@/src/veritabani/firebaseHataMesaji';
import { SubeTedarikGirisModali } from './SubeTedarikGirisModali';

interface Props {
  subeId: string;
  subeAdi?: string;
  urunler: SubeUrunu[];
  onStokGuncellendi: () => void;
}

export const SubeStokYonetimi: React.FC<Props> = ({
  subeId,
  subeAdi = '',
  urunler,
  onStokGuncellendi,
}) => {
  const [islemdeId, setIslemdeId] = useState<string | null>(null);
  const [stokHatasi, setStokHatasi] = useState<string>('');
  const [teslimatModalAcik, setTeslimatModalAcik] = useState<boolean>(false);

  const stokDegistir = async (urun: SubeUrunu, miktarDegisimi: number) => {
    if (urun.sube_id !== subeId) return;
    const yeniStok = Math.max(0, urun.stok_adedi + miktarDegisimi);
    setStokHatasi('');
    setIslemdeId(urun.id);
    try {
      if (canliFirebaseAktifMi()) {
        const ok = await belgeKaydet('sube_stoklari', urun.id, { stok_adedi: yeniStok });
        if (!ok) {
          setStokHatasi('Stok güncellenemedi. Veritabanı yazma yetkisini kontrol edin.');
          return;
        }
      }
      onStokGuncellendi();
    } catch (err) {
      console.warn('Stok güncellenemedi:', err);
      setStokHatasi(firebaseHatasiniTurkcelestir(err, 'Stok güncellenemedi.'));
    } finally {
      setIslemdeId(null);
    }
  };

  const subeUrunleri = urunler.filter((u) => u.sube_id === subeId);

  return (
    <div className="bg-[#220E29] border border-[#521E5C] rounded-2xl p-3.5 sm:p-5 text-white shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3E1646] pb-3">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-[#DDAF53]" />
          <h3 className="font-bold text-sm sm:text-base text-white">Anlık Şube Tezgah Stokları</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] sm:text-xs text-[#A872B5] bg-[#180A1F] px-2.5 sm:px-3 py-1 rounded-full border border-[#3E1646]">
            {subeUrunleri.length} Ürün
          </span>
          <button
            type="button"
            disabled={!subeId}
            onClick={() => setTeslimatModalAcik(true)}
            className="px-3 py-1.5 rounded-xl bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-50 text-white text-xs font-bold border border-[#9633A7] transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5 text-[#DDAF53]" />
            <span>Teslimat / Ürün Ekle</span>
          </button>
        </div>
      </div>

      {stokHatasi && (
        <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-medium">
          {stokHatasi}
        </div>
      )}

      {subeUrunleri.length === 0 ? (
        <div className="py-10 px-4 rounded-xl bg-[#180A1F] border border-dashed border-[#521E5C] text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#2A102E] border border-[#521E5C] flex items-center justify-center mx-auto text-[#DDAF53]">
            <PackagePlus className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <p className="text-sm font-bold text-white">Bu şubenin tezgahında henüz ürün yok</p>
            <p className="text-xs text-[#A872B5]">
              Onaylı ev mutfaklarından teslim alınan yemekleri tezgah stoğuna ekleyerek satışa başlatabilirsiniz.
            </p>
          </div>
          <button
            type="button"
            disabled={!subeId}
            onClick={() => setTeslimatModalAcik(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6D237A] hover:bg-[#852C94] disabled:opacity-50 text-white text-xs font-bold border border-[#9633A7] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#DDAF53]" />
            <span>İlk Teslimatı / Ürünü Ekle</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subeUrunleri.map((urun) => {
            const kritikStok = urun.stok_adedi <= 5;
            return (
              <div
                key={urun.id}
                className={`bg-[#180A1F] border rounded-xl p-4 flex flex-col justify-between gap-3 transition-all ${
                  kritikStok ? 'border-amber-500/60 bg-amber-950/20' : 'border-[#3E1646]'
                }`}
              >
                <div className="flex items-start gap-3">
                  {urun.gorsel_url ? (
                    <img
                      src={urun.gorsel_url}
                      alt={urun.ad}
                      className="w-14 h-14 rounded-lg object-cover shrink-0 border border-[#521E5C]"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-[#2A102E] flex items-center justify-center text-stone-400 shrink-0">
                      <Package className="w-6 h-6" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-[#A872B5] font-medium uppercase tracking-wider">
                      {urun.kategori}
                    </span>
                    <h4 className="font-bold text-sm text-white truncate">{urun.ad}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[#DDAF53] font-bold text-xs tabular-nums">
                        {urun.fiyat} ₺
                      </span>
                      {kritikStok && (
                        <span className="text-[10px] text-amber-300 bg-amber-500/20 px-2 py-0.5 rounded-full border border-amber-500/40 flex items-center gap-1 tabular-nums">
                          <AlertTriangle className="w-3 h-3" /> Son {urun.stok_adedi} Adet!
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#2A102E]">
                  <div className="text-xs text-stone-300">
                    Stok: <strong className="text-white text-sm tabular-nums">{urun.stok_adedi}</strong> adet
                  </div>
                  <div className="flex items-center gap-2 lg:gap-1">
                    <button
                      type="button"
                      disabled={islemdeId === urun.id || urun.stok_adedi <= 0}
                      onClick={() => stokDegistir(urun, -1)}
                      className="w-11 h-11 lg:w-8 lg:h-8 rounded-xl lg:rounded-lg bg-[#2A102E] hover:bg-[#4D1857] text-white flex items-center justify-center transition-colors cursor-pointer border border-[#521E5C] disabled:opacity-40"
                      aria-label={`${urun.ad} stok azalt`}
                    >
                      <Minus className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={islemdeId === urun.id}
                      onClick={() => stokDegistir(urun, 1)}
                      className="w-11 h-11 lg:w-8 lg:h-8 rounded-xl lg:rounded-lg bg-[#2A102E] hover:bg-[#4D1857] text-white flex items-center justify-center transition-colors cursor-pointer border border-[#521E5C] disabled:opacity-40"
                      aria-label={`${urun.ad} stok artır`}
                    >
                      <Plus className="w-4 h-4 lg:w-3.5 lg:h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <SubeTedarikGirisModali
        subeId={subeId}
        subeAdi={subeAdi || subeId}
        urunler={subeUrunleri}
        acikMi={teslimatModalAcik}
        onKapat={() => setTeslimatModalAcik(false)}
        onBasarili={onStokGuncellendi}
      />
    </div>
  );
};

