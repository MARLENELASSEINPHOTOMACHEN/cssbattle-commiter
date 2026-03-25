# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Chrome extension (Manifest V3) that automatically commits CSS Battle solutions to a GitHub repository when the user clicks "Submit" on cssbattle.dev. The committed file is named `cssbattle_YYYY-MM-DD.html`.

The root directory contains a sample "Getting Started" Chrome extension (from Google's tutorial) that is unrelated to the actual extension. **The real extension lives entirely in `extension/`.**

## Architecture

All extension code is in `extension/`:

- **`content.js`** — Content script injected on `cssbattle.dev/play/*`. Listens for Submit button clicks (capture phase), extracts code from CodeMirror 6 editor (`.cm-content .cm-line` elements joined with newlines), sends it to the service worker via `chrome.runtime.sendMessage`. Uses `MutationObserver` for SPA navigation resilience. Shows toast notifications for commit status.
- **`background.js`** — Service worker. Receives messages from content script, commits files via GitHub Contents API (`PUT /repos/{owner}/{repo}/contents/{path}`). Handles both create and update (fetches existing file SHA). Also validates tokens via `GET /user`.
- **`popup.html` + `popup.js`** — Setup UI for pasting a GitHub fine-grained PAT and configuring `owner/repo` + branch. Settings stored in `chrome.storage.local`.
- **`manifest.json`** — MV3 manifest. Minimal permissions: `storage` + host permissions for `cssbattle.dev` and `api.github.com` only.

## Key Design Decisions

- **Fine-grained PAT over OAuth**: No backend server needed. User scopes the token to a single repo with only `Contents: Read & Write` permission.
- **Content script reads DOM, not CodeMirror JS objects**: Content scripts run in an isolated world and can't access page JS globals. Code is extracted via `.cm-line` element `textContent`.
- **Service worker has no global state**: Always reads settings from `chrome.storage.local` per request (MV3 workers can terminate at any time).

## Development

Load the extension in Chrome:
1. Go to `chrome://extensions`, enable Developer Mode
2. Click "Load unpacked", select the `extension/` directory
3. After code changes, click the refresh icon on the extension card **and reload any open cssbattle.dev tabs** (content scripts only inject on fresh page loads)

## Gotcha

`battle-html.html` in the repo root is a reference HTML snapshot of a cssbattle.dev daily battle page (used for understanding the DOM structure). It is not part of the extension.
