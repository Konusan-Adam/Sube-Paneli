import React from 'react';
import { AlertCircle } from 'lucide-react';

interface Props {
  subeYukleniyor: boolean;
  aktifSubeId: string;
  subeAcikMi: boolean;
}

export const SubePaneliDurumUyari: React.FC<Props> = ({
  subeYukleniyor,
  aktifSubeId,
  subeAcikMi,
}) => (
  <>
    {!subeYukleniyor && !aktifSubeId && (
      <div className="p-3.5 rounded-2xl bg-amber-950/60 border border-amber-500/50 text-amber-200 text-xs flex items-center gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          Merkez veritabanındaki <code className="font-mono text-white">gel_al_subeleri</code>{' '}
          koleksiyonunda aktif şube bulunamadı. Lütfen önce merkez panelden bir şube tanımlayın.
        </span>
      </div>
    )}
    {!subeAcikMi && (
      <div className="lg:hidden px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs font-bold flex items-center gap-2">
        <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
        <span>Şu an müşteri siparişine kapalı</span>
      </div>
    )}
  </>
);
