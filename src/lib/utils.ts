export function money(n: number): string {
  return (Math.round(n * 100) / 100).toLocaleString('ar-DZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function dateShort(iso: string): string {
  return new Date(iso).toLocaleDateString('ar-DZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString('ar-DZ', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function todayISO(): string {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
