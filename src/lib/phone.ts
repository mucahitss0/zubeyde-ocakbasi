export function normalizePhoneTR(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && digits.startsWith("5")) {
    return `+90${digits}`;
  }
  if (digits.length === 11 && digits.startsWith("05")) {
    return `+9${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("905")) {
    return `+${digits}`;
  }
  if (digits.length === 13 && digits.startsWith("0905")) {
    return `+${digits.slice(1)}`;
  }
  return null;
}

export function formatPhoneTR(phone: string): string {
  const norm = normalizePhoneTR(phone);
  if (!norm) return phone;
  const local = norm.slice(3); // 10 digits: 5xxxxxxxxx
  return `0${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6, 8)} ${local.slice(8, 10)}`;
}

export function telHref(phone: string): string {
  const norm = normalizePhoneTR(phone);
  if (norm) return `tel:${norm}`;
  const clean = phone.replace(/[^\d+]/g, "");
  return `tel:${clean}`;
}

export function waLink(phone: string, text?: string): string {
  const norm = normalizePhoneTR(phone);
  const digits = norm ? norm.slice(1) : phone.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}
