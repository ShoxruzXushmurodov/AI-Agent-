import {type StoredTestResult} from '../firebase';

export function formatUzbekDateTime(date: Date | null): string {
  if (!date) return '—';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}.${month}.${year} ${hours}:${minutes}`;
}

function escapeCsvCell(value: string, guardFormula = false): string {
  let sanitized = value;
  if (guardFormula && /^[=+\-\t\r]/.test(sanitized)) {
    sanitized = `'${sanitized}`;
  }
  const escaped = sanitized.replaceAll('"', '""');
  return `"${escaped}"`;
}

export function downloadResultsCsv(rows: StoredTestResult[]): void {
  const headers = [
    'Ism va familiya',
    'Telegram',
    'Viloyat',
    'Tuman / shahar',
    'Javoblar',
    'Sana',
  ];

  const lines = [
    headers.map((h) => escapeCsvCell(h)).join(','),
    ...rows.map((row) =>
      [
        escapeCsvCell(row.name, true),
        escapeCsvCell(row.telegram, false),
        escapeCsvCell(row.region, true),
        escapeCsvCell(row.district, true),
        escapeCsvCell(row.answers, true),
        escapeCsvCell(formatUzbekDateTime(row.createdAt), false),
      ].join(','),
    ),
  ];

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], {type: 'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);

  const today = new Date();
  const dateSlug = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  const link = document.createElement('a');
  link.href = url;
  link.download = `agentcraft-natijalar-${dateSlug}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
