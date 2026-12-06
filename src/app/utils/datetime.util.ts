export function parseUtcDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value.endsWith('Z') || value.includes('+') ? value : `${value}Z`);
  return date;
}

export function toLocalDatetimeInput(utcIso: string): string {
  const date = parseUtcDate(utcIso);
  if (!date) return utcIso.slice(0, 16);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
