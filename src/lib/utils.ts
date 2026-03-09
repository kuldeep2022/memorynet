import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { formatDistanceToNow, format } from 'date-fns';
import { MemoryCategory } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'MMM d, yyyy');
}

export function getRelativeTime(dateStr: string): string {
  return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
}

export function getCategoryIcon(category: MemoryCategory): string {
  const icons: Record<MemoryCategory, string> = {
    article: 'FileText',
    research: 'GraduationCap',
    code: 'Code2',
    video: 'Play',
    tweet: 'Twitter',
    note: 'StickyNote',
    bookmark: 'Bookmark',
  };
  return icons[category];
}

export function getCategoryColor(category: MemoryCategory): string {
  const colors: Record<MemoryCategory, string> = {
    article: '#06b6d4',
    research: '#8b5cf6',
    code: '#22c55e',
    video: '#ef4444',
    tweet: '#3b82f6',
    note: '#f59e0b',
    bookmark: '#ec4899',
  };
  return colors[category];
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '...';
}
