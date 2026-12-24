/** Uzbek mobile number as Eskiz expects it (998XXXXXXXXX), or null. Accepts "+998 90 123-45-67", "901234567", ... */
export function normalizeUzPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  const local = digits.length === 12 && digits.startsWith("998") ? digits.slice(3) : digits.length === 9 ? digits : null;
  return local ? `998${local}` : null;
}

/** "+998 90 123 ** 67": enough for the client to recognise their number on screen. */
export function maskPhone(phone: string): string {
  const d = phone.replace(/\D/g, "");
  return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ** ${d.slice(10, 12)}`;
}
