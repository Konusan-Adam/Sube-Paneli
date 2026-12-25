import { SubeSiparisi } from '@/src/veritabani/SubeTipleri';

function htmlKacis(metin: string): string {
  return metin
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function siparisOdemeOzetiMetni(siparis: SubeSiparisi): string {
  const yontem = String(siparis.odeme_yontemi || '').trim();
  const durum =
    siparis.odeme_durumu === 'odendi'
      ? 'Ödendi'
      : siparis.odeme_durumu === 'kapida'
      ? 'Kapıda Ödeme'
      : 'Ödeme Bekliyor';
  return yontem ? `${yontem} · ${durum}` : durum;
}

export function siparisFisiYazdir(siparis: SubeSiparisi): void {
  if (typeof document === 'undefined') return;
  const cerceve = document.createElement('iframe');
  cerceve.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(cerceve);

  const kalemSatirlari = (siparis.urunler || [])
    .map(
      (u) =>
        `<tr><td>${u.adet}x ${htmlKacis(u.ad)}</td><td style="text-align:right">${(Number(u.adet || 0) * Number(u.fiyat || 0)).toFixed(2)} TL</td></tr>`
    )
    .join('');

  const html = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Fiş #${htmlKacis(siparis.siparis_kodu)}</title>
    <style>body{font-family:monospace;font-size:12px;width:76mm;margin:0;padding:8px;color:#111}h2{margin:0 0 4px;font-size:14px}p{margin:2px 0}table{width:100%;border-collapse:collapse;margin:8px 0;border-top:1px dashed #333;border-bottom:1px dashed #333}td{padding:4px 0}</style>
    </head><body>
      <h2>AFYON EV LEZZETLERİ</h2>
      <p><strong>${htmlKacis(siparis.sube_adi || 'Şube')}</strong></p>
      <p>Sipariş: #${htmlKacis(siparis.siparis_kodu)} · PIN: ${htmlKacis(siparis.pin_kodu)}</p>
      <p>Teslimat: ${siparis.teslimat_tipi === 'teslimat' ? 'Kurye Teslimatı' : 'Gel-Al'}</p>
      <p>Müşteri: ${htmlKacis(siparis.musteri_adi)} (${htmlKacis(siparis.musteri_telefon)})</p>
      ${siparis.teslimat_adresi_metni ? `<p>Adres: ${htmlKacis(siparis.teslimat_adresi_metni)}</p>` : ''}
      ${siparis.adres_notu ? `<p>Not: ${htmlKacis(siparis.adres_notu)}</p>` : ''}
      <table>${kalemSatirlari}</table>
      <p><strong>TOPLAM: ${Number(siparis.toplam_tutar || 0).toFixed(2)} TL</strong></p>
      <p>Ödeme: ${htmlKacis(siparisOdemeOzetiMetni(siparis))}</p>
    </body></html>`;

  const belge = cerceve.contentWindow?.document;
  if (!belge) { document.body.removeChild(cerceve); return; }
  belge.open();
  belge.write(html);
  belge.close();
  setTimeout(() => {
    cerceve.contentWindow?.focus();
    cerceve.contentWindow?.print();
    setTimeout(() => { if (cerceve.parentNode) cerceve.parentNode.removeChild(cerceve); }, 1000);
  }, 150);
}
