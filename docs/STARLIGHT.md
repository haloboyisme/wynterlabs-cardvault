# Starlight • the CardVault game roadmap

## Phase 8 · 2.7.62

Use the [current roadmap](V3-ROADMAP.md) for delivery order, acceptance checks
and the Lantern Market walkthrough. Earlier release notes below describe the
version named in each section. Preserve the detailed feature specifications
when implementing the new phase order.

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

The first visit should take a minute. Pick an avatar, place a favorite card, fill a shelf and expand. Leave without losing progress. A player with one inexpensive card should eventually be able to build a great shop through creative challenges too.

## Player skills and shop displays · 2.7.48

Player and skill levels run from 1 to 99. Each next level costs 25 times the current level in XP. Both rooms share the player total. The phone and connected computer show Skills. Only Phone → Quests shows project guidance. A room keeps its own completed projects and expands one step at a time.

| Floor | Local goal | Shop level | Greenhouse level |
|---|---|---|---|
| 20 × 20 | One project | 3 | 6 |
| 40 × 40 | Both projects and a connection | 5 | 8 |

Projects, Cards, Design, Building and Gardening reward milestones. Games supports repeatable solo Cosmic Pairs rounds. A round ID and matching permutation are checked once under the account lock. This client-visible solo board is unsuitable for ranked rewards. Keep XP separate from money and competitive eligibility. Existing milestones count when loaded. Changes are logged in the recent room events.

Place multiple store fixtures within the 32-piece room budget. Shelves hold six owned card references and stands hold one. A sealed case has six decorative box models and a deck rack has four. Their labels are private décor. A new personal best for distinct cards on display across both rooms earns Cards XP. Repeating a card never duplicates inventory.

**Next progression work.** Add repeatable skill-specific challenges, server-controlled competitive game sessions, persistent XP history, advanced floor tiers and additional room types. Tie Trading to settled exchanges and Friendship to mutually accepted cooperative milestones after multiplayer safety testing. Neither is required to expand. Add verified sealed products and deck inventory before enabling trade or valuation.

## Phase 4 closeout and Phase 5 — Living World & Avatar Interactions

**2.7.47 · Phase 4 playtest.** Check mouse release, touch placement, wall snapping in each corner and the dotted avatar silhouette. Try the furniture trims in Build. The lounge moved to Travel in 2.7.51. In Customize room preview three Designer rooms. Automated input tests cover a scaled touch canvas and standard controller wall controls. Physical phones, tablets and controllers still need hands-on testing.

**Phase 5.1 · First release in 2.7.47.** Room clicks and object menus now route to usable tiles. Door travel and the phone quest lamp use walking too. Drawer reach and slide are the first paired animation. Display management shortcuts and computer lighting remain remote. Check every remaining shortcut, including greenhouse planting, before calling all interactions complete.

**Phase 5.2 · Shared motion, 2.7.49.** Timed poses, turns, idle gestures and cancellation. Low detail and reduced motion skip interaction clips.

**Phase 5.3 · Furniture, 2.7.49.** Sit and recline, open wardrobes and doors, switch lights, inspect cards and approach greenhouse planters before planting.

**Phase 5.4 · Devices, 2.7.49.** Inventory on both devices, computer typing and a Games-only arcade cabinet. In 2.7.49, Arcade lounge layout replaces the current furniture preview. Saving applies it to your room. Use a guest preview to try it safely.

**Phase 5.5 · Atmosphere, 2.7.49.** Local daylight shading and optional contact sounds. Open Phone → Settings to adjust volume or reduce motion. Sound starts muted.

**Phase 5 · 2.7.50.** Follow the arrow to the approach tile. A red cross marks a blocked approach. Use Cancel, Escape or gamepad B during approach and contact. Tap the selected card again to put it back. Gamepad B also backs out of drawers and displays. Computer and cabinet screen sides rotate with the furniture. Test coverage includes simulated touch and gamepad input, cancelled animations and obstruction hit testing.

