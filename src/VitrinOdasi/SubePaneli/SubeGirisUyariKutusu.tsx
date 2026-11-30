import React from 'react';
import { AlertCircle, Timer } from 'lucide-react';

interface Props {
  kilitSaniyesi: number;
  gosterilenHata: string;
}

export const SubeGirisUyariKutusu: React.FC<Props> = ({ kilitSaniyesi, gosterilenHata }) => (
  <>
    {kilitSaniyesi > 0 && (
      <div className="p-3 rounded-xl bg-amber-950/70 border border-amber-500/60 text-amber-200 text-xs flex items-center gap-2.5">
        <Timer className="w-4 h-4 shrink-0 text-amber-400" />
        <span>
          Çok fazla başarısız deneme yapıldı. Güvenlik nedeniyle{' '}
          <strong className="text-white tabular-nums">{kilitSaniyesi} saniye</strong> bekleyiniz.
        </span>
      </div>
    )}
    {gosterilenHata && kilitSaniyesi === 0 && (
      <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
        <span>{gosterilenHata}</span>
      </div>
    )}
  </>
);
