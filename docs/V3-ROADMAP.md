# CardVault and Starlight • Product roadmap

**2.7.62 · Phase 8 implementation. Next priority is observing a first session and improving the weakest interaction.** This plan supersedes earlier phase numbers in the release notes below. Phase numbers identify goals, not deadlines. Collection and scanner work can ship alongside the game.

## What a player should see

Start inside a private, furnished shop. Tap the floor to walk, a visitor to talk, or the phone to explore. Offer one guided project using sample prints. Keep an empty collection fully playable. Let experienced users skip guidance and keep advanced tools inside Build, the phone or a placed computer.

| Goal | Where to go |
|---|---|
| Try a first project | Pick a first project → Reading nook or Mini gallery |
| Follow a story | Phone → Quests for next actions, Journal for memories |
| Change the room | Build → pick an item → preview → save or cancel |
| See friends and events | Phone → Travel → Lantern Market |
| Manage real cards | Collection and Scanner remain separate web pages |

Keep the original, outlined Neon Arcade 3D art, a front-facing three-quarter starting view, four corner locks, player follow and a whole-floor overview. Make primary actions visible on touch. Right-click, long press and controller shortcuts supplement them. Use text with icons, legible contrast, clear focus and restrained animation. Never depend on sound or color alone.

## Where we are

| Phase | Working foundation | Still verify or refine |
|---|---|---|
| 1–2 | Private shop, first projects, Journal and rewards | A newcomer can finish without a guide |
| 3–4 | Custom avatar, furniture, wall tools, saved surfaces, seven floor sizes | Test movement, shadows and replacement across devices |
| 5–6 | Approach animations, phone, computers, travel and solo venues | Check obstruction, cancellation and returning home |
| 7 | Six skills, levels through 99, room ranks, tickets and Orbit | Measure pacing, reward duplication and reasons to return |
| 8 | Shop visitors, four destinations, nine friendship chapters and seasonal lanterns | Playtest dialogue, schedule clarity, display reactions and seasonal rollover |

### Phase 8 playthrough

1. Visit Lantern Market and choose either response with each neighbor. The market rotates stalls every eight hours UTC. All three remain available.
2. Return home. Help Pax, Ivy and Nova pick prints in order. A clear aisle beside a stocked card shelf or stand lets visitors browse a real display. Quests remains available if aisles are blocked. No card changes hands.
3. Revisit the neighbors. Light the lanterns in the shown order and finish each story. Each chapter awards one ticket and 50 Projects XP once. A festival clear awards one ticket and 50 Games XP once per UTC day. The order changes with the season. December 24–31 has a holiday theme.
4. Check Journal after a reload on a signed-in account. Try a wrong lantern, repeated claim and interrupted trip. Check the layout, display, XP and ticket history. Guest progress ends when the preview closes.

## Next solo releases

| Phase | Player outcome | Work and acceptance check |
|---|---|---|
| 9 · Homes | Connect, name and revisit rooms | Start with a third room behind a reversible migration. Stable room and object IDs, reciprocal doors and stairs, floor map, templates, undo and recovery. Preserve the shop and greenhouse. Stress-test 250 rooms up to 500 × 500 before raising the cap. |
| 10 · Items | Build a room with a purpose | Versioned catalog with footprint, mount, rotation, action, approach points, preview, unlock and provenance. Add kitchen, living, bedroom, bath, garden, arcade, shop and architecture sets. Test alignment, grouping, light presets, interactive displays, storage and blocked paths. |
| 11 · Character and pets | Dress up and train a companion | Expand body and outfit choices, expressions, 24-frame interactions, species and training. Test animation with every outfit. Separate food storage from ordinary drawers. Prototype optional energy and rest without locking out play. |
| 12 · Skills and shops | Earn something worth using | Add cooking, crafting, business, exploration and pet skills to 99. Introduce NPC shops, recipes and cosmetic unlocks. Record every grant, spend and reversal in an independent ledger before exchange. Test replay, refunds and balance. |
| 13 · City | Discover a place and bring something home | Interactive travel map, clothing and furniture stores, pet center, park, museum, cinema, mall, bowling alley, beach, boardwalk, stadium and seasonal districts. Each needs an activity, story and obvious exit. |
| 14 · Activities | Choose a different way to play | Fishing, gardening, cooking, treasure hunts, racing, bowling, pinball, companion contests, original solo card battles, difficulty options and tournaments. Progress must work offline from social features. |
| 15 · Fit and finish | Play comfortably on different screens | Polish cel shading, lighting, camera occlusion, cutscenes, phone and computer apps. Measure input latency, frame time, battery and memory on iPhone, iPad, desktop, controller browsers and low-power hardware. Offer reduced effects and a lightweight fallback. Publish tested compatibility only. |
| 16 · Solo acceptance | Enjoy a second session by choice | Observe five new players including non-collectors across touch and desktop. Four should finish a project and explain expansion unaided. Three should start another activity and return within a week unprompted. Verify cross-device saves, reconnect, restore and owner review. Retest failures. |

