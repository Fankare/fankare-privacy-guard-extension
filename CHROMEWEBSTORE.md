# Chrome Web Store Listing — Fankare Privacy Guard — Photo & Video EXIF/GPS Stripper

> Last Updated: 2026-11-24

## Store Listing

**Extension Name** [REQUIRED]
Fankare Privacy Guard — Photo & Video EXIF/GPS Stripper

**Short Description** [REQUIRED]
Automatically strips hidden GPS coordinates, camera serials, and timestamps from photos and .MOV/.MP4 videos before you upload.

**Detailed Description** [REQUIRED]
Fankare Privacy Guard automatically removes hidden GPS location coordinates, camera hardware identifiers, and recording timestamps from your photos and videos right before they upload to social and creator platforms.

Key features:
Automatically cleans JPEG and PNG photos when you attach files on supported social and creator websites
Removes hidden Apple QuickTime GPS coordinates and creation timestamps from iPhone .MOV and .MP4 videos with zero quality loss
Includes an instant offline file cleaner right inside the toolbar popup for sanitizing files anytime
Displays a subtle confirmation badge whenever hidden location or camera metadata is stripped before upload
Works 100% offline on your device — your photos and videos are never uploaded to any external server

How to use it:
1. Install Fankare Privacy Guard and keep the toggle set to Active.
2. Select any JPEG, PNG, MOV, or MP4 file on X, Reddit, Instagram, Threads, Bluesky, Discord, Telegram Web, Patreon, OnlyFans, Fansly, LoyalFans, ManyVids, or Fankare.
3. Your file is sanitized automatically on your device before the website receives it, or click the toolbar icon anytime to clean and download a local file manually.

Privacy guarantee:
All photo and video sanitization happens strictly on your own computer. Zero images, videos, filenames, or browsing activity are ever transmitted off your device.

Support and free web toolkit:
Explore 24 additional free, browser-private creator calculators and privacy utilities at https://fankare.vip/tools

**Category** [REQUIRED]
Photos

**Single Purpose** [REQUIRED]
Strips hidden EXIF, device serial, and GPS location metadata from photo and video files locally before upload.

**Primary Language** [REQUIRED]
English

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Screenshot 1 [REQUIRED] | 1280×800 | ✅ Ready | `store-assets/screenshot-1-1280x800.png` |
| Small Promo Tile [RECOMMENDED] | 440×280 | ✅ Ready | `store-assets/promo-440x280.png` |

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Saves the user's on/off protection toggle and a local-only counter of how many files have been sanitized on their device. |
| `https://x.com/*`, `https://twitter.com/*`, `https://*.reddit.com/*`, `https://*.instagram.com/*`, `https://*.threads.net/*`, `https://bsky.app/*`, `https://discord.com/*`, `https://web.telegram.org/*`, `https://onlyfans.com/*`, `https://fansly.com/*`, `https://*.loyalfans.com/*`, `https://*.manyvids.com/*`, `https://*.patreon.com/*`, `https://fankare.vip/*` | content_scripts matches | Detects file-upload inputs on major social and creator platforms so attached JPEG, PNG, MOV, and MP4 files can have hidden GPS and EXIF metadata removed locally before upload. |

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL** [REQUIRED]
https://fankare.vip/privacy.html (Standalone extension policy also included in `PRIVACY_POLICY.md`)

## Distribution

**Visibility**: Public
**Regions**: All regions

## Developer Info

**Publisher Name** [REQUIRED]
Aurora Interactive (Fankare)

**Contact Email** [REQUIRED]
support@fankare.vip

**Support URL / Email** [RECOMMENDED]
https://fankare.vip/tools

**Homepage URL** [RECOMMENDED]
https://fankare.vip

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-11-24 | Initial release with lossless JPEG, PNG, MOV, and MP4 metadata & GPS sanitization. | Draft |
