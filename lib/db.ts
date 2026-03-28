import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { CHANNELS } from './config';
import type { DashboardMention, IngestedMessage } from './types';
import { extractContractMentions } from './contracts';

const dataDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'kol-dashboard.db');

fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS channels (
    slug TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    last_ingested_at TEXT
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    channel_slug TEXT NOT NULL,
    message_id TEXT NOT NULL,
    telegram_url TEXT NOT NULL,
    text TEXT NOT NULL,
    published_at TEXT NOT NULL,
    views INTEGER,
    ingested_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(channel_slug, message_id)
  );

  CREATE TABLE IF NOT EXISTS mentions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message_pk INTEGER NOT NULL,
    address TEXT NOT NULL,
    chain TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(message_pk, address, chain),
    FOREIGN KEY(message_pk) REFERENCES messages(id) ON DELETE CASCADE
  );
`);

const insertChannel = db.prepare(`
  INSERT INTO channels (slug, name, url)
  VALUES (@slug, @name, @url)
  ON CONFLICT(slug) DO UPDATE SET name=excluded.name, url=excluded.url
`);

for (const channel of CHANNELS) insertChannel.run(channel);

const upsertMessage = db.prepare(`
  INSERT INTO messages (channel_slug, message_id, telegram_url, text, published_at, views)
  VALUES (@channelSlug, @messageId, @telegramUrl, @text, @publishedAt, @views)
  ON CONFLICT(channel_slug, message_id) DO UPDATE SET
    telegram_url=excluded.telegram_url,
    text=excluded.text,
    published_at=excluded.published_at,
    views=excluded.views
`);

const selectMessagePk = db.prepare(`SELECT id FROM messages WHERE channel_slug = ? AND message_id = ?`);
const clearMentionsForMessage = db.prepare(`DELETE FROM mentions WHERE message_pk = ?`);
const insertMention = db.prepare(`INSERT OR IGNORE INTO mentions (message_pk, address, chain) VALUES (?, ?, ?)`);
const updateIngestedAt = db.prepare(`UPDATE channels SET last_ingested_at = ? WHERE slug = ?`);

export function ingestMessages(messages: IngestedMessage[]) {
  const tx = db.transaction((rows: IngestedMessage[]) => {
    for (const row of rows) {
      upsertMessage.run(row);
      const messagePk = (selectMessagePk.get(row.channelSlug, row.messageId) as { id: number } | undefined)?.id;
      if (!messagePk) continue;
      clearMentionsForMessage.run(messagePk);
      const mentions = extractContractMentions(row.text);
      for (const mention of mentions) {
        insertMention.run(messagePk, mention.address, mention.chain);
      }
      updateIngestedAt.run(new Date().toISOString(), row.channelSlug);
    }
  });

  tx(messages);
}

export function getDashboardMentions(limit = 200): DashboardMention[] {
  return db.prepare(`
    SELECT
      mentions.id,
      mentions.address,
      mentions.chain,
      messages.text AS messageText,
      messages.published_at AS publishedAt,
      messages.telegram_url AS telegramUrl,
      channels.name AS channelName,
      channels.slug AS channelSlug,
      messages.message_id AS messageId,
      messages.views AS views
    FROM mentions
    JOIN messages ON messages.id = mentions.message_pk
    JOIN channels ON channels.slug = messages.channel_slug
    ORDER BY datetime(messages.published_at) DESC
    LIMIT ?
  `).all(limit) as DashboardMention[];
}

export function getStats() {
  const [channels, messages, mentions] = [
    db.prepare('SELECT COUNT(*) as count FROM channels').get() as { count: number },
    db.prepare('SELECT COUNT(*) as count FROM messages').get() as { count: number },
    db.prepare('SELECT COUNT(*) as count FROM mentions').get() as { count: number },
  ];

  const channelBreakdown = db.prepare(`
    SELECT channels.slug, channels.name, channels.url, channels.last_ingested_at as lastIngestedAt,
      COUNT(DISTINCT messages.id) as messageCount,
      COUNT(mentions.id) as mentionCount
    FROM channels
    LEFT JOIN messages ON messages.channel_slug = channels.slug
    LEFT JOIN mentions ON mentions.message_pk = messages.id
    GROUP BY channels.slug, channels.name, channels.url, channels.last_ingested_at
    ORDER BY mentionCount DESC, messageCount DESC
  `).all();

  return {
    channels: channels.count,
    messages: messages.count,
    mentions: mentions.count,
    channelBreakdown,
  };
}
