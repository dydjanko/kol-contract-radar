# Playwright Setup

Installed for local browser automation in this workspace.

## What is set up

- Node-based Playwright package in the workspace
- System Chromium expected at: `/usr/bin/chromium-browser`
- Smoke test script: `playwright-smoke.js`
- X latest-tweet extractor: `x-latest-tweet.js`

## Run the smoke test

```bash
cd /home/user/.openclaw/workspace
node playwright-smoke.js
```

## Get the latest visible X post for a handle

```bash
cd /home/user/.openclaw/workspace
node x-latest-tweet.js balajis
```

## Notes

- Runs headless by default
- Override browser path with `PLAYWRIGHT_CHROMIUM_PATH`
- Good for JS-heavy pages, clicking, typing, screenshots, and dynamic sites
- On X, do not trust DOM order alone; inspect `time[datetime]`, track pinned vs non-pinned separately, and sort extracted posts by timestamp
