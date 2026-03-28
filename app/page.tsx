import { fetchAllChannels } from '@/lib/telegram';
import { getDashboardMentions, getStats, ingestMessages } from '@/lib/db';
import { compactNumber, timeAgo, truncate } from '@/lib/format';

async function ensureData() {
  const stats = getStats();
  if (stats.messages > 0) return stats;
  const { messages } = await fetchAllChannels();
  ingestMessages(messages);
  return getStats();
}

export default async function HomePage() {
  const stats = await ensureData();
  const mentions = getDashboardMentions(150);

  return (
    <main className="container">
      <section className="hero">
        <div className="kicker">Public MVP</div>
        <h1 className="title">KOL Contract Radar</h1>
        <div className="subtitle">
          Live-ish dashboard for contract-address mentions across a curated set of Telegram KOL channels. Chain agnostic for now, contract-only first, with ticker parsing left for the next iteration.
        </div>
        <div className="actions">
          <a className="button" href="/api/mentions" target="_blank">JSON feed</a>
          <a className="button" href="/api/refresh" target="_blank">Refresh endpoint</a>
        </div>
      </section>

      <section className="grid stats">
        <div className="card"><div className="statValue">{stats.channels}</div><div className="statLabel">Tracked channels</div></div>
        <div className="card"><div className="statValue">{stats.messages}</div><div className="statLabel">Messages cached</div></div>
        <div className="card"><div className="statValue">{stats.mentions}</div><div className="statLabel">Contract mentions</div></div>
      </section>

      <section className="card" style={{ marginBottom: 18 }}>
        <h2 className="sectionTitle">Coverage</h2>
        <div className="grid channelGrid">
          {stats.channelBreakdown.map((channel: any) => (
            <div key={channel.slug} className="card">
              <div className="channelName">{channel.name}</div>
              <div className="channelMeta">
                <div><span className="muted">Mentions:</span> {channel.mentionCount}</div>
                <div><span className="muted">Messages cached:</span> {channel.messageCount}</div>
                <div><span className="muted">Last ingest:</span> {channel.lastIngestedAt ? timeAgo(channel.lastIngestedAt) : 'never'}</div>
                <a className="button" href={channel.url} target="_blank">Open channel</a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card tableWrap">
        <h2 className="sectionTitle">Latest contract mentions</h2>
        <table className="table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Channel</th>
              <th>Chain</th>
              <th>Address</th>
              <th>Context</th>
              <th>Views</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {mentions.map((mention) => (
              <tr key={mention.id}>
                <td>{timeAgo(mention.publishedAt)}</td>
                <td>{mention.channelName}</td>
                <td><span className="badge">{mention.chain}</span></td>
                <td className="address">{mention.address}</td>
                <td>{truncate(mention.messageText)}</td>
                <td>{compactNumber(mention.views)}</td>
                <td><a className="button" href={mention.telegramUrl} target="_blank">Open</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="footer">Ingestion source: Telegram public channel pages. No private APIs or Telegram auth required for this MVP.</div>
    </main>
  );
}
