# Fankare Privacy Guard (Chrome, Edge & Firefox Manifest V3 Extension)

Automatically strips hidden **EXIF**, **camera serial numbers**, and **iPhone QuickTime (`.MOV` / `.MP4`) ISO-6709 GPS coordinates** locally in the browser whenever you attach photos or videos on X, Reddit, Instagram, Threads, Bluesky, Discord, Telegram Web, Patreon, OnlyFans, Fansly, LoyalFans, ManyVids, or Fankare.

- **Zero Server Uploads:** 100% lossless in-memory binary scrubbing
- **Single Minimal Permission:** Only `storage` (no `tabs`, `cookies`, `webRequest`, or `<all_urls>`)
- **Web Toolkit Companion:** [Fankare Free Creator Tools (24 Utilities)](https://fankare.vip/tools)

## Load Unpacked Locally (Chrome / Brave / Edge)
1. Open `chrome://extensions` and enable **Developer mode**.
2. Click **Load unpacked** and select this repository folder.

## Build Store-Ready Submission ZIPs (Chrome Web Store, Edge Add-ons & Firefox AMO)
```bash
./package-extension.sh
```
See `CHROMEWEBSTORE.md` for copy-paste store descriptions and permission justifications.
