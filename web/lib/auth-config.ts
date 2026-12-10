export const ALLOWED_ADMIN_EMAIL = 'milky.lacks.toes@gmail.com';

export function isAllowedAdminEmail(email?: string | null): boolean {
  return typeof email === 'string' && email.trim().toLowerCase() === ALLOWED_ADMIN_EMAIL;
}
