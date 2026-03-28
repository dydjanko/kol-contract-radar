import { formatDistanceToNowStrict } from 'date-fns';

export function compactNumber(value: number | null | undefined) {
  if (value == null) return '—';
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value);
}

export function timeAgo(date: string) {
  return formatDistanceToNowStrict(new Date(date), { addSuffix: true });
}

export function truncate(text: string, max = 220) {
  return text.length <= max ? text : `${text.slice(0, max - 1)}…`;
}
