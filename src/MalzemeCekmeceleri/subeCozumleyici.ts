import { GelAlSubesi } from '@/src/veritabani/VeriTipleri';

export function subeKaydiniNormallestir(sube: GelAlSubesi): GelAlSubesi {
  const gercekId = String(sube.id || sube.kimlik || '').trim();
  const hamEposta = sube.eposta ?? (sube as { e_posta?: unknown }).e_posta;
  const temizEposta = hamEposta !== undefined ? String(hamEposta || '').trim() : '';
  return {
    ...sube,
    id: gercekId,
    kimlik: String(sube.kimlik || gercekId).trim(),
    ...(temizEposta ? { eposta: temizEposta } : {}),
  };
}

export function aktifSubeyiCoz(
  subeler: GelAlSubesi[],
  kullaniciSubeId?: string | null,
  secilenSubeId?: string | null
): GelAlSubesi | null {
  if (!Array.isArray(subeler) || subeler.length === 0) return null;

  const temizSecilen = String(secilenSubeId || '').trim();
  if (temizSecilen) {
    const secili = subeler.find((s) => s.id === temizSecilen || s.kimlik === temizSecilen);
    if (secili) return secili;
  }

  const temizKullaniciSube = String(kullaniciSubeId || '').trim();
  if (temizKullaniciSube) {
    const eslesen = subeler.find((s) => s.id === temizKullaniciSube || s.kimlik === temizKullaniciSube);
    if (eslesen) return eslesen;
  }

  return subeler.find((s) => s.acik_mi !== false) || subeler[0] || null;
}
