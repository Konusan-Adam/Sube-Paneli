export interface YerelOturumKullanicisi {
  uid?: string | null;
  email?: string | null;
  emailVerified?: boolean | null;
  isAnonymous?: boolean | null;
  tenantId?: string | null;
  providerData?: { providerId?: string | null; email?: string | null }[];
}

export const db = null;
export const firebaseVeritabani = null;
export const auth: { currentUser: YerelOturumKullanicisi | null } | null = null;

export const canliFirebaseAktifMi = (): boolean => false;
