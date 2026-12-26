# Starlight • the CardVault game roadmap

The first visit should take a minute. Pick an avatar, place a favorite card, fill a shelf and expand. Leave without losing progress. A player with one inexpensive card should eventually be able to build a great shop through creative challenges too.

## Two doors, one account

**Collector** keeps /scan, /collection, the binder studio and existing decks. Fast search, clear text, one primary action per page and advanced tools on demand. A player can collect without playing. **Play** starts at /play. The owner’s collection supplies display references. The room cannot sell, consume, copy or transfer the originals. /play/demo uses disposable sample cards. Switching modes should never interrupt an active scan. Later, add a phone companion for scanning, trades and displays.

## Delivery order

The first two releases are implemented. Each later step needs a review before release. Existing scanner, hardware and tabletop work continues alongside the game.

| Stage | Player experience | Exit check |
|---|---|---|
| 2.7.19 private preview | Starlight fox, three palettes, 2 → 4 → 6 spots, recent edits | Guest sees samples only. Cross-account IDs, duplicates, stale edits and excess expansion fail. |
| 2.7.20 • 3D | Front-facing 32° room, walking, nine character options and a furniture grid. | Validate item IDs, bounds, overlap, spawn, account revision and local catalog isolation. |
| Next • whole site | Shared silhouettes, illustrated icons, ink outlines, two-tone shadows and purple, gray and mint accents. Collector stays quiet. Play gets illustrated locations. | Review Home, login, dashboard, search, details, scanner, import, collection, decks, settings, staff pages and errors. Keep existing themes, prices-hidden choices, keyboard focus and reduced motion. |
| Room builder | Move furniture on a small grid, edit a shop sign and outfit, preview and undo. Display a set binder, packs, graded cards and custom collectibles. | Validate dimensions, placement limits and item references. Save across devices. Missing assets get placeholders. |
| Progression | Earn decor for a themed shelf, a completed checklist or a creative challenge. Add a seasonal display challenge with several free paths. | Cap size and reward frequency. No rewards for repeat scanning, account farming or raw card value. No penalties for missing days. |
| Safety before visitors | Private by default. Invite a friend to a curated copy of the room. Preset greetings first. | Block, mute, report, appeal, rate limits, privacy review, age safeguards, trained moderation and a tested emergency shutdown. No open messaging at launch. |
| Town and play | Small instanced plaza, opt-in presence, shop visits, solo practice, quick cooperative games and casual tables. | Server checks movement, seat assignment, game actions and timeouts. Rejoin after disconnection. Hide blocked users and enforce capacity. |
| Exchanges | Separate physical offers and digital trades. Use a clear final review with card identity, quantity, condition and both parties. | Verification, fraud review, cancellation, receipts, dispute handling and concurrency tests pass before transfer. |
| Official leagues | Free practice, seasons, scheduled ranked matches and tournaments with brackets, accessible schedules, no-show policies and appeals. | Official server validates decks, match actions, results, replays and rating changes. Review collusion, duplicate rewards and disconnects. |
| Community worlds | Publish a documented host kit, discovery manifest, compatibility tests and opt-in friend invites. | Independent identities, add-on isolation, revocation drills and outside review before linking any hosts. |
| Optional funding | Start with voluntary support or cosmetics. Keep scanning, collecting, room progression and ordinary play free. | Publish costs, alternatives, refund terms and vote results. No paid power or paid rating. Paid events need a separate decision and appropriate review. |

## Device targets

Render useful HTML first, with responsive CSS and small SVG sprites. Lazy-load rooms, camera, maps and audio independently. Offer a list alternative to every spatial action, visible focus, touch targets of at least 44 CSS pixels and no drag-only tasks. Keep gamepad and keyboard actions equivalent. Let players disable motion and expensive effects. Page large inventories and load only visible art. Cache versioned public assets separately from account data. Include slow network, offline recovery and account switching in tests.

Test narrow phones from 320 pixels, iPhone Safari, iPad portrait and landscape, desktop browsers, current Raspberry Pi browsers and console browsers where available. Verify camera permission denial, manual lookup, controller-only navigation, sleep and resume. Measure time to first interaction and memory on the weakest supported device before claiming support. Windows 95 is outside the authenticated client target. Consider a static offline viewer with synthetic data for vintage machines. Do not lower transport or sign-in requirements for legacy devices.

## Data and repair plan

The preview stores slot references, style IDs and 50 recent changes in the existing user Studio document under a revision lock. Guest state stays in memory. This bounded history is for troubleshooting. Before multiplayer, migrate it into versioned records, reconcile per-account totals and test restoring old and new backups. Proposed tables below are a design, not live migrations.

| Tables | Required data and invariant |
|---|---|
| worlds, memberships, profiles, avatars | World ID, scoped player ID, visibility, appearance and revision. Keep identity and public names separate. |
| item_types, item_definitions, item_versions, assets | Namespaced ID, kind, schema version, creator, rights, content digest, dimensions, slot types, limits, review state. Include cards, sets, sealed products, furniture, pets, clothing, badges and custom types. |
| issuers, attestations, revocations | Owner-approved company, permitted scope, exact subject and version, evidence reference, issuance, expiry, decision and revocation. A scan is a private claim. Recheck status at trade and match time. |
| holdings, ownership_events, reservations | Separate physical claims and issued digital units. Unique unit IDs, authoritative world, owner, quantity and ledger references. No negative balances or simultaneous reservations. |
| rooms, placements, quests, completions, grants | Owner, bounds, slot, item reference, unlock rule, progress and one grant per player and milestone. |
| invitations, friendships, blocks, reports, cases, appeals | Consent, expiry, visibility, evidence references, assigned reviewer, action, reason and independent appeal. |
| offers, offer_lines, confirmations, transfers, disputes | Versioned terms, mutual confirmations, expiry, idempotency key, status and receipt. Changing terms clears both approvals. |
| seasons, events, entries, matches, moves, results, ratings | Rules version, UTC schedule, server sequence, replay, final result, adjustments and reason. |
| roles, grants_admin, votes, audit_events, security_events, incidents, restore_runs | Scope, approval, expiry, conflict disclosures, request ID, actor, action, target, time, outcome, safe diff and repair reference. |
| peers, capabilities, add_on_versions, sync_receipts | Origin, verified domain, schema, permissions, approval, expiry, message ID and last accepted sequence. |

