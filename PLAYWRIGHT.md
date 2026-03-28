# Playwright Setup

Installed for local browser automation in this workspace.

## What is set up

- Node-based Playwright package in the workspace
- System Chromium expected at: `/usr/bin/chromium-browser`
- Smoke test script: `playwright-smoke.js`
- X latest-tweet extractor: `x-latest-tweet.js`
- Default persistent profile dir for authenticated browsing: `/home/user/snap/chromium/common/chromium`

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
- Override persistent profile dir with `PLAYWRIGHT_PROFILE_DIR`
- Good for JS-heavy pages, clicking, typing, screenshots, and dynamic sites
- On X, anonymous browsing can be misleading; authenticated persistent Chromium profiles expose a much more reliable timeline
- Do not keep normal Chromium open while Playwright uses the same profile, or the profile lock will block access
