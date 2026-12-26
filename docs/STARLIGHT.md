# Starlight • the CardVault game roadmap

The first visit should take a minute. Pick an avatar, place a favorite card, fill a shelf and expand. Leave without losing progress. A player with one inexpensive card should eventually be able to build a great shop through creative challenges too.

## Two doors, one account

**Collector** keeps /scan, /collection, the binder studio and existing decks. Fast search, clear text, one primary action per page and advanced tools on demand. A player can collect without playing. **Play** starts at /play. The owner’s collection supplies display references. The room cannot sell, consume, copy or transfer the originals. /play/demo uses disposable sample cards. Switching modes should never interrupt an active scan. Later, add a phone companion for scanning, trades and displays.

## What comes next

The social game is for adults (18+). Aim for a lively late-1990s cartoon MMO. Keep the camera locked, the player in control and the collection tools quick to use. The following work is planned unless marked shipped.

1. **Art and interaction first.** 2.7.22 introduces the Play sidebar link, marquee and skyline, bold title treatment, furniture menus, seated and resting poses, and private decor pockets. Next give the avatar expressive faces, walk-to-seat transitions and outfit silhouettes. Draw distinctive locations, chunky inked props and themed room sets. Keep readable menus, touch alternatives and a low-effects option. Check phone, desktop and Raspberry Pi frame times before expanding the map.
2. **Ownership before visitors.** Current free decor is counted by type inside one account. Saved layouts draw from the pocket first. Before introducing valuables, assign each piece a stable instance ID, catalog version, world, owner account ID, location and revision. Show the current username from that account. Enforce movable, usable, pocketable and tradable flags independently on the server for every input path. A visitor may sit with permission but cannot move or pocket the host’s chair. Fixed doors, stairs and walls have no movement menu. Reject stale edits and locked items.
3. **Expand the home.** Unlock a larger floor and then a second room. Link rooms by paired doorways and floors by up/down stairs. Save each room independently and load one at a time. Reserve clear arrival tiles, check access at both ends and provide Return home. Test blocked landings, deleted exits, disconnects, room caps and restore. Never strand a player or lose stored items.
4. **Give every target useful actions.** Right-click, hold or use the keyboard. Move item offers reposition, rotate and pocket for eligible owners. Actions offers Examine with origin, owner, function and restrictions. Extend Sit, Rest and Stand up with lights, reading, pet care and games at tables. For another player show only permitted profile, wave, chat, visit, trade, challenge, mute, block and report actions. Respect room rules, consent and occupied seats.
5. **Social play and goals.** Start with invited visits and work toward a town map, clubs, customizable shops and optional adult free-text conversation. Allow casual language. No sexual content or killing. Prevent harassment, scams, threats and spam. Add age checks, player controls, reports, appeals and staffed moderation before public chat. Reward collection milestones, hosting, creative exhibits and cooperative mini-games with levels, titles and earned in-game coins for rooms, decor and clothing. Record grants and spending in a ledger, cap repeat rewards and test for duplicate claims. No cash-out or paid strength.
6. **Trade safely.** Lock both offers at confirmation. In one transaction recheck both owners, versions, world and eligibility, move items to recipients’ pockets, change owner IDs and write paired receipts. Refresh displayed names and revoke former owner actions immediately. Cancel, timeout or failure must release locks without transferring anything. Test concurrent trade versus move, retry and recovery. Physical exchanges remain separate. Local add-ons stay on the local host.
7. **Later seasons.** Let players raise avatar-like companions and join optional team campaigns through card matches, pet races and cooperative puzzles. Score objectives and award banners. Players and companions return unharmed. Keep casual play available outside events.

Record durable changes with actor, target, world, revision, time, before/after, outcome and request ID. Keep security and moderation records access-controlled with retention limits. Test reconciliation, isolated restore and audited reversals before shared inventories. The current 50-entry room history is only a preview.

## Build mode shortcuts (planned next)

- **Enter from your area.** Right-click or long-press inside your own room or plot to see **Enter Build Mode** at the top level. Keep **Build here** on free tiles to start at that spot. Hide build options outside your area, including public spaces and other players’ rooms. Check both the player’s location and the target.
- **Leave in one step.** Keep a large **Exit Build** button visible over the game on desktop and touch screens. Press **B** to toggle Build and Walk. Ignore shortcuts while typing, using a form or holding a modifier. **Esc** closes the current menu first, then exits Build when no menu is open.
- **Protect edits.** If changes are pending, offer **Save and exit**, **Discard and exit** or **Keep building** before exiting or crossing a doorway. A failed save keeps the draft open. Close stale menus on area changes. Recheck ownership on the server for every edit.
- **Acceptance checks.** Test both sides of a plot boundary, visits, touch controls, keyboard-only play, chat typing, unsaved edits and lost permissions. Neither the toolbar nor a shortcut can bypass area restrictions.

## Delivery order

The private preview is implemented through 2.7.22. Each later step needs a review before release. Existing scanner, hardware and tabletop work continues alongside the game.

| Stage | Player experience | Exit check |
|---|---|---|
| 2.7.19 private preview | Starlight fox, three palettes, 2 → 4 → 6 spots, recent edits | Guest sees samples only. Cross-account IDs, duplicates, stale edits and excess expansion fail. |
| 2.7.20 • 3D | Front-facing 32° room, walking, nine character options and a furniture grid. | Validate item IDs, bounds, overlap, spawn, account revision and local catalog isolation. |
| 2.7.21–22 | Context menus, Play navigation, private pockets and furniture poses. | Check right-click, long press, undo and saved counts. |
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
