import * as cheerio from 'cheerio';
import { CHANNELS, MAX_MESSAGES_PER_CHANNEL } from './config';
import type { IngestedMessage } from './types';

function parseViews(raw: string | undefined): number | null {
  if (!raw) return null;
  const text = raw.trim().toLowerCase();
  const multiplier = text.endsWith('k') ? 1_000 : text.endsWith('m') ? 1_000_000 : 1;
  const numeric = Number.parseFloat(text.replace(/[^\d.]/g, ''));
  if (Number.isNaN(numeric)) return null;
  return Math.round(numeric * multiplier);
}

export async function fetchChannelMessages(slug: string): Promise<IngestedMessage[]> {
  const channel = CHANNELS.find((item) => item.slug === slug);
  if (!channel) throw new Error(`Unknown channel: ${slug}`);

  const response = await fetch(`https://t.me/s/${slug}`, {
    headers: {
      'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123 Safari/537.36',
    },
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    throw new Error(`Telegram fetch failed for ${slug}: ${response.status}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);
  const rows: IngestedMessage[] = [];

  $('.tgme_widget_message_wrap').slice(0, MAX_MESSAGES_PER_CHANNEL).each((_, element) => {
    const root = $(element).find('.tgme_widget_message').first();
    const dataPost = root.attr('data-post');
    const messageId = dataPost?.split('/')[1];
    const text = root.find('.tgme_widget_message_text').text().replace(/\s+\n/g, '\n').trim();
    const timeEl = root.find('time').first();
    const publishedAt = timeEl.attr('datetime') || '';
    const views = parseViews(root.find('.tgme_widget_message_views').text());

    if (!messageId || !text || !publishedAt) return;

    rows.push({
      channelSlug: channel.slug,
      channelName: channel.name,
      telegramUrl: `https://t.me/${slug}/${messageId}`,
      messageId,
      text,
      publishedAt,
      views,
    });
  });

  return rows;
}

export async function fetchAllChannels() {
  const settled = await Promise.allSettled(CHANNELS.map((channel) => fetchChannelMessages(channel.slug)));
  const messages: IngestedMessage[] = [];
  const errors: { slug: string; error: string }[] = [];

  settled.forEach((result, index) => {
    const slug = CHANNELS[index]?.slug ?? `channel-${index}`;
    if (result.status === 'fulfilled') {
      messages.push(...result.value);
    } else {
      errors.push({ slug, error: result.reason instanceof Error ? result.reason.message : String(result.reason) });
    }
  });

  return { messages, errors };
}
