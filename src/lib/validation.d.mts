export interface BookmarkInput {
  title?: string;
  url?: string;
  note?: string;
}

export function normalizeBookmark(input: BookmarkInput): { title: string; url: string; note: string };
export function slugify(value: string): string;
export function normalizeProjectName(value: string | undefined): string;
export function normalizeDescription(value: string | undefined): string;
export function normalizeKeyName(value: string | undefined): string;
