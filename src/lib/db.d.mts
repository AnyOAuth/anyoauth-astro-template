import type { D1Database } from '@cloudflare/workers-types';
import type { Profile } from '@anyoauth/node';

export interface UserRecord {
  id: string;
  subject: string;
  provider: string;
  providerSubject: string | null;
  name: string | null;
  username: string | null;
  email: string | null;
  emailVerified: boolean;
  avatarUrl: string | null;
  createdAt: string;
  lastSeenAt: string;
  loginCount: number;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  title: string;
  url: string;
  note: string;
  createdAt: string;
}

export function upsertUser(db: D1Database, profile: Profile): Promise<string>;
export function ensureUserId(db: D1Database, profile: Profile): Promise<string>;
export function getUserById(db: D1Database, id: string): Promise<UserRecord | null>;
export function countUsers(db: D1Database): Promise<number>;
export function listBookmarks(db: D1Database, userId: string): Promise<BookmarkRecord[]>;
export function createBookmark(
  db: D1Database,
  userId: string,
  input: { title?: string; url?: string; note?: string },
): Promise<BookmarkRecord>;
export function deleteBookmark(db: D1Database, userId: string, bookmarkId: string): Promise<boolean>;
