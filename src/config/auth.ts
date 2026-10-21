export const COMPANY_NAME = "Sirisoft";

// Only work emails on this domain can sign in.
export const COMPANY_EMAIL_DOMAIN = "sirisoft.co.th";

export const SESSION_COOKIE = "tm_session";

// Sessions last one working day.
export const SESSION_TTL_SECONDS = 60 * 60 * 10;

export function isCompanyEmail(email: string) {
  return email.trim().toLowerCase().endsWith(`@${COMPANY_EMAIL_DOMAIN}`);
}
