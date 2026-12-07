export function parseUtcDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  return new Date(value + 'Z');
}

export function toLocalDatetimeInput(utcIso: string): string {
  const date = parseUtcDate(utcIso);
  if (!date) return '';
  const year = date.getFullYear();
  const month: string = String(date.getMonth() + 1).padStart(2, '0');
  const day: string = String(date.getDate()).padStart(2, '0');
  const hours: string = String(date.getHours()).padStart(2, '0');
  const minutes: string = String(date.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}
