export const REFERRAL_COOKIE = "innoprog_invite";
export function referralCode(value?: string | null) {
  const code = value?.trim().toUpperCase();
  return code && /^[A-Z0-9]{6}$/.test(code) ? code : null;
}
