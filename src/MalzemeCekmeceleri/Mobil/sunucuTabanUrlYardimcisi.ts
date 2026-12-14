import { envDegeriAl } from './surumYardimcisi';
import { yerliAndroidOrtamindaMi } from './AndroidKopruServisi';

export function sunucuTabanUrlAl(): string {
  const ozel = envDegeriAl('VITE_API_BASE_URL').replace(/\/+$/, '');
  if (ozel) return ozel;
  if (typeof window !== 'undefined' && !yerliAndroidOrtamindaMi()) {
    const koken = window.location.origin;
    if (koken.startsWith('https://') || koken.startsWith('http://localhost')) return '';
  }
  return '';
}

export function sunucuUcNoktasiHazirMi(): boolean {
  if (envDegeriAl('VITE_API_BASE_URL')) return true;
  return !yerliAndroidOrtamindaMi();
}
