import {formatDistanceToNow} from 'date-fns';
import type {Range} from '../types/breed';

export function formatRange(
  range: Range | undefined,
  unit: string,
): string {
  if (!range) {
    return '—';
  }
  if (range.min === range.max) {
    return `${range.min} ${unit}`;
  }
  return `${range.min}–${range.max} ${unit}`;
}

export function formatLastSynced(timestamp: number | null): string {
  if (!timestamp) {
    return 'Never synced';
  }
  return `Last synced ${formatDistanceToNow(timestamp, {addSuffix: true})}`;
}

export function formatTemperament(tags: string[]): string {
  return tags.map(tag => tag.charAt(0).toUpperCase() + tag.slice(1)).join(' · ');
}
