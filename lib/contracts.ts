const EVM_RE = /\b0x[a-fA-F0-9]{40}\b/g;
const TRON_RE = /\bT[1-9A-HJ-NP-Za-km-z]{33}\b/g;
const SOLANA_RE = /\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/g;

export type ContractMention = {
  address: string;
  chain: 'evm' | 'solana' | 'tron' | 'unknown';
};

const CONTEXT_RE = /(ca\b|contract|address|buy|entry|ticker|pair|launch|token|dex|chart|pump|sol|eth|base|bsc|tron)/i;

function uniqueMentions(items: ContractMention[]): ContractMention[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.chain}:${item.address}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function extractContractMentions(text: string): ContractMention[] {
  const matches: ContractMention[] = [];
  const normalized = text.replace(/\u00a0/g, ' ').trim();

  for (const address of normalized.match(EVM_RE) ?? []) {
    matches.push({ address, chain: 'evm' });
  }

  const contextful = CONTEXT_RE.test(normalized);

  if (contextful) {
    for (const address of normalized.match(TRON_RE) ?? []) {
      matches.push({ address, chain: 'tron' });
    }

    for (const address of normalized.match(SOLANA_RE) ?? []) {
      if (/^[0-9]+$/.test(address)) continue;
      if (address.length < 32 || address.length > 44) continue;
      matches.push({ address, chain: 'solana' });
    }
  }

  return uniqueMentions(matches);
}
