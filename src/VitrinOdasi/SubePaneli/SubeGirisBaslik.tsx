import React, { useState } from 'react';
import { Store } from 'lucide-react';

export const SubeGirisBaslik: React.FC = () => {
  const [logoHatali, setLogoHatali] = useState<boolean>(false);
  return (
    <div className="text-center space-y-2">
      <div className="w-20 h-20 mx-auto rounded-2xl bg-[#180A1F] border-2 border-[#DDAF53]/80 overflow-hidden flex items-center justify-center shadow-xl">
        {!logoHatali ? (
          <img
            src="/marka_logosu.jpg"
            alt="Afyon Ev Lezzetleri Resmi Logosu"
            onError={() => setLogoHatali(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <Store className="w-9 h-9 text-[#DDAF53]" />
        )}
      </div>
      <h1 className="text-lg sm:text-xl font-bold text-[#DDAF53] tracking-wide uppercase">
        Şube Yönetim Paneli
      </h1>
    </div>
  );
};
