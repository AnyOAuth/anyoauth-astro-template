import { normalizeBookmark } from './validation.mjs';

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    subject TEXT NOT NULL UNIQUE,
    provider TEXT NOT NULL,
    provider_subject TEXT,
    name TEXT,
    username TEXT,
    email TEXT,
    email_verified INTEGER NOT NULL DEFAULT 0,
    avatar_url TEXT,
    created_at TEXT NOT NULL,
    last_seen_at TEXT NOT NULL,
    login_count INTEGER NOT NULL DEFAULT 1
  )`,
  `CREATE TABLE IF NOT EXISTS bookmarks (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`,
  'CREATE INDEX IF NOT EXISTS bookmarks_user_idx ON bookmarks(user_id)',
];

const schemaReady = new WeakSet();

async function ensureSchema(db) {
  if (schemaReady.has(db)) return;
  await db.batch(SCHEMA.map((statement) => db.prepare(statement)));
  schemaReady.add(db);
}

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    subject: row.subject,
    provider: row.provider,
    providerSubject: row.provider_subject ?? null,
    name: row.name ?? null,
    username: row.username ?? null,
    email: row.email ?? null,
    emailVerified: Boolean(row.email_verified),
    avatarUrl: row.avatar_url ?? null,
    createdAt: row.created_at,
    lastSeenAt: row.last_seen_at,
    loginCount: Number(row.login_count ?? 1),
  };
}

function mapBookmark(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title,
    url: row.url,
    note: row.note ?? '',
    createdAt: row.created_at,
  };
}

export async function upsertUser(db, profile) {
  await ensureSchema(db);
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const row = await db
    .prepare(
      `INSERT INTO users
        (id, subject, provider, provider_subject, name, username, email, email_verified, avatar_url, created_at, last_seen_at, login_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
       ON CONFLICT(subject) DO UPDATE SET
         provider = excluded.provider,
         provider_subject = excluded.provider_subject,
         name = excluded.name,
         username = excluded.username,
         email = excluded.email,
         email_verified = excluded.email_verified,
         avatar_url = excluded.avatar_url,
         last_seen_at = excluded.last_seen_at,
         login_count = users.login_count + 1
       RETURNING id`,
    )
    .bind(
      id,
      profile.subject,
      profile.provider,
      profile.providerSubject ?? null,
      profile.name ?? null,
      profile.username ?? null,
      profile.email ?? null,
      profile.emailVerified ? 1 : 0,
      profile.avatarUrl ?? null,
      now,
      now,
    )
    .first();
  return row?.id ?? id;
}

export async function ensureUserId(db, profile) {
  await ensureSchema(db);
  const existing = await db.prepare('SELECT id FROM users WHERE subject = ?').bind(profile.subject).first();
  if (existing?.id) return existing.id;
  return upsertUser(db, profile);
}

export async function getUserById(db, id) {
  await ensureSchema(db);
  const row = await db.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  return mapUser(row);
}

export async function countUsers(db) {
  await ensureSchema(db);
  const row = await db.prepare('SELECT COUNT(*) AS count FROM users').first();
  return Number(row?.count ?? 0);
}

export async function listBookmarks(db, userId) {
  await ensureSchema(db);
  const { results } = await db
    .prepare('SELECT * FROM bookmarks WHERE user_id = ? ORDER BY created_at DESC')
    .bind(userId)
    .all();
  return (results ?? []).map(mapBookmark);
}

export async function createBookmark(db, userId, input) {
  const { title, url, note } = normalizeBookmark(input);
  await ensureSchema(db);
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  await db
    .prepare('INSERT INTO bookmarks (id, user_id, title, url, note, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, userId, title, url, note, now)
    .run();
  return { id, userId, title, url, note, createdAt: now };
}

export async function deleteBookmark(db, userId, bookmarkId) {
  await ensureSchema(db);
  const result = await db
    .prepare('DELETE FROM bookmarks WHERE id = ? AND user_id = ?')
    .bind(bookmarkId, userId)
    .run();
  return Boolean(result.meta?.changes);
}
