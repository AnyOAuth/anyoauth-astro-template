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

export interface ProjectRecord {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  activeApiKeys?: number;
}

export interface ApiKeyRecord {
  id: string;
  projectId: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
}

export interface OverviewStats {
  users: number;
  projects: number;
  activeApiKeys: number;
  bookmarks: number;
}

export function upsertUser(db: D1Database, profile: Profile): Promise<string>;
export function ensureUserId(db: D1Database, profile: Profile): Promise<string>;
export function getUserById(db: D1Database, id: string): Promise<UserRecord | null>;
export function listUsers(db: D1Database, limit?: number): Promise<UserRecord[]>;
export function countUsers(db: D1Database): Promise<number>;
export function getOverviewStats(db: D1Database): Promise<OverviewStats>;
export function listBookmarks(db: D1Database, userId: string): Promise<BookmarkRecord[]>;
export function createBookmark(
  db: D1Database,
  userId: string,
  input: { title?: string; url?: string; note?: string },
): Promise<BookmarkRecord>;
export function deleteBookmark(db: D1Database, userId: string, bookmarkId: string): Promise<boolean>;
export function listProjectsByOwner(db: D1Database, ownerId: string): Promise<ProjectRecord[]>;
export function getProjectForOwner(db: D1Database, ownerId: string, projectId: string): Promise<ProjectRecord | null>;
export function createProject(
  db: D1Database,
  ownerId: string,
  input: { name?: string; description?: string },
): Promise<ProjectRecord>;
export function updateProject(
  db: D1Database,
  ownerId: string,
  projectId: string,
  input: { name?: string; description?: string },
): Promise<ProjectRecord | null>;
export function deleteProject(db: D1Database, ownerId: string, projectId: string): Promise<boolean>;
export function listApiKeys(db: D1Database, projectId: string): Promise<ApiKeyRecord[]>;
export function createApiKey(
  db: D1Database,
  projectId: string,
  name?: string,
): Promise<{ apiKey: ApiKeyRecord; secret: string }>;
export function revokeApiKey(db: D1Database, projectId: string, keyId: string): Promise<boolean>;