## Online phases remain closed

Keep solo accounts private. Begin online work only after the [solo acceptance checks](STARLIGHT.md#when-to-start-multiplayer). Never expose a public server on the strength of automated tests alone.

| Phase | Deliverable | Gate before release |
|---|---|---|
| 17 | Adult community rules, least-privilege admins, reports, blocks, appeals, anti-bot limits and incident recovery | Test moderation, access boundaries, audit integrity, rollback and restore. No sexual content or killing. |
| 18 | Opt-in profiles, friends, messages, social skills | Private defaults, audience previews, block and delete controls |
| 19 | Invited rooms, shared lounges and world map | Guests cannot change possessions. Test disconnect and capacity handling. |
| 20 | Separate physical trade proposals and digital transfers | Ownership checks, two confirmations, escrow, disputes, receipts and atomic settlement. Scanning alone never proves ownership. |
| 21 | Shared games and card tables | Private hands, agreed formats, reconnect and fair play. Add third-party games only with appropriate rights. |
| 22 | Official ranked seasons and scheduled tournaments | Server-authoritative results, anti-cheat review and appeals |
| 23 | Open-source hosting and local extensions | Publish contribution and licensing guidance, versioned APIs and isolated add-ons. No shared database credentials. Local assets never enter official ranks. |
| 24 | Approved verifiers and governance | Provenance, revocation, server trust lists, elections, audit and conflict rules |
| 25 | Optional payments and public launch | Keep core play free. Publish costs and vote records. No paid competitive advantage. Test refunds and operational readiness. |

## Collection and hardware track

- **Capture** — Real cameras, foil and glare trials, auto-crop, batch review, feeder calibration, jams and safe recovery.
- **Manage** — Smart folders, saved searches, duplicates, selling inventory, sealed products, graded cards and certificates.
- **Understand** — Portfolio history, missing observations, gains, privacy and reconciliation. Verify email alerts and password reset delivery.
- **Share** — Private-by-default collection links, limited profiles, accessibility, site-wide navigation and a later scan/display/trade mobile companion.
- **Operate** — Diagnostics, certificate trust, backup restore drills, admin history, scanner firmware, tabletop simulation and wireless ownership. Never commit secrets or recovery files.

## How work ships

Preserve existing data, features and the separate collection workflow. Test new and furnished accounts, guest isolation, replay, invalid input and touch controls. Keep server validation and a bounded audit trail. Verify a restore before production upgrades. Compare account counts, collection quantities and service health afterward. Keep implementation, device testing and player acceptance separate in every release note.

Design references for this iteration include [Webkinz mobile room controls](https://webkinznewz.ganzworld.com/announcements/rooms-now-available-on-the-webkinz-mobile-app/), [RuneScape activity tracking](https://rs.runescape.com/de/news/19751-december-2nd-mega-patch-notes) and [Microsoft guidance on teaching controls](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/109). These are interaction references. Keep original characters, art, layout and stories.

See [detailed design and recovery notes](STARLIGHT.md) and [release history](../CHANGELOG.md).

---

## Historical notes and retained specifications

The dated notes below preserve earlier plans, feature history and hardware requirements. Use the phase table above for current priorities.

## 2.7.59 — Room to grow

After both projects and the greenhouse connection, earn ranks 4–7 through
Quests. Expand each floor separately. Keep the existing furniture and card layout.

| Rank | Floor | Shop level | Greenhouse level | Furnishings |
|---|---|---|---|---|
| Specialty | 80 × 80 | 9 | 10 | 48 |
| Showcase | 150 × 150 | 11 | 12 | 64 |
| Landmark | 300 × 300 | 13 | 14 | 80 |
| Masterwork | 500 × 500 | 15 | 16 | 96 |

Large floors have a simplified distant view. Zoom in for tile detail. Paint
in sections of up to 20 × 20. Four designer palettes add twelve finishes.
Pax, Ivy and Nova browse an open shop aisle. Select a visitor to approach
and open their request. Quests also works when the shop has no clear aisle.
Reduced motion keeps visitors still.

Two rooms remain available. Additional rooms, advanced specialty projects,
physical device trials and multiplayer safety reviews remain on the roadmap.

## 2.7.58 — Signals over Starlight

Phone → Travel → Observatory opens three solo star charts. Light every star once
in beacon order and bank each chart for 50 Games XP and a ticket. An active Orbit
can suggest a move after one flight. Journal records discoveries. After all three
shop introductions, a customer returns daily for a print recommendation worth
50 Projects XP and one ticket. The server checks routes and UTC dates under the
room revision lock. Guest play remains temporary.

## 2.7.57 — Neon Arcade scenes

Nine 24-frame story sequences use the current player model and outfit, including
Journal replays. Skip dismisses the story and Reduce Motion shows its final pose.
Room interactions, drawer slides and emotes use 24 timed frames. Walking and running
sample a 24-position stride at movement speed. Low detail keeps instant interactions.
No changes to quest rewards, collections or save data.

## 2.7.56 — Room expansion shortcut

An exclamation mark and Expand room button appear in Walk mode when the current
room qualifies. Preview the new space and confirm or cancel without opening the
phone. Quests keeps the same preview and requirements. No save format changes.

## 2.7.55 — Active quests

Quests shows unfinished stories, available visitors, training, room goals and daily
tasks. Each shows the next action and reward. Journal keeps story progress, selected
gallery prints and daily results until their UTC reset. Room rewards and tools remain
available after completion. No reward amounts or saved progression changed.

## 2.7.54 — Journal and Neon Arcade

Phone Quests focuses on the current project. Journal tracks both rooms, visitors,
flight school, rank goals and daily requests. Scene replays remain available at home.
Add-on quest packs are planned. Orbit trails the player, flaps, blinks and hovers.
Neon Arcade is the base style. Build → Floors & walls supports dragging finishes or
choosing a target by button. Advanced design keeps existing presets and tile tools.

## 2.7.53 — Shop visitors and flight school

The Mini Gallery selection now stays in Phone → Quests without covering the floor.
In Walk mode, open Quests → Shop visitors. Recommend prints to three solo characters,
then train Orbit on three obstacle courses after a delivery. Each first success earns
50 XP and one ticket. At 40 × 40, earn Specialty, Showcase, Landmark and Masterwork
at levels 9, 11, 13 and 15 with additional goals per room. These ranks grant prestige.
Larger physical floors, roaming visitors and repeatable training remain planned.
Multiplayer stays gated on solo testing and safety review.

**Main game priority — [Single-player first](STARLIGHT.md#single-player-first).** Build a complete solo journey from a first display to a furnished home, a second room and long-term mastery. [Playtest the solo experience](STARLIGHT.md#when-to-start-multiplayer) before introducing multiplayer. Collector tools, scanner work, solo practice, backups and security continue alongside Play.

**2.7.52 · Solo skills and characters.** Phone quests include rotating requests, skill XP, tickets and the Orbit companion. Shared play stays behind the [playtest requirements](STARLIGHT.md#when-to-start-multiplayer).

**2.7.51 · [Arcade Lounge](STARLIGHT.md#arcade-lounge).** Visit the lounge and café from Phone → Travel. The first Phase 7 and 8 features include daily challenges, tickets, prize glows and two characters. Add shared hangouts, multiplayer games and card tables during Town and play after safety checks.

**Solo progression · 2.7.48** — [Skills and shop displays](STARLIGHT.md#player-skills-and-shop-displays--2748) connect player levels to room-specific expansion goals.

**Phase 5 underway · 2.7.47** — [Walk to each object and animate its use](STARLIGHT.md#walk-to-use-an-object), starting with drawers and closets. [Keep quests on the phone and achievements on both devices](STARLIGHT.md#planned-app-access).

**Phase 4 · 2.7.35** — Playtest [Build mode — hold to move](STARLIGHT.md#build-mode--hold-to-move). Highlight the selected piece, count down for three seconds in a ring above it, then let the player move and rotate a translucent preview with mouse, keyboard, touch or controller.

[Make each room your own](STARLIGHT.md#make-each-room-your-own). Neon Arcade is the starting direction for new rooms. Keep Gallery House and future styles available as optional presets. Room-wide floors, walls and windows can be mixed in 2.7.34. 2.7.35 adds tile and wall painting, window placement, ceiling trim, doors, lighting, furniture colors, searchable thumbnails, favorites and named presets.

Playtest the new [Phase 3 furniture scale and visual redesign](STARLIGHT.md#phase-3-priority--furniture-scale-and-visual-redesign). Start with beds two or three tiles long and a full lying-down pose. Apply appropriate sizes and usable space to every object. Compare new room art and simpler controls on phone and desktop before expanding the catalog.

Continue to [polish the solo experience](STARLIGHT.md#polish-the-solo-experience). Playtest the Phase 2 quests, expansion, reveals, zoom and three-wall door planner on desktop, mobile and controllers. Drawers now accept pocket furniture. Other item categories and food follow later.

Longer term — [house designs, interactive furniture and room ranks](STARLIGHT.md#house-design-and-room-ranks). Grow up to 250 rooms per player, each up to 500 × 500 tiles.

Updated for V2.7.44. Build supports drag placement from Pocket and the furniture tray. Wall fixtures support a three-second shadow move with automatic rotation. The starter door and twelve-spot case are movable. Display now runs inside devices. Build supports tap selection of windows and doors. Phone Settings offers a confirmed room reset. Future cafés and arcades should include usable computers and internet access. Expand the phone and computer apps with solo challenges before opening world travel. Four corner views and movable wall décor are available. Starlight now includes a walkable 3D room, avatar editor and furniture placement. See the [Starlight game roadmap](STARLIGHT.md) for the two web experiences, room progression, item records, moderation, hosting and rollout order. Home, Collection and binder controls now use expandable sections. Versions below are planning targets. The changelog tracks
shipped releases. V2.7.9 through V2.7.16 delivered collection organization,
visual binders, set checklists, wishlists, price history, opt-in email alerts,
maintenance tools and continuous review scanning. V2.7.17 improves binder
loading, price rankings and alert completeness. Verify physical scanner and
foil accuracy, mobile layouts, email delivery and longer price histories
before expanding these features.

| Target | Status | Remaining outcome |
|---|---|---|
| Next | Validation | Mobile navigation, email delivery and longer price history checks |
| Follow-up | Real-card acceptance pending | Validate difficult cards and long sessions after the matching/recovery improvements |
| Follow-up | Device checks pending | Real 100+ card camera/video session, phone/tablet switching/rotation/sleep; live account OBS overlay routing. Controlled four-cue OBS recording passed. |
| V2.8 | Physical testing pending | Connect and validate the real feeder using the existing Hardware Lab |
| V3 | Planned | Magic/Pokémon solo tabletop practice and saved-deck support |
| V3.5 | Deferred | Account-owned wireless feeders and Bluetooth compatibility |
| Later V3+ | Exploratory | Assisted gameplay tracking, friend/tournament displays and expanded community |

## Completed in V2.7.8

Collector Workspace: grouped sidebar/top and mobile navigation, header search, six layout presets, account/site customization, dashboard arrangement, named looks, appearance import/export, restore controls and background-preserving theme switching. Existing features remain available; see [release notes](v2.7.8-release.md).

## Completed after V2.7.7 (included in V2.7.8)

Failed-scan logging is implemented across scanner modes, with reason tags, retry outcomes, account history, admin diagnostics and bounded retention. Suggested/accepted catalog card and finish details plus error codes are included; no photos or raw OCR text are stored. Ambiguous camera matches get a deeper retry, and active scans warn before page-link navigation. Server matching now checks either face of split, Room and double-faced names before limiting candidates.

Deeper sideways/full-art recognition, bounded focus waits, draggable scan photographs, automatic OBS audio and the streamer studio redesign are implemented. Physical missed-card and prolonged device acceptance remain outstanding. See [follow-up notes](post-v2.7.7-updates.md).

## Completed in V2.7.7

The planned V2.7.6 backgrounds, uploads, admin restore controls, interface cues and motion-speed work shipped in V2.7.7. Per-game refresh feedback/retry, isolated provider failures, scanner framing/zoom/OCR improvements and uncapped recap lists are implemented. They are removed from the backlog. Performance work uses bounded export images, lazy retries and paused effects rather than promising a particular CPU/RAM reduction on every device.

## Follow-up — real-card scanner acceptance

Basic sideways OCR retry and manual correction already exist. Version 2.6 updates
add either-half split-card matching, explicit selection for ambiguous printings,
90-second matching recovery with retained photos, and foil/promo/long-session guidance.
Automated checks pass; physical card/camera acceptance remains outstanding.

- Test difficult sideways/split-room, double-faced, foil and promo cards.
- Improve ambiguous printing selection and title/set/collector-number matching
  where real scans still fail; preserve manual correction.
- Refine phone/tablet feedback and long multi-card sessions based on observed issues.
- Validate improvements against ordinary scans to avoid regressions.

## Completed in V2.7.5

Streamer reveals, layouts, backgrounds, custom card backs, sound controls, prize
celebrations, revocable OBS links, pack recap and local video export are delivered.
Refreshed Account/Admin/Home/Dashboard layouts, 42 Base Modes, low-power dynamic
themes and shared Brand Studio controls are also included. These are no longer
backlog items. See the [release notes](v2.7.5-release.md) and
[streamer guide](STREAMER-PREVIEW.md). Controlled OBS browser-source audio was recorded successfully in V2.7.7; live account overlay and device acceptance remain.

## V2.8 — complete real feeder testing

The website controls, simulation, board profiles and firmware foundation are
already built in the private prototype, which is excluded from this public release.
The remaining work is physical acceptance and subsequent public-release review.

- Confirm the selected board, driver, motor and power arrangement match the firmware.
- Complete the physical feeder/camera mount and card path; calibrate feed,
  positioning and ejection without damaging cards.
- Connect the real device through the existing integration and verify scan/movement
  timing, pause, emergency stop, disconnects, reconnects and fault recovery.
- Update the setup guide with the tested configuration and remaining limitations.
- Keep simulation available. Physical acceptance remains pending; software tests
  alone do not prove that a real mechanism works.

## V3 — solo tabletop practice

- Begin with one camera and Magic/Pokémon alignment layouts for the play surface.
- Add clear camera start/stop controls and keep video private by default.
- Let the user select an existing saved deck and view deck lists, zones, counters
  and turn notes without silently modifying the deck.
- Start with assisted practice; automatic rules enforcement is outside this stage.

## V3.5 — wireless ownership and Bluetooth

- Build on the existing device integration for account-owned Wi-Fi feeder sessions.
- Enforce device ownership, one active controlling session, rename, disconnect and
  revoke controls; reconnects must not repeat motor commands.
- Add Bluetooth only after checking browser/device support on iPhone, Android and
  computers; use a companion or bridge where direct browser support is unsuitable.
- Distinguish Bluetooth pairing from permission to control a device in CardVault.

## Later V3+ — gameplay, displays and broader compatibility

These are future directions, not completed features or fully specified releases.

- Assisted card tracking through deliberate scans or an optional second camera.
- Friend/tournament displays, TV/YouTube presentation and companion-tablet views.
- Expanded community beyond the existing activity feed; multiplayer after solo play
  is usable and identity, privacy and moderation requirements are designed.
- Easier supported setup on Raspberry Pi, computers and custom scanner hardware,
  reusing Docker. Phones/tablets can be clients; do not assume they run Docker.
- Evaluate additional catalog coverage and infrastructure only when a supported
  data source or demonstrated installation need justifies the work.

## Delivery and release boundaries

Work is tested on a private installation before owner-approved public publication.
Physical device testing, multiplayer, external access and paid services require
separate setup and review. The experimental Hardware Lab and board firmware are
not included in this public release. Use existing code and supported free data
sources where practical. Missing prices stay visibly unavailable.