Require a versioned schema, original or licensed assets, bounded sizes, tests and moderation for each community item. Initial submissions are inert data only. Quarantine unknown types. Separate private custom items from official reviewed items. Approval of a design does not authenticate a physical copy. Only approved issuers may attest within their assigned scope. Revocation freezes affected official uses and opens review.

Digital exchanges reserve units, recheck authority and commit both transfers and ledger events together. Reject duplicate, expired and stale requests. Physical trades begin as nonbinding offers. Keep addresses out of rooms and ordinary logs. Never claim shipment or authenticity from a scan. Require a separate safety and dispute workflow before facilitating delivery.

## Rules and administration

No harassment, impersonation, scams, cheating, automation for rewards, unsolicited contact, posting private information or infringing uploads. Show rules before social access. Publish graduated consequences from warnings through temporary restrictions to removal. Provide case IDs, deadlines and appeal routes. Restrict contact and trading for younger players pending age and safety review.

| Role | Authority | Boundary |
|---|---|---|
| Player | Own room, privacy and offers | No writes to other accounts |
| Creator | Submit versioned items | Cannot approve own work |
| Moderator | Review reports, mute or suspend locally | Cannot mint items, read secrets or edit rankings |
| Referee | Manage assigned events and flag results | No inventory changes or self-adjudication |
| Verifier | Attest within an approved company scope | No admin or ownership powers |
| Operator | Deploy, isolate and restore a world | No unilateral changes to official balances |
| Owner and elected council | Appoint issuers, approve policy, fees and exceptional repairs | Require recorded reasons, term limits, recall votes, conflict recusals and two independent approvals for sensitive actions |

Use deny-by-default access checks per request, staff MFA, short-lived privileges and audited emergency access. Record successful and denied sensitive actions, authentication events, trade changes, moderation, imports, sync and recovery. Never collect passwords, tokens, raw camera frames or private conversations in ordinary logs. Use restricted case evidence, retention schedules and access logs. Proposed baseline is 30 days for operational logs and 90 days for security events, subject to review. Write critical events in the same transaction as changes and export a protected independent copy. Correct errors through compensating entries.

Rate-limit accounts, requests and expensive actions. Flag unusual trade velocity, repeated reward claims and impossible game actions. Use proportionate challenges and human appeals. Avoid automatic bans based only on shared IPs. Add per-feature pause switches, revoke sessions and isolate peers during an incident. Preserve evidence, restore into isolation, reconcile the ledger and backups, then reopen in stages. Keep daily verified backups plus an encrypted off-host copy, test quarterly recovery and define acceptable downtime and data loss before public release.

## Hosting and contributions

Publish an HTTPS website and a versioned discovery document per host. A short-lived single-use invitation code identifies a destination. Show the operator, permissions and data shared before consent. Use standard identity libraries, scoped short-lived tokens, separate origins, strict schemas, quotas and replay protection. Never exchange database credentials, login cookies or direct database connections. Friend servers own their saves and mods. They cannot mint official units, transfer official balances, grant staff roles or submit ranked results. Allow disconnection and removal of shared profile data. No executable third-party code on the official origin.

The repository currently uses PolyForm Noncommercial. Keep it intact pending rights review and owner selection of an open-source license. Inventory third-party art, fonts and data separately. Document local setup, contribution review, changelog, security reporting, schema migrations, test fixtures and compatibility policy before distributing a host kit. No public launch or billing is authorized by this roadmap.

References for implementation review include the OWASP [authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) and [logging](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) checklists.

## 2.7.20 controls and host item rules

Walk with WASD or arrows, press the directional buttons, or tap a reachable tile. The camera has zero yaw and 32° pitch. Character shows a magnified preview. Save an outfit to keep it. Build supports drag, tap, a selection list, cursor buttons, rotate, remove, undo, starter layout and save. The 11 × 8 floor accepts 32 one-tile pieces. The gold arrival tile stays clear. Cards stay on the wall rack. Movement is temporary. Signed-in outfit and layout saves use the existing room revision and 50-entry history. Guests start fresh each visit.

Official hosts leave CARDS_ROOM_WORLD and CARDS_ROOM_ITEMS unset. The API validates each slot against app/room_catalog.py. For a separate self-hosted installation with its own database, a host operator may set these **cards-api process environment variables** in a local Compose override and recreate that API. The official deployment remains unchanged.

```yaml
services:
  cards-api:
    environment:
      CARDS_ROOM_WORLD: local
      CARDS_ROOM_ITEMS: '[{"key":"local:lime","category":"color","tint":"#99DD44"},{"key":"local:rose-chair","category":"furniture","model":"chair","tint":"#EC6699"}]'
```

The list accepts up to 32 unique local keys. Supported categories are dye, color, shoes and furniture. Furniture uses a built-in model. No scripts, external files, new geometry or cross-world unlocks. Back up before removing any pack. Unavailable pieces drop out of previews and can be lost on a later save. Keep add-ons installed while their layouts are in use.
