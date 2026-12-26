import React from 'react';
import { sistemHatasiBildir } from '@/src/MalzemeCekmeceleri/Sistem/sistemHataBildirimServisi';
import { BakimEkrani } from './BakimEkrani';

interface State {
  hataVar: boolean;
  hataKodu: string;
}

export class SistemHataSiniri extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hataVar: false, hataKodu: '' };
  }

  static getDerivedStateFromError(): State {
    return { hataVar: true, hataKodu: 'REACT_RENDER_HATASI' };
  }

  componentDidCatch(hata: Error, bilgi: React.ErrorInfo): void {
    const kaynak = String(bilgi?.componentStack || 'ErrorBoundary').trim().split('\n')[0] || 'ErrorBoundary';
    void sistemHatasiBildir({
      hataKodu: 'REACT_RENDER_HATASI',
      mesaj: hata?.message || 'Beklenmeyen arayüz hatası oluştu.',
      kaynak,
    });
  }

  render() {
    if (this.state.hataVar) {
      return (
        <BakimEkrani
          baslik="Kısa Bir Bakım Arasındayız"
          mesaj="Beklenmeyen bir ekran hatası oluştu. Ekibimiz otomatik olarak bilgilendirildi; lütfen sayfayı yenileyerek tekrar deneyin."
          tahminiSure="Birkaç dakika"
          hataKodu={this.state.hataKodu}
          onYenile={() => window.location.reload()}
        />
      );
    }
    return this.props.children;
  }
}
