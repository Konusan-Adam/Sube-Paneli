import { tanimsizAlanlariTemizle } from './firestoreYardimcisi';

export const MARIADB_API_URL = 'https://api.afyonevlezzetleri.com.tr/api.php';

export interface MariaDbYanit<T = Record<string, unknown>> {
  durum: 'basarili' | 'hata' | string;
  mesaj?: string;
  id?: string;
  veri?: T | null;
  veriler?: T[];
  [anahtar: string]: unknown;
}

export type MariaDbSorguGovde =
  | { koleksiyon: string; alan: string; deger: unknown; maks?: number }
  | { koleksiyon: string; alan: string; degerler: unknown[]; maks?: number }
  | { koleksiyon: string; belge_idleri: string[]; maks?: number };

export const VARSAYILAN_PHP_API_KEY = '5v2rJMA9-afyonevlezzetleri-5v2rJMA9';

export function phpApiKeyAl(): string {
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    const env = import.meta.env as Record<string, unknown>;
    const anahtar = env.PHP_API_GIZLI_ANAHTARI || env.VITE_PHP_API_GIZLI_ANAHTARI;
    if (anahtar) return String(anahtar).trim();
  }
  return VARSAYILAN_PHP_API_KEY;
}

export async function mariaDbGetIstek<T>(parametreler: Record<string, string | number>): Promise<MariaDbYanit<T>> {
  const arama = new URLSearchParams();
  Object.entries(parametreler).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v) !== '') arama.set(k, String(v));
  });
  const yanit = await fetch(`${MARIADB_API_URL}?${arama.toString()}`, {
    method: 'GET',
    headers: { 'X-Api-Key': phpApiKeyAl() },
    cache: 'no-store',
  });
  if (!yanit.ok) throw new Error(`MariaDB API HTTP ${yanit.status}`);
  return (await yanit.json()) as MariaDbYanit<T>;
}

export async function mariaDbPostIstek<T>(islem: string, govde: Record<string, unknown>): Promise<MariaDbYanit<T>> {
  const yanit = await fetch(`${MARIADB_API_URL}?islem=${encodeURIComponent(islem)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Api-Key': phpApiKeyAl() },
    body: JSON.stringify(tanimsizAlanlariTemizle(govde)),
  });
  if (!yanit.ok) throw new Error(`MariaDB API HTTP ${yanit.status}`);
  return (await yanit.json()) as MariaDbYanit<T>;
}

export function mariaDbKaydiNormallestir<T>(kayit: unknown, yedekId?: string): T {
  if (!kayit || typeof kayit !== 'object') return kayit as T;
  const obj = kayit as Record<string, unknown>;
  const id = String(obj.id || obj.kimlik || yedekId || '').trim();
  return (id && !obj.id ? { ...obj, id } : obj) as T;
}