**Hardware checks still open.** Repeat [interaction checks](#walk-to-use-an-object) on touch and controller hardware. Check timing and sound on low-power devices before widening the world.

## Phase 3 priority — furniture scale and visual redesign

**2.7.33 · Room to rest.** Open Build, preview Bedroom layout and save, then Exit Build. Compare Gallery House and Neon Arcade with the same layout. Use Focus room for a larger view. Tap a bed or choose Rest in bed. E uses adjacent furniture. Open the drawer to store pocket furniture. Legacy furniture keeps its compact size until moved or resized. Review the following criteria on real devices and with first-time players to check readability and ease of use.

**Playtest guide.** Start with one furnished bedroom before expanding the catalog or adding rooms. Use it to test how objects fit the player and how the game looks and feels on a phone and desktop.

### Furniture that fits the player

- Start with a **1 × 2 tile bed** and a **1 × 3 tile long bed**. Test both against the tallest avatar. Rest should walk the player to an open side, turn them, then lay them horizontally with their head on the pillow and feet on the mattress. Get up returns them to a clear tile. If no side is reachable, explain what to move.
- Audit every existing object and require the same sizing rules for future items and local add-ons. Record the tiles each object occupies, the sides players can approach, and the position and direction of each pose. A chair needs a seat and legroom, a sofa needs separate sitting positions, a desk needs workspace in front and a cabinet needs room to open. Keep small props compact.
- Rotate the model, occupied tiles and interaction points together. In Build, show the full outline, approach arrows and blocked tiles with symbols as well as color. Check placement, walking, rotation, undo, templates and saved layouts against the same rules on the client and server. Protect entrances, doors, stairs and paths.
- Preserve existing saves and item IDs. Let players reposition older pieces that need more space without losing or duplicating them. Log placement conflicts and failed interactions for repair.
- **Acceptance test.** Rotate both beds in all four directions, try them beside walls and doors, rest, get up and reload. Check that the player stays on the mattress, cannot walk through furniture and can still reach the exit. Repeat the relevant checks for every object.

### New art and interface direction

[Neon Arcade](#commercial-visual-direction) is the chosen visual direction for Starlight. Keep Gallery House available and let players [mix individual finishes](#make-each-room-your-own). Test both Walk and Build on desktop and phone with the same bedroom, avatar and card display.

- Redesign avatar proportions, faces, furniture silhouettes, wall and floor detail, lighting and shadows. Keep the locked 32° view and make the player, usable objects and collectible cards easy to spot.
- Give the room most of the screen. Replace stacked panels with one compact goal, a small action bar and contextual right-click or long-press menus. Keep advanced settings tucked away. Open a furniture tray only in Build, with Rotate, Undo and Exit always reachable.
- Carry the chosen type, icons, spacing and controls through Home, Collection Studio and Scanner. Preserve quick scanning and collection access outside the game.
- **Acceptance test.** A first-time player can find the bed, rest, move it, exit Build and return home without a guide. Check touch, mouse, keyboard and controller, reduced motion, readable text and low-detail performance.

## Phase 2 · 2.7.28–32

Quest guidance now uses one objective, a reward preview, optional help and in-room markers. Beyond the window adds zoom, navigation, paired wall planning, expansion previews, seasonal art and skippable reveals. The checklist below remains the playtest guide. Verify touch on physical devices, controller mapping, low-end frame rates and uncoached play before multiplayer.

## Phase 1 release · 2.7.27

The five solo targets below are combined into one private release. The two rooms have separate furniture, inventories, snapshots and ranks. They share the card shelf and wardrobe. The greenhouse can use either connection. Rank 3 unlocks the 40 × 40 floor. The current furniture cap is 32 per room. New ranks, more floor plans, professions and playtesting remain ahead.

## Polish the solo experience

**Phase 2 playtest criteria.** Refine the existing two rooms before adding more. A new player should be able to see what looks interesting, try it and understand what changed without opening a guide.

### Walk to use an object

**Acceptance criteria for Phase 5.** Every in-world Use action follows the same sequence, whether selected by tap, click, menu, controller or device shortcut. Build previews and browsing phone apps stay independent.

1. Highlight the target immediately. Give each action reachable standing tiles, a facing direction and a contact point that rotate with the object. Walk around furniture to the nearest reachable tile. If already there, turn in place.
2. Recheck that the item is still present, usable and in reach. Face it and play the matching avatar and object animations together. Trigger the effect or open the controls at contact. Never open a panel across the room.
3. Let another destination or Cancel stop the approach. If blocked, explain “I can’t reach that” and highlight the space to clear. A moved or packed item cancels the pending action. Closing returns control immediately and resets the pose.
4. Ignore repeated taps during the same interaction. Record completed changes once in the activity log. Interrupted approaches grant no progress or rewards.

| Object | At contact | On finish |
|---|---|---|
| Drawer | Reach for the handle, slide the drawer out and show its inventory | Slide it shut and lower the hand |
| Closet | Open the doors and preview mixed outfit pieces on the avatar | Save the outfit or cancel to restore the original, then shut the doors |
| Display case or wall frame | Turn toward the cards and lean in to inspect them | Switch spots without walking again. Selecting the same spot closes the view |
| Chair or bed | Approach the open side and sit or lie aligned with the furniture | Stand on a free adjacent tile |
| Computer or laptop | Face the screen, check connectivity and begin typing | Close the apps and return to idle |
| Lamp or door | Touch the switch or handle | Change the light or open the door before crossing the threshold |

### First pass — quests, expansion and presentation

- **Give one clear next action.** Show a short objective, progress and reward preview only in Phone → Quests. Keep hints, rules and advanced options behind Details. Closing the phone hides all quest guidance. Credit things they already own or have done. If a player is stuck, show the relevant object or another route inside the app.
- **Make progress visible in the room.** For the reading quest, let a bookmark peek out from the shelf. When the lamp comes on, reveal a moon symbol on the page. After the player solves the clue, show the chosen finish on the lamp or frame immediately. Give the gallery its own reveal when the centerpiece goes up.
- **Simplify expansion.** Distinguish a larger shelf, a larger floor and another room. Preview the existing floor with the new area outlined, show the exact dimensions and any cost, then offer Expand or Cancel. Preserve placements, door links and the player's position. Return to the player after the reveal.
- **Use short, skippable cutscenes.** At the first expansion, let the floor unfold, light the doorway and show a glimpse of the greenhouse. Use original cel-shaded animation, readable silhouettes and restrained effects. Keep the 32° camera angle. Offer Skip immediately, a still alternative for reduced motion and optional journal replays. Save the result once before playback. Skipping, replaying or reconnecting must never repeat a reward or trap the player.
- **Review the whole session.** Walk through onboarding, movement, building, inventory, projects, rewards, travel and resuming a save. On phone and desktop, check that a first-time player can identify the next step, distinguish all three upgrades and find the way home without coaching. Ask which activity they would choose again and why.

### Camera and connected rooms

The existing Close view follows the player or Build cursor on expanded floors. Extend it with adjustable zoom centered on the avatar, a one-tap Find me button and Whole floor. Support pinch, mouse wheel over the scene, keyboard and visible plus/minus controls. Remember the preference per device. Keep the player visible near walls and after expanding or traveling. In Build, follow the cursor and restore player focus on exit.

Replace automatic doorway positioning with a choice of **left, right or front wall**. Show valid positions on both room plans and preview the destination name. Keep each door anchored when furniture moves or a floor grows. Reserve a walkable landing on both sides, reject blocked connections and let players walk to the door to travel. Keep stairs, the floor plan and Return home available. Preserve existing links when upgrading a save.

### Drawer inventory and future food storage

The first release supports pocket furniture. Broader inventory categories, trade and food remain future work.

Treat a **drawer as inventory for any owned, storable non-food item**. Open it from the object menu to search, sort, deposit or retrieve items. Show contents before moving furniture. Keep contents attached to the drawer's stable ID when moved or pocketed. Prevent nested storage loops and require an empty drawer before trading or deleting it. Validate ownership and item category on the server and log both ends of each transfer. Test interrupted moves, retries and restore without lost or duplicated items.

Give food separate pantry or refrigerator storage when cooking arrives. Explore meals that restore health or stamina and support activities such as gardening, crafting and companion training. Preview the effect before use. Start with free recovery through rest, no depletion while away and no food requirement for basic movement, building or returning home. Playtest the balance before setting numerical costs.

## Single-player first

**Make Starlight enjoyable for someone who never meets another player.** The next milestone is a complete evening in a small home. Give the player a choice, let them make something that feels like theirs, and leave them with an idea for tomorrow. Multiplayer development waits for the [solo playtest](#when-to-start-multiplayer). All solo features below are planned unless already included in the 2.7.27 release.

### The first playable story — A light in the window

1. **Make it yours.** Start in the existing shop at dusk. Choose a favorite card or a free sample for the window. Experienced players can skip the guide and keep their current layout. Never clear a furnished room for a tutorial.
2. **Choose a project.** Turn one corner into a reading nook or a miniature gallery. Pin just one goal. Count furniture already in place. The nook needs a seat, books and a working light. The gallery needs a case, caption stand and spotlight.
3. **Use what you built.** Sit down, light the lamp and solve a short illustrated clue, or arrange a three-piece exhibit and pick the centerpiece. Show a visible change in the room. Let players retry, ask for a hint or switch projects without losing materials.
4. **Choose the payoff.** Earn Rank 2 once, pick a lamp finish or a display frame, and receive the first room permit. Preview the bigger floor before expanding. Unlock the other reward by completing the other project.
5. **Leave a reason to return.** Place a doorway and peek into a sunlit greenhouse. Choose the first seed or save the permit for later. On return, show the last room, unfinished project and one useful next action. No missed-day penalty.

### Build order

The first five version labels are planning targets. Each release should improve something the player can do that day. Keep the existing build, art, character, inventory and housing priorities. Test them together in the starter home before producing hundreds of rooms.

| Target | What the player gets | Ready when |
|---|---|---|
| 2.7.23 · Comfortable controls | [Build shortcuts](#build-mode-shortcuts-phase-1), owner-only entry, visible exit, undo, a guided first project and a free-build option | A new player can furnish a corner, exit and return without help or lost work on touch and keyboard |
| 2.7.24 · A home with personality | Compare Gallery House and Neon Arcade, switch working lights, choose a mood and take a clean screenshot in photo mode | Both looks are readable on a phone. Hide prices, private names and UI in photos by default |
| 2.7.25 · A character with purpose | Walk to a seat, read, rest, gesture, save outfits and react to discoveries. Add the first clue puzzle and gallery challenge | Actions have visible results, can be interrupted and have reduced-motion equivalents |
| 2.7.26 · Things worth keeping | Stable ownership, searchable pockets, favorites, a discovery journal, permanent cosmetic choices and safe layout snapshots | Introduce durable grants only after replay, restore and duplicate-claim tests. Keep free starter decor available |
| 2.7.27 · A growing home | Complete the story, earn a permit, connect two rooms and play ranks 1–3. Add a floor plan, stairs and Return home | Both routes work from an empty account. Restoring a layout cannot duplicate furniture or erase progress |
| Solo expansion · Mastery | Add the remaining [room projects](#room-and-object-catalog), ranks 4–7, professions, companion training, solo tabletop practice, collectibles and personal bests | Every purpose has a solo capstone. Prove the [housing limits](#delivery-and-acceptance-checks) before enabling them |

### Reasons to come back

| Mood | Short session | Longer goal |
|---|---|---|
| Collect | Pick a theme such as moonlight, a favorite artist or a color. Curate a shelf from starter pieces or owned cards | Fill an illustrated exhibit album. Save captions and a private photo even after rearranging the room |
| Create | Try a design brief with a fixed set of loaner furniture. Compare before and after, then keep or revert the layout | Unlock blueprints, matching finishes and room titles. Loaners stay in the challenge |
| Explore | Follow a clue from a book to a constellation in the window | Discover the history of the house through connected rooms, hidden compartments and a final observatory puzzle |
| Master | Play a short card puzzle against a practice opponent, grow a hybrid flower or repair a cabinet | Learn a profession, unlock alternate solutions and improve a personal best. Offer untimed play |
| Care | Teach a companion a trick or let it lead you to an overlooked object | Build a companion den, complete a solo obstacle course and earn expressive animations. Pets never suffer while the player is away |

Keep a small project board with **Continue**, **Try something new** and **Just decorate**. Let players dismiss it. Rotate optional commissions from fictional townspeople and archive missed seasonal projects. Award earned coins for varied work, show prices before spending, and offer useful sinks such as finishes, outfits and blueprints. Avoid chores that only require repeated clicks. No purchase, physical collection, friend, trade, public post or live event is required for any solo rank. Sample cards never enter real collections, price totals or trade inventory.

### Longer-term commitments

- **World and characters.** Keep day and night cycles, seasonal weather, animated props, low/medium/high graphics presets, facial features, hair, accessories, equipment slots, running and sleeping animations. Let players explore parks, shops and arcades with computer-controlled characters before opening shared neighborhoods, trading plazas and arenas.
- **After solo playtesting.** Retain online status, private and local chat, parties, guilds, marketplaces, pricing history, community events, nonlethal faction campaigns, ranked matchmaking, leaderboards, cosmetics and optional memberships. Carry forward the full administration plan including owner, super administrator, administrator, game master, moderator, developer, support, player and guest permissions. Include two-factor authentication, account recovery, bot detection, emergency maintenance and player-level rollback.
- **Collector and companion tools.** Keep automatic cropping, batch scanning, feeder support, historical portfolio analytics, graded certificates, sealed inventory, saved searches, smart folders, advanced duplicates, public profiles, wireless ownership and the mobile companion. Preserve existing desktop, touch, lightweight and console browser targets.

### Arcade Lounge

**Phase 6 · 2.7.51.** Phone → Travel in Walk mode opens two solo locations. The lounge has six arcade cabinets, computers, a Star Draft table and a sofa. The café adds Five Stars against Mina. Pip sells cosmetic glows. The retired lounge template no longer replaces furniture. Existing layouts remain editable. Visiting uses a separate scene. Return home and page reload both restore the original room. Unbanked moves reset when a board closes.

**Phase 7 · First release.** Earn 25 Games XP and a ticket per first clear of each of the four city challenges per UTC day. Card tables add 25 Cards XP. The fourth daily clear adds two tickets and the sixth weekly stamp adds five. Monday begins a new week. Personal bests, ownership and the latest 100 ticket receipts persist for signed-in players. Guests practice in memory. Cosmic Pairs keeps its separate XP rounds. Next work includes broader skill milestones, collectible rewards and an independent transaction ledger before any exchange of valuables.

**Phase 8 · First release.** Try both venues, talk to Pip and Mina, play solo, use a computer or rest. Add more locations, rotating customers and longer character stories after playtesting. Shared spaces still depend on the multiplayer checks below.

**2.7.52 · Skill rewards and neighbors.** Each day Pip requests a rotating challenge, Mina checks either card game and one neighbor checks a saved design, a reading corner, a planted room with lights on or a finished project. Each request pays one ticket and 50 XP once per UTC date. The API checks saved facts before awarding progress. Phone → Achievements and computer Achievements show city badges and Orbit’s three shells, earned at one, three and six deliveries. Skills shows the last 50 signed-in gains from this release onward. Orbit travels with you and can rest without penalty.

**Still planned for solo play.** Longer character stories, roaming visitors, more companion abilities and specialty projects and independent accounting for future valuable items. Keep paid ranks, player visits, shared trades and competitions off until the playtest and safety criteria are met.

**Town and play · Social lounge (planned).** After the [multiplayer checks](#when-to-start-multiplayer) and moderation safeguards, let players opt into a shared lounge, meet friends, chat, relax, invite others to a cabinet or play together. Keep solo visits available. Show open seats and busy stations.

**Casual card tables (planned).** Add joinable tables for Magic: The Gathering and Pokémon TCG, then more games through per-game rules and deck formats. Show the game and format before joining. Support inviting an opponent, ready checks, leaving and reconnecting. Keep hands private and log seat changes, match events and disconnects for recovery. Reserve ranked play for Official leagues.

### When to start multiplayer

Proposed playtest targets, not measured results. Recruit at least five first-time players across touch and desktop, including collectors and people with no cards. Observe without coaching. Record where they get stuck, what they choose and what they want to do next.

- At least four of five finish a project and explain how to earn the next room without help. Check the first ten minutes separately from longer play.
- At least three of five voluntarily begin another activity and return for a second session within a week without reminders or login prizes. Ask what drew them back. If they only continued to clear prompts, revise the activity.
- Demonstrate three distinct solo paths, two connected rooms, an end-to-end specialty project and persistent progress across devices. Run an empty-account playthrough and an upgrade from an existing furnished shop.
- Verify interruption, reconnect, backup restore, accessible controls and low-effects performance. Resolve progress loss, duplicate rewards and blocked exits before moving on.
- Review findings with the owner. If players are bored, improve the weakest activity and retest. Only then begin invited visits, subject to the separate safety checks below. Keep solo play complete after social features arrive.

## Two doors, one account

**Collector** keeps /scan, /collection, the binder studio and existing decks. Fast search, clear text, one primary action per page and advanced tools on demand. A player can collect without playing. **Play** starts at /play. The owner’s collection supplies display references. The room cannot sell, consume, copy or transfer the originals. /play/demo uses disposable sample cards. Switching modes should never interrupt an active scan. Later, add a phone companion for scanning, trades and displays.

## What comes next

The build order above sets priorities. The following design commitments span the full project. Items 1–4 support solo play first. Keep social features in items 5–7 for later, while bringing their solo rewards, practice games and companion care forward.

The social game is for adults (18+). Aim for a lively late-1990s cartoon MMO. Keep the camera locked, the player in control and the collection tools quick to use. The following work is planned unless marked shipped.

1. **Art and interaction first.** 2.7.22 introduces the Play sidebar link, marquee and skyline, bold title treatment, furniture menus, seated and resting poses, and private decor pockets. Next give the avatar expressive faces, walk-to-seat transitions and outfit silhouettes. Draw distinctive locations, chunky inked props and themed room sets. Keep readable menus, touch alternatives and a low-effects option. Check phone, desktop and Raspberry Pi frame times before expanding the map.
2. **Ownership before visitors.** Current free decor is counted by type inside one account. Saved layouts draw from the pocket first. Before introducing valuables, assign each piece a stable instance ID, catalog version, world, owner account ID, location and revision. Show the current username from that account. Enforce movable, usable, pocketable and tradable flags independently on the server for every input path. A visitor may sit with permission but cannot move or pocket the host’s chair. Fixed doors, stairs and walls have no movement menu. Reject stale edits and locked items.
3. **Expand the home.** Unlock a larger floor and then a second room. Link rooms by paired doorways and floors by up/down stairs. Save each room independently and load one at a time. Reserve clear arrival tiles, check access at both ends and provide Return home. Test blocked landings, deleted exits, disconnects, room caps and restore. Never strand a player or lose stored items.
4. **Give every target useful actions.** Right-click, hold or use the keyboard. Move item offers reposition, rotate and pocket for eligible owners. Actions offers Examine with origin, owner, function and restrictions. Extend Sit, Rest and Stand up with lights, reading, pet care and games at tables. For another player show only permitted profile, wave, chat, visit, trade, challenge, mute, block and report actions. Respect room rules, consent and occupied seats.
5. **Social play and goals.** Start with invited visits and work toward a town map, clubs, customizable shops and optional adult free-text conversation. Allow casual language. No sexual content or killing. Prevent harassment, scams, threats and spam. Add age checks, player controls, reports, appeals and staffed moderation before public chat. Reward collection milestones, hosting, creative exhibits and cooperative mini-games with levels, titles and earned in-game coins for rooms, decor and clothing. Record grants and spending in a ledger, cap repeat rewards and test for duplicate claims. No cash-out or paid strength.
6. **Trade safely.** Lock both offers at confirmation. In one transaction recheck both owners, versions, world and eligibility, move items to recipients’ pockets, change owner IDs and write paired receipts. Refresh displayed names and revoke former owner actions immediately. Cancel, timeout or failure must release locks without transferring anything. Test concurrent trade versus move, retry and recovery. Physical exchanges remain separate. Local add-ons stay on the local host.
7. **Later seasons.** Let players raise avatar-like companions and join optional team campaigns through card matches, pet races and cooperative puzzles. Score objectives and award banners. Players and companions return unharmed. Keep casual play available outside events.

Record durable changes with actor, target, world, revision, time, before/after, outcome and request ID. Keep security and moderation records access-controlled with retention limits. Test reconciliation, isolated restore and audited reversals before shared inventories. The current 50-entry room history is only a preview.

## Build mode shortcuts (Phase 1)

- **Enter from your area.** Right-click or long-press inside your own room or plot to see **Enter Build Mode** at the top level. Keep **Build here** on free tiles to start at that spot. Hide build options outside your area, including public spaces and other players’ rooms. Check both the player’s location and the target.
- **Leave in one step.** Keep a large **Exit Build** button visible over the game on desktop and touch screens. Press **B** to toggle Build and Walk. Ignore shortcuts while typing, using a form or holding a modifier. **Esc** closes the current menu first, then exits Build when no menu is open.
- **Protect edits.** If changes are pending, offer **Save and exit**, **Discard and exit** or **Keep building** before exiting or crossing a doorway. A failed save keeps the draft open. Close stale menus on area changes. Recheck ownership on the server for every edit.
- **Acceptance checks.** Test both sides of a plot boundary, visits, touch controls, keyboard-only play, chat typing, unsaved edits and lost permissions. Neither the toolbar nor a shortcut can bypass area restrictions.

### In-game devices · 2.7.39

Walk is the starting mode. Open the phone from the dock or the avatar menu. Since 2.7.40, desktop apps require a saved computer or laptop in a connected location. Place one under Electronics in Build, save, then right-click or long-press it in Walk. The starting shop is home. The greenhouse is offline. Future cafés and arcades will have internet regardless of the visual theme. In 2.7.39 the shared apps included Quests, Games, Journal, Travel and Display. The computer also offers Lighting and Activity. The single-player Cosmic Pairs round is temporary and gives no currency. Travel uses existing room connections. A world map, additional games and social destinations remain future work.

#### Planned app access

2.7.47 moves the quest guide into Phone and adds five milestones to both devices from existing save data. Unlock dates and a dedicated achievement history remain planned.

- **Phone only — Quests.** Keep objectives, hints, tracking, rewards and claims inside the phone. Remove quest entries from computers, room overlays, menus and the Journal. Keep environmental clues and progress tracking active with the phone closed. Preserve existing saves.
- **Phone and computer — Achievements.** Both apps read the same account progress, locked and earned badges, and unlock dates. Refresh on open. Earning a badge once must never grant it twice. Keep the existing physical computer and internet requirements.

### Four walls · 2.7.37

In Walk or Build, rotate with the arrows below the scene or the bracket keys. Two walls rise at each corner. Use Reset view or Cards for the front-facing interactive shelf. The camera stays fixed until changed during play.

Under Customize room → Windows & wall décor, choose Move existing, select a source, then select an empty spot on any wall. The central shelf and door take priority. Frames follow display slots as cards change. Use Save design to commit or Cancel preview to discard. Keep free-height arrangements and more hanging artwork on the wishlist.

### Build mode — hold to move

**Phase 4 · 2.7.35.** Make it obvious which piece is selected, where it will land and how to rotate it.

1. **Highlight immediately.** In Build, outline the entire movable item and its floor tiles on hover, touch or controller focus. Show its name and “Hold 3 seconds to move”. Only allow owned, movable items. Keep the existing Move menu and select-and-place controls for players who prefer a quicker alternative.
2. **Count down above the item.** Hold the primary mouse button, touch the item or hold the controller’s select action. Show a high-contrast circular progress ring with 3 → 2 → 1 directly above the piece. Keep it visible near screen edges. Tolerate slight finger movement. Releasing early, leaving the item or losing focus cancels the countdown without moving anything. In Build, prevent the touch menu or drag from interrupting the hold. Keep right-click available.
3. **Enter shadow mode at three seconds.** Show a translucent, full-size copy that follows the mouse, finger or controller cursor. Keep a faint outline at the original location. Allow release after pickup without dropping the item. Snap the preview to the grid and scroll the view near the edges so players can reach the whole room.
4. **Rotate while moving.** Use **R**, an on-screen **Rotate** button and the controller’s **right bumper**. Turn 90° per press around the grabbed tile. Update the footprint and approach arrows immediately. Keep the item in shadow mode.
5. **Place or cancel.** Mark valid positions with a check and blocked positions with an X and a short reason. Keep the preview active after an invalid attempt. Click, tap Place or press controller A to place in the Build draft. Esc, Cancel or controller B restores the original position and rotation before any Build exit shortcut runs. Support Undo and the existing Save layout flow.

**Acceptance check.** Test a lamp, a three-tile bed and a loaded drawer. Release just before three seconds, complete a full hold, rotate beside a doorway, try a blocked drop, cancel, then place and reload. Verify timing, visibility, ownership, clear paths, item IDs and drawer contents across mouse, touch and controller.

## House design and room ranks

**Planned.** Each player can grow a home to **250 rooms total**, across all floors. Each room has its own rank, goals and expandable footprint up to **500 × 500 tiles**. The shop counts as room one. Sizes below are playable floor tiles. The rank names, intermediate sizes and pacing are proposals for playtesting.

### Commercial visual direction

Use Neon Arcade as the starting preset for new rooms. Preserve existing room styles and player choices. Keep the locked 32° camera, visible doors, readable cards and current cartoon option.

- **Gallery House** uses warm oak, plum upholstery, brushed metal, soft pools of light and museum-style card labels. Large windows change with the time of day. Keep this as an optional preset.
- **Neon Arcade** uses midnight blue, luminous edge trim, cel-shaded props, animated marquees and bold illustrated signs. Offer a still version for reduced motion.
- Give each collection coordinated walls, floors, trim, windows, doors, stairs and furniture in several finishes. Let players preview a complete set, mix individual pieces and undo changes without spending currency.
- Keep play centered on the room. Show the room name and rank in one compact strip. Keep quest goals inside the phone. In Build, show a searchable furniture tray, placement preview, rotation, cost and a persistent exit button. Test a furnished scene on a phone and a desktop for legibility, occlusion and responsiveness.

### Make each room your own

**2.7.34 · Make it yours.** Choose Customize room, preview finishes, then Save design or Cancel preview. Undo and redo apply to the current preview. Use room style clears a single override. New shops and greenhouses start in Neon Arcade. Each room stores its own overrides across theme changes, expansion and travel. The guest preview resets on reload.

**Adding designs.** Add a stable lowercase ID to the appropriate group in `web/src/game/finishes.json`. Each row starts with a display name. Floors take three tile colors and a seam color, with optional `check`. Walls take paint, panel and trim colors. Windows take sky, frame and sun colors plus skyline, panorama, cross or none. Colors use six hex digits. Run `python3 scripts/room_finishes.py` and commit the generated API allowlist alongside the catalog. Verify with `python3 scripts/room_finishes.py --check`. Keep IDs stable across renames. Missing IDs fall back to the preset and stay saved until explicitly replaced or reset.

**Phase 4 · 2.7.35.** Save up to 12 finish presets. Reuse a name to replace it. Larger designs are cropped to fit smaller rooms. Furniture stays in place. The ceiling is a cutaway, doors require room links and the display board can obscure center windows on the front wall. Keep physical touch and controller playtests on the checklist.

Let players start with a preset or build a room one choice at a time. A player could keep Neon Arcade lighting, lay a Gallery House oak floor, add arched windows and paint one wall plum. Changing the windows should leave everything else alone.

- **Floors** — Choose material, color and pattern. Apply to a whole room or paint individual tiles and sections.
- **Walls and ceilings** — Change each wall independently, including accent panels, wallpaper, trim, baseboards and ceiling finishes.
- **Windows and views** — Pick placement, size, shape, frames, glass, curtains, blinds and outdoor scenery. Offer solid walls too.
- **Doors and stairs** — Mix styles, hardware and railings while keeping destinations, clearances and paths intact.
- **Lighting and decor** — Customize light color, brightness, neon effects, signs, rugs, furniture upholstery, shelving and card display frames independently.

In Build, select a surface and preview swatches directly in the room. Offer advanced adjustments on demand. Show the affected area before applying a change. Include undo, redo, cancel and reset for just the selected part. Let players save a personal preset and reuse selected parts in other rooms.

Store choices per room using stable catalog IDs. Support additional style collections without locking parts to a theme. Keep the previous design recoverable and log edits. If a local add-on is missing, show a safe fallback and retain the original choice.

**Acceptance test.** Mix pieces from two presets, change one window, undo it, save, reload and expand the room. Verify the other finishes, furniture, cards, door links and neighboring rooms stay intact. Check desktop and touch controls.

### How a room grows

Choose a room purpose and layout, then complete goals in that room. Show progress, the next floor plan and rewards before players commit. Complete the goals in the next row to earn that rank. Players choose when and where to extend the floor, keeping existing placements and door links intact.

| Rank | Maximum footprint | Example goals to earn this rank | Unlock |
|---|---|---|---|
| 1 · Starter | 11 × 8 | Choose a purpose and name the room | Basic furniture and a starter task |
| 2 · Furnished | 20 × 20 | Place three different useful objects and use one | One additional room permit, door kit and wall finishes |
| 3 · Established | 40 × 40 | Complete two distinct room activities and connect a doorway | Stairs, new floor layouts and lighting controls |
| 4 · Specialty | 80 × 80 | Complete a purpose-specific project, such as a labeled exhibit | Specialty workstations and coordinated decor |
| 5 · Showcase | 150 × 150 | Finish three different advanced projects and save a themed layout | Custom signs, lighting presets and a room badge |
| 6 · Landmark | 300 × 300 | Build three functional zones and complete a challenge in each | Large architectural pieces and travel markers |
| 7 · Masterwork | 500 × 500 | Finish a multi-step capstone and pass a walkability check | Maximum floor area, signature centerpiece and permanent title |

Each room earns one permit the first time it reaches Rank 2, up to the account cap. Spend a permit at a free doorway or staircase to create a connected room. Never require a fully ranked room before starting another. Offer a searchable floor directory, favorites, a map, fast travel and Return home. Separate **house level** (overall milestones) from **room rank** (local upgrades). Keep shelf capacity separate from both.

**Example first session.** Build a reading nook with a chair, bookshelf and lamp. Sit down and turn on the lamp. Claim Rank 2, preview the larger floor and use the first permit to connect a greenhouse. The greenhouse starts at Rank 1 with planting goals. The reading nook keeps its rank.

### Room and object catalog

Start with the existing chair, stool, bed, desk, plant, lamp, books, case and speaker. Keep Sit, Rest and Examine. The following designs, interactions and goal examples are planned.

| Room design | Objects and actions | Example project |
|---|---|---|
| Collector gallery | Arrange a rotating case, caption a binder stand, aim spotlights | Curate a three-piece exhibit using owned or starter items |
| Living room | Sit on a sectional, change TV channels, dim lamps | Save a movie-night lighting scene |
| Kitchen and dining room | Gather ingredients, cook at a stove, set a table | Complete a three-course menu |
| Bedroom and dressing room | Open a closet to change outfits, rest in bed, preview looks at a mirror, save wardrobe presets | Design a matching outfit and room theme |
| Bathroom and spa | Run a fountain, fold towels, blend scents | Create a relaxation routine |
| Library and study | Sort shelves, read clues, solve a desk puzzle | Complete a mystery collection |
| Greenhouse and courtyard | Sow seeds, water planters, graft flowers | Grow three varieties without a daily attendance requirement |
| Workshop and garage | Use a workbench, repaint furniture, repair a cabinet | Restore a coordinated furniture set |
| Arcade and game room | Play cabinets, practice at a card table, post personal scores | Complete three different solo challenges |
| Music and art studio | Mix speaker settings, paint a mural, frame artwork | Create and exhibit an original piece |
| Companion den | Groom a pet, train tricks, arrange an obstacle course | Complete a companion skill circuit |
| Rooftop observatory | Aim a telescope, chart stars, place constellation lights | Finish a seasonal sky chart with a catch-up path |
| Ballroom and lounge | Arrange seating, cue lights, host a gathering or rehearse solo | Complete an event plan |
| Attic and basement | Open storage trunks, label bins, link stairs | Organize a collection and mark a return route |

Each catalog entry defines footprint, usable sides, interaction range, poses, ownership and visitor permissions, compatible rooms, goal events and accessible alternatives. Show supported actions in the context menu and explain locked actions in Examine. Give each purpose a free solo path. Repeated placement, buying duplicates or waiting online cannot substitute for completing goals.

### Delivery and acceptance checks

1. Prototype a furnished reading nook, gallery and greenhouse with two art treatments, ranks 1–3, a connected second room and one complete upgrade loop. Preserve existing shop contents and shelf progress.
2. Store room ID, owner, purpose, rank, bounds, linked exits, goal version and progress. Validate actions on the server. Record each promotion, permit, reward and currency change once with before/after values. Keep completed ranks through redecorating. Changing purpose cannot reset claimed rewards. Test retries, simultaneous claims, restore and room deletion without item loss or permit farming.
3. Load only the current room and visible sections, store occupied cells and changed floor sections, and route long walks through connected zones. Stream distant decorations at lower detail. A full home can span 62.5 million tiles. Never allocate that grid at sign-in.
4. Benchmark dense and sparse rooms on phones, tablets, desktops and Raspberry Pi browsers. Test a 250-room save, a 500 × 500 floor, stairs between floors, blocked landings and backup recovery. Reject room 251 and either dimension above 500, including simultaneous requests. Publish measured performance before enabling the largest ranks.

## Delivery order

Use the [single-player plan](#single-player-first) to schedule work through Progression. Keep security, backups and accessibility active throughout. Safety before visitors through Optional funding form the later roadmap.

The private preview is implemented through 2.7.33. Each later step needs a review before release. Existing scanner, hardware and tabletop work continues alongside the game.

| Stage | Player experience | Exit check |
|---|---|---|
| 2.7.19 private preview | Starlight fox, three palettes, 2 → 4 → 6 spots, recent edits | Guest sees samples only. Cross-account IDs, duplicates, stale edits and excess expansion fail. |
| 2.7.20 • 3D | Front-facing 32° room, walking, nine character options and a furniture grid. | Validate item IDs, bounds, overlap, spawn, account revision and local catalog isolation. |
| 2.7.21–22 | Context menus, Play navigation, private pockets and furniture poses. | Check right-click, long press, undo and saved counts. |
| Next • solo interactions | [Walk to use an object](#walk-to-use-an-object) and apply [device rules](#planned-app-access). | Test rotated and blocked furniture, cancellation, rapid taps, reduced motion and reloads with touch, mouse, keyboard and controller. Verify phone-only quests and matching achievements across devices. |
| Next • whole site | Shared silhouettes, illustrated icons, ink outlines, two-tone shadows and purple, gray and mint accents. Collector stays quiet. Play gets illustrated locations. | Review Home, login, dashboard, search, details, scanner, import, collection, decks, settings, staff pages and errors. Keep existing themes, prices-hidden choices, keyboard focus and reduced motion. |
| Room builder | Grow up to 250 ranked rooms of up to 500 × 500 tiles each, edit a shop sign and outfit, preview and undo. Display a set binder, packs, graded cards and custom collectibles. | Validate dimensions, placement limits and item references. Save across devices. Missing assets get placeholders. |
| Progression | Earn decor for a themed shelf, a completed checklist or a creative challenge. Add a seasonal display challenge with several free paths. | Cap size and reward frequency. No rewards for repeat scanning, account farming or raw card value. No penalties for missing days. |
| Solo travel | [Arcade Lounge](#arcade-lounge) from Phone → Travel. | Visit, play and return without moving home furniture. |
| Safety before visitors | Private by default. Invite a friend to a curated copy of the room. Preset greetings first. | Block, mute, report, appeal, rate limits, privacy review, age safeguards, trained moderation and a tested emergency shutdown. No open messaging at launch. |
| Town and play | Shared [Arcade Lounge](#arcade-lounge) with multiplayer cabinets and card tables, small instanced plaza, opt-in presence, shop visits, solo practice, quick cooperative games and casual tables. | Server checks movement, seat assignment, game actions and timeouts. Rejoin after disconnection. Hide blocked users and enforce capacity. |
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
| rooms, placements, quests, completions, grants | Owner, bounds, slot, item reference, unlock rule, progress and one grant per player, room and milestone for room rewards, with account-wide limits for house rewards. |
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

## Room controls in 2.7.41

Display lets you select a shelf spot, find a card, remove it or expand a full shelf without leaving the device. In Build, tap a window or connected doorway, or choose it by name. Choose a destination wall and open position, then save.

Phone → Settings → Reset room asks before returning the current room’s furniture to Pocket. Drawer contents follow the drawer. Restore packed décor reapplies the last packed windows and finishes together. Unsaved edits are discarded. Room connections, shared displays, progress and other rooms remain intact.

## Movable gallery in 2.7.42

Hold a door, window or wall display for three seconds. Move the shadow toward a wall to face inward automatically. Tap a valid spot to pin it and choose Save position. Red marks a blocked location. The wall and position controls remain available.

Move the starter door before connecting the greenhouse. The five-space card case moves with its contents. Fill all spots to add two at a time, up to twelve across two rows. The phone and Cards view manage the same collection references.

## Sidebar placement in 2.7.43

In Build, drag a furniture picture or Pocket item onto the floor, or select it and tap a tile. The thumbnail lifts into a 3D preview. Use R or Rotate to turn it. Red marks blocked space. Release to place, then Save layout. Undo restores the previous layout and Pocket counts.
