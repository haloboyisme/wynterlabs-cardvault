<div align="center">

# 🃏 WynterLabs CardVault

### Scan it. Sort it. Own your collection.

**A private, self-hosted trading-card scanner and collection vault built for
collectors—not subscriptions.**

![Version](https://img.shields.io/badge/version-2.7.8-7c3aed?style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker-self--hosted-2496ed?style=for-the-badge&logo=docker&logoColor=white)
![AI assisted](https://img.shields.io/badge/development-AI--assisted-14b8a6?style=for-the-badge)
![License](https://img.shields.io/badge/license-PolyForm%20Noncommercial-f59e0b?style=for-the-badge)

</div>

> [!NOTE]
> WynterLabs CardVault is a fun, AI-assisted hobby project. I built it as a practical
> way to organize my cards and experiment with AI while avoiding another paid
> collection app—especially for scanning many cards. It is not a commercial
> service or a promise of permanent professional support.

## 🌈 Why this project exists

Collecting cards can already be expensive. Keeping track of them should not
require another monthly subscription just to scan, organize, price, and build
decks from cards you already own.

The goal is a simple but semi-advanced workspace that:

- runs on hardware you control;
- has no required paid app subscription;
- keeps collection and account data in your installation;
- makes single-card and multi-card scanning practical;
- remains understandable enough for hobbyists to operate; and
- costs relatively little to start and maintain beyond your hardware,
  electricity, storage, and internet connection.

AI helped with planning, coding, testing, documentation, and troubleshooting.
The project still requires human confirmation for scanned cards and human care
when installing, securing, backing up, or changing it.

## ✨ Version 2 at a glance

| Area | What is included |
|---|---|
| 🟣 **Catalogs** | Magic, Pokémon, Yu-Gi-Oh!, One Piece, Digimon, Star Wars: Unlimited, Union Arena, Disney Lorcana, and Riftbound browsing with game and set filtering |
| 🩵 **Scanner** | Manual single-card and faster card-by-card sessions with correction and exact-printing confirmation |
| 🟢 **Collection** | Quantities, conditions, finishes, values, game statistics, advanced sorting, bulk selection, import, and export |
| 🟠 **Decks** | Deck creation and management using cards from one supported game at a time |
| 🔵 **Dashboard** | Collection totals, pricing coverage, activity, and private hour-to-all-time value-history charts |
| 🟡 **Accounts** | Owner setup, invitations, roles, themes, sessions, recovery controls, and MFA |
| 🔴 **Safety** | Private-by-default deployment, generated secrets, HTTPS, isolated services, and backup tools |

Scanner recognition is an assistant, not an authority. Every scan should be
checked before saving because artwork, glare, angle, collector numbers, promos,
and reprints can produce an incorrect match.

## Latest updates — Version 2.7.8

Account-scoped failed-scan history, either-face catalog matching, deeper scan recovery, draggable captured-photo inspection, automatic OBS audio and a redesigned streamer studio are available on `v2` after the v2.7.7 tag. See [follow-up notes](docs/post-v2.7.7-updates.md). The v2.7.7 release tag remains unchanged.

Open **Scan → Scan history · failed attempts** for failures and retry outcomes. Upgrade branch `v2` deployments through migration `0025_scan_diagnostics` before restarting the updated application; see the follow-up notes for retention and privacy details.

## ✨ New in Version 2.7.8

A redesigned collector workspace adds sidebar/top navigation, header search, phone shortcuts, six new looks, dashboard arrangement and named appearance presets with import/export and restore. Existing tools, themes and settings remain available. [Version 2.7.8 notes](docs/v2.7.8-release.md) · [Customization guide](docs/PERSONALIZATION.md).

### Included from Version 2.7.7

- **Custom backgrounds:** 15 illustrated scenes across Magic-inspired, Pokémon-inspired, anime and holiday categories, plus plain theme colors; layer your own PNG, JPEG or GIF over a preset. Personal choices stay per account/browser; admins can save site-wide defaults and restore branding.
- **Comfort and speed:** adjustable motion speed and three interface cue styles. Animated uploads switch to a still while scanning, hidden, reduced-motion or low-power mode is active.
- **Catalog recovery:** all supported games by default, live per-game results and retry failed games only. One failed provider no longer stops the remaining games.
- **Scanner and recap:** wider framing, zoom out/in, rotated and contrast-enhanced OCR retries, uncapped saved recap lists and smaller export image buffers.

### Existing streamer and personalization features

- **Scan & stream:** seven reveal styles, eight backgrounds, four layouts,
  custom card backs, private OBS links, pack recaps and local video downloads.
- **Sound library:** 15 original cues plus Off, with per-event Try buttons.
- **Session recovery:** automatic finished-pack replay and Replay last session after refresh/restart.
- **Pull celebrations:** separate found/accepted sounds and configurable
  $5, $10, $20, $50 and $100 jingles, comic messages, confetti and sparks.
- **Personal workspace:** 42 Base Modes, including seven original desktop/console-inspired
  themes, optional interface sounds and low-power background motion.
- **Refreshed pages:** clearer Account, Admin, Home and Dashboard layouts;
  additional collection statistics start closed.
- **Brand Studio:** shared colors, typography, finishes, navigation, page sections,
  welcome copy, footer and announcements, with preview and saved settings.

Start in **Account → Look & comfort** for themes, **Scan → Streamer preview**
for presentation, or **Admin → Site & branding** for shared design.
Interface sounds default off; streamer master mute defaults off for new settings.
Saved choices are preserved. OBS overlay audio starts automatically where allowed; ordinary browsers may still require a user gesture.

[Release notes](docs/v2.7.7-release.md) ·
[Streamer guide](docs/STREAMER-PREVIEW.md) ·
[Personalization and branding](docs/PERSONALIZATION.md)

## Previous update: Version 2.6

| Update | What you can do now |
|---|---|
| 🧠 **Remembered scan sets** | Leave Scan and return to the last game/set, separately for each account and game on that browser. Choose Auto to clear the set. |
| 💵 **Sales-based collection value** | See a separate total based on matching TCGplayer Market Prices × your quantities, with priced/unpriced coverage and a same-copy asking-price comparison. |
| 🔎 **Card price details** | Compare daily low/median/high asking prices and sales-based Market Price by finish, with source dates and stale-data labels. |
| 📈 **Interactive dashboard** | Explore numeric axes, a timeline slider, exact snapshots, pricing coverage and a data table. |
| 🃏 **Difficult-card matching** | Match either half of split/Room titles, review ambiguous printings explicitly and retry stalled searches without losing the captured photo. |

**Custom Card Import**, introduced in V2.5.9, remains available for missing cards,
optional artwork/set details/values, collections, decks and JSON import/export.

Prices use the free TCGCSV feed; no paid provider key is required. Market Price
is a sales-based aggregate, not individual eBay completed-sale records. Missing
prices stay unavailable, and fees, shipping and exact condition are not included.
Foil/promo guidance helps review; it does not automatically detect foil finish.

[Version 2.6 release notes](docs/v2.6.0-release.md) ·
[Price comparison guide](docs/PRICE-COMPARISON.md) ·
[Custom Card Import guide](docs/CUSTOM-CARD-IMPORT.md)

## 🧪 Version 2 release

Version 2 expands the catalog foundation
to Magic: The Gathering, Pokémon, Yu-Gi-Oh!, One Piece, Digimon, Star Wars:
Unlimited, Union Arena, Disney Lorcana, and Riftbound. It also includes the
private Brand Studio and ongoing scanner improvements, including conditional
sideways-card recognition and labeled Digimon reference-artwork fallback when
an exact provider image is unavailable.

Keep backups and review scanned printings before saving. Recognition remains a
private assistant rather than an authority, even when CardVault preselects one
confident printing.

Authorized owner, Super Admin, and Admin accounts can also configure one
installation-wide catalog refresh schedule from the Admin catalog card. It can
run every 1-168 hours, daily, or weekly using a selected 24-hour time and IANA
time zone, for one supported game or all games. Manual refresh remains
available, and the panel reports the next run and latest result.

V2 account administration now includes a searchable and filterable managed
account directory, compact role/account/MFA-requirement badges, explicit
confirmation warnings, and success feedback after existing account actions.
This reuses the current authorization and session-revocation APIs; it does not
add an identity provider or weaken owner and Super Admin boundaries.

Scanner and collection completion adds explicit match feedback, reliable
one-result preselection, responsive single- and multi-card workspaces,
game-level collection totals, expanded sorting, and safe exact-printing
research links. TCGplayer and eBay open as independent third-party searches;
CardVault does not sell cards or process payments, shipping, messages, or
seller accounts.

## 🔐 Privacy and data boundaries

- Collections, accounts, imports, exports, and backups remain under the
  installer's control.
- Scanner photos are transient and are discarded instead of becoming a stored
  public photo library.
- Database and API services remain internal to the Docker network; the HTTPS
  proxy is the intended entry point.
- Installation secrets are generated locally and are never included in this
  repository.
- OBS links are private viewing credentials; rotate or disable an exposed link.
  Shared branding is readable before sign-in, so keep private information out of it.
- Card prices are estimates for reference—not appraisals or guaranteed sale
  values.

> [!IMPORTANT]
> Keep the server updated, protect the generated secrets, enable MFA for
> privileged accounts, and test backups before trusting the system with a large
> collection.

## 🧭 Version 2.7.8 and the road to Version 3

The roadmap is intentionally flexible because this is a fun project—not a
commitment to update the software forever.

### Completed V2 foundations

- Responsive and accessible single-card and multi-card scanning with correction,
  retry, session feedback, exact-printing confirmation, and one-result preselection.
- Multi-game collection filtering, advanced sorting, game/set statistics,
  pricing coverage, and private value-history presentation.
- Safe outbound exact-printing research links to TCGplayer and eBay without
  internal commerce or member-to-member transactions.
- Searchable account administration, optional member MFA, mandatory privileged
  MFA, trusted-browser handling, open member signup, invitation roles, and
  scheduled catalog refresh controls.
- Password-confirmed email changes, owner-reviewed deletion requests,
  hierarchy-safe MFA resets, and owner-only account deletion without requiring
  an outbound email service.
- A signed-in community feed for opted-in display names, recent card additions,
  catalog refreshes, and set releases. Sharing is off by default and never
  includes email, value, condition, notes, sessions, IP addresses, or scan photos.
- One-command Docker installation, generated secrets, backup/recovery tooling,
  and a documented owner-controlled release process.

### Included in V2.5

- Optional outbound mail configuration, signup email verification, and
  forgotten-password recovery using short-lived single-use reset links. The
  project will not email temporary passwords.
- Optional Google sign-in/linking using each installation's own credentials;
  username/password remains available. See [Google setup](docs/GOOGLE-SIGN-IN.md)
  and [email setup](docs/EMAIL-SETUP.md).

### Remaining roadmap

| Target | Remaining work |
|---|---|
| **Device acceptance** | Retry the missed physical cards; long phone/tablet sessions, camera switching/rotation/sleep and a real 100+ card recording. Controlled OBS audio passed; the live account overlay still needs end-to-end device verification. |
| **V2.8 experimental** | Physical feeder acceptance. The private Hardware Lab/firmware prototype is not included in this public release. |
| **V3** | Magic/Pokémon solo tabletop practice with saved decks, zones and counters. |
| **V3.5** | Account-owned wireless feeders and Bluetooth, subject to device/browser compatibility. |
| **Later V3+** | Assisted gameplay tracking, friend/tournament displays, companion tablets, expanded community/multiplayer and broader hardware setup. |

Completed features are removed from the backlog. See the
[remaining-work roadmap](docs/V3-ROADMAP.md) and
[streamer setup guide](docs/STREAMER-PREVIEW.md).
These are future directions without promised dates. Difficult-card and long-session
acceptance still needs real camera/card testing; automated checks are not a
substitute for that testing.

## ⚖️ License and card-data notice

This project is source-available for noncommercial use under the
[PolyForm Noncommercial License 1.0.0](LICENSE). Commercial use or resale
requires separate written permission from WynterLabs. This description is not
legal advice; read the complete license and [required notice](NOTICE).

Card names, images, rules text, set data, trademarks, and price references
belong to their respective owners and providers. Follow each provider's terms,
attribution requirements, and acceptable-use rules.

## 🚦 Start here

- [Browse current guides and release history](docs/README.md)
- [Use scanning and failed-scan history](docs/SCANNING.md)
- [Install with the standalone Docker workflow](docs/INSTALL.md)
- [Read the security policy and current private-reporting limitations](SECURITY.md)
- [Read contribution expectations](CONTRIBUTING.md)
- [Review the GitHub publishing checklist](docs/GITHUB-PUBLISHING-CHECKLIST.md)
- [Review final V2.5 release readiness](docs/v2.5-release-readiness.md)
- [Read the Version 2.7.8 release notes](docs/v2.7.8-release.md)
- [See the staged Version 3 roadmap](docs/V3-ROADMAP.md)
- [Understand account and private community controls](docs/ACCOUNT-AND-COMMUNITY.md)

---

## 🐳 Installation

### Recommended host

- Ubuntu 26.04 LTS amd64
- Minimum personal setup: **2 vCPU, 4 GiB RAM, 512 MiB swap, 60 GiB SSD**
- Recommended for faster scans and larger backups: **4 vCPU, 8 GiB RAM,
  100 GiB SSD**
- A LAN IP address or DNS name that will stay assigned to the server

### One copy-and-paste command

Replace `YOUR_HOST_OR_IP` with the DNS name or LAN address people will use to
open WynterLabs CardVault:

```sh
sudo apt-get update && sudo apt-get install -y git && git clone --depth 1 --branch v2 https://github.com/haloboyisme/wynterlabs-cardvault.git && cd wynterlabs-cardvault && sudo ./deploy/standalone/bootstrap.sh --host YOUR_HOST_OR_IP
```

This command installs the maintained `v2` branch, currently version **2.7.8**.
Record the installed commit with `git rev-parse HEAD`; the branch can advance.
The older `v2.7.7` tag remains unchanged. Existing installations should follow the
[upgrade guide](docs/UPGRADING.md), including backup and isolated restore checks.

The bootstrap checks or installs Docker Engine and Docker Compose, generates
unique secrets, builds the four-service stack, applies database migrations,
waits for health checks, and displays the HTTPS setup address.

### Finish setup

1. Open the `/setup` address printed by the installer.
2. Read the one-time bootstrap code from the protected local path printed by
   the installer. The code is generated for that installation; there is no
   default setup password.
3. Create your own owner username, email, and strong password.
4. Trust the generated local CA certificate on devices that will open the app.
5. Create a backup and test recovery before importing a large collection.

For alternate ports, recovery, upgrades, and additional details, follow the
[complete Docker installation guide](docs/INSTALL.md).

---

<div align="center">

Made for fun, learning, and collectors who would rather spend money on cards.

</div>

Latest follow-up: [Expanded scenes and simplified replay controls](docs/scenes-and-replay.md).
