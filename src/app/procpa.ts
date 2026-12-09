export const PROCPA_SOURCE = "procpa";
export const PROCPA_COOKIE = "innoprog_procpa";
export const PROCPA_COOKIE_AGE = 30 * 24 * 60 * 60;

export function procpaClickId(value: string | null | undefined) {
  return value && /^[A-Za-z0-9._~-]{1,255}$/.test(value) ? value : undefined;
}
