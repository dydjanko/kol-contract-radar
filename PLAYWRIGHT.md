# Playwright Setup

Installed for local browser automation in this workspace.

## What is set up

- Node-based Playwright package in the workspace
- System Chromium expected at: `/usr/bin/chromium-browser`
- Smoke test script: `playwright-smoke.js`

## Run the smoke test

```bash
cd /home/user/.openclaw/workspace
node playwright-smoke.js
```

## Notes

- Runs headless by default
- Override browser path with `PLAYWRIGHT_CHROMIUM_PATH`
- Good for JS-heavy pages, clicking, typing, screenshots, and dynamic sites
