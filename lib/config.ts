export type ChannelConfig = {
  slug: string;
  name: string;
  url: string;
};

export const CHANNELS: ChannelConfig[] = [
  { slug: 'theosjournal1', name: "Theo's Journal", url: 'https://t.me/theosjournal1' },
  { slug: 'sondercalls', name: 'Sonder Signals', url: 'https://t.me/sondercalls' },
  { slug: 'ihzanswhaleschool', name: 'ihzans whaleschool', url: 'https://t.me/ihzanswhaleschool' },
  { slug: 'missorplays', name: "A’s alpha", url: 'https://t.me/missorplays' },
  { slug: 'zincalpha', name: "zinc's alpha", url: 'https://t.me/zincalpha' },
];

export const MAX_MESSAGES_PER_CHANNEL = 40;
