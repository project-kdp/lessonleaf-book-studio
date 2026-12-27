/** Customer profile preferences saved on this device (accounts arrive in a later release). */
export interface CustomerProfile {
  name: string;
  email: string;
}

const KEY = 'lessonleaf.profile.v1';
export const REDUCE_MOTION_KEY = 'lessonleaf.reduceMotion.v1';

export function getProfile(): CustomerProfile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { name: '', email: '' };
    const parsed = JSON.parse(raw) as Partial<CustomerProfile>;
    return { name: parsed.name ?? '', email: parsed.email ?? '' };
  } catch {
    return { name: '', email: '' };
  }
}

export function saveProfile(profile: CustomerProfile): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* ignore */
  }
}

export function getReduceMotion(): boolean {
  try {
    return localStorage.getItem(REDUCE_MOTION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setReduceMotion(on: boolean): void {
  try {
    localStorage.setItem(REDUCE_MOTION_KEY, on ? '1' : '0');
  } catch {
    /* ignore */
  }
  document.documentElement.classList.toggle('reduce-motion', on);
}
