export interface BookmarkInput {
  title?: string;
  url?: string;
  note?: string;
}

export function normalizeBookmark(input: BookmarkInput): { title: string; url: string; note: string };
