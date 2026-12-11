/**
 * Email address with its local part hidden but recognizable to its owner:
 * "ines@lumen.fr" → "i•••s@lumen.fr", "jo@lumen.fr" → "j•••@lumen.fr".
 */
export function maskEmail(email: string): string {
  const at = email.lastIndexOf('@');
  if (at < 1) return '•••';
  const local = email.slice(0, at);
  const last = local.length > 2 ? local.slice(-1) : '';
  return `${local[0]}•••${last}${email.slice(at)}`;
}
