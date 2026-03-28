const { chromium } = require('playwright');

(async () => {
  const handle = process.argv[2] || 'balajis';
  const profileDir = process.env.PLAYWRIGHT_PROFILE_DIR || '/home/user/snap/chromium/common/chromium';
  const context = await chromium.launchPersistentContext(profileDir, {
    headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || '/usr/bin/chromium-browser',
  });

  const page = context.pages()[0] || await context.newPage();
  await page.goto(`https://x.com/${handle.replace(/^@/, '')}`, {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  await page.waitForTimeout(8000);

  const tweets = await page.locator('article').evaluateAll((articles) => {
    return articles.map((article) => {
      const text = article.innerText || '';
      const time = article.querySelector('time');
      const statusLink = Array.from(article.querySelectorAll('a[href*="/status/"]'))
        .map((a) => a.getAttribute('href'))
        .find((href) => href && !href.endsWith('/analytics'));
      return {
        text,
        datetime: time?.getAttribute('datetime') || null,
        pinned: /^Pinned\b/.test(text),
        statusLink: statusLink || null,
      };
    });
  });

  const candidates = tweets
    .filter((t) => t.datetime && t.statusLink)
    .map((t) => ({
      ...t,
      ts: Date.parse(t.datetime),
      cleanText: t.text.replace(/^Pinned\s*/,'').trim(),
    }))
    .sort((a, b) => b.ts - a.ts);

  if (!candidates.length) {
    throw new Error('No tweet candidates found');
  }

  const pinned = candidates.find((t) => t.pinned) || null;
  const latestNonPinned = candidates.find((t) => !t.pinned) || null;

  console.log(JSON.stringify({
    handle,
    pinned: pinned ? {
      datetime: pinned.datetime,
      statusLink: pinned.statusLink,
      text: pinned.cleanText,
    } : null,
    latestNonPinned: latestNonPinned ? {
      datetime: latestNonPinned.datetime,
      statusLink: latestNonPinned.statusLink,
      text: latestNonPinned.cleanText,
    } : null,
  }, null, 2));

  await context.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
