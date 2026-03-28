import { fetchAllChannels } from '../lib/telegram';
import { ingestMessages, getStats } from '../lib/db';

async function main() {
  const { messages, errors } = await fetchAllChannels();
  ingestMessages(messages);
  const stats = getStats();

  console.log(JSON.stringify({
    ingestedMessages: messages.length,
    extractedMentions: stats.mentions,
    channelStats: stats.channelBreakdown,
    errors,
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
