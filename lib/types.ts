export type IngestedMessage = {
  channelSlug: string;
  channelName: string;
  telegramUrl: string;
  messageId: string;
  text: string;
  publishedAt: string;
  views?: number | null;
};

export type DashboardMention = {
  id: number;
  address: string;
  chain: string;
  messageText: string;
  publishedAt: string;
  telegramUrl: string;
  channelName: string;
  channelSlug: string;
  messageId: string;
  views: number | null;
};
