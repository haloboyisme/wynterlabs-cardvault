import { brandDesign } from "../lib/brand-design";
import "../styles/overview-refresh.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useAuth } from "../app/auth";
import { useBranding } from "../app/branding";
import { CardImage } from "../components/CardImage";
import { getCommunityActivity, type CommunityActivity } from "../lib/community";

const shortcuts = [
  ["My collection", "/collection", "Quantities and value", "M4 5h16v15H4zM8 5V3h8v2M9 10h6"],
  ["Browse cards", "/cards", "Find a printing", "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0m-2 5 6 6"],
  ["Binders", "/collection/studio", "Sets and wishlist", "M5 3h15v18H5zM9 3v18M3 8h4M3 16h4"],
  ["Decks", "/decks", "Build and edit", "M8 3h12v15H8zM4 7v14h12"],
];

const updates = [
  ["V2.7.62", "Lantern Market", "Meet Pax, Ivy and Nova, light seasonal lanterns and see your friendship stories in Journal. Open Phone → Travel to visit."],
  ["V2.7.61", "Windows and arcade décor", "Keep the frame when moving windows. Add a jukebox, aquarium, gumball machine, crystal pedestal or new wall art."],
  ["V2.7.60", "Clearer floor plans", "Zoom out to see your floor colors and grid across large rooms."],
  ["V2.7.59", "Room to grow", "Expand to 500 × 500, meet visitors in the shop and try four new designer rooms."],
  ["V2.7.58", "Signals over Starlight", "Travel to the Observatory, ask trained Orbit for a hint and welcome returning print collectors to your shop."],
  ["V2.7.57", "Your avatar on screen", "Replay unlocked Neon Arcade scenes in Journal with your current outfit. Each scene has 24 frames."],
  ["V2.7.56", "Room expansion", "When your floor is ready, choose Expand room in Walk mode to preview and confirm your free upgrade."],
  ["V2.7.55", "Next steps", "Quests shows open tasks, instructions and rewards. Find completed stories and today’s results in Journal."],
  ["V2.7.54", "Story journal", "Check your progress in Journal. Drag finishes from Build → Floors & walls and watch Orbit follow along."],
  ["V2.7.53", "Shop visitors", "In Walk mode, open Phone → Quests to recommend prints, train Orbit and earn advanced room ranks."],
  ["V2.7.52", "Meet Orbit", "Complete a request in Phone → Quests. Choose your companion’s shell in Achievements and review your progress in Skills."],
  ["V2.7.51", "A night in Starlight City", "Choose Phone → Travel to visit the Neon Arcade Lounge or Moonrise Card Café. Beat four solo challenges and spend tickets with Pip."],
  ["V2.7.50", "Find your way around", "Follow the arrow to furniture. A red cross marks a blocked approach. Cancel a walk or interaction before it finishes."],
  ["V2.7.49", "Make yourself at home", "Inspect a displayed card, play at an arcade cabinet or check Inventory. Adjust motion and sound in Phone settings."],
  ["V2.7.48", "Build your card store", "Add shelves, stands and sealed product displays. Open Skills to see your player level and Quests for room upgrades."],
  ["V2.7.47", "Walk to interact", "Walk up to use furniture, open Quests on your phone and check Achievements on either device. Try the new Arcade lounge in Build."],
  ["V2.7.46", "Card displays", "Tap a display to open it. Tap the selected spot again or use Close display to return to Walk."],
  ["V2.7.45", "Cleaner floors", "Floor tiles follow the placement grid in Walk and Build, even when you zoom or rotate."],
  ["V2.7.44", "Furniture tray", "Each picture, name and size now share a distinct click and drag target."],
  ["V2.7.43", "Drag to decorate", "Drag furniture from the tray or Pocket to preview it on your floor. You can also tap an item, then a tile."],
  ["V2.7.42", "Move your gallery", "Hold the door, window or card display for three seconds to snap it to a wall. Expand your case to 12 spots."],
  ["V2.7.41", "Room reset and displays", "Manage cards inside Display. Tap windows and doors in Build. Phone Settings can pack your room after confirmation."],
  ["V2.7.40", "Home internet", "Place a computer or laptop in Build. In Walk, right-click or hold it to open desktop apps."],
  ["V2.7.39", "Pocket arcade", "Start in Walk and open your phone or computer for quests, Cosmic Pairs and more."],
  ["V2.7.38", "Quick pickup", "Hold furniture, windows or linked doors for three seconds in Build. Preview and save wall moves."],
  ["V2.7.37", "Four walls", "Rotate to a corner, move windows and hang pictures, lights or framed cards on any wall."],
  ["V2.7.36", "Orbit Pop", "Chunky toy shapes, bold cartoon inks and a new retro space skyline in Starlight."],
  ["V2.7.35", "Build your way", "Hold furniture to move it, paint tiles and save a personal room preset."],
  ["V2.7.34", "Make it yours", "Preview and save different floors, walls and windows in each room."],
  ["V2.7.33", "Room to rest", "Try a bedroom layout, place full-size furniture and compare two room styles."],
  ["V2.7.32", "Beyond the window", "Zoom in, preview your expansion, choose both doorways and replay discoveries."],
  ["V2.7.28", "Follow the gold star", "See your next quest step, preview rewards and jump straight to missing furniture."],
  ["V2.7.27", "A light in the window", "Build a reading nook or gallery, unlock a greenhouse and grow your home. Press B to decorate."],
  ["V2.7.22", "Starlight after dark", "Open Play and right-click furniture to sit, rest or pocket it. Save your layout to keep changes."],
  ["V2.7.21", "Right-click or hold to interact in your shop", "Create a character, mix outfits and rearrange your room. Walk with arrow keys or tap the floor."],
  ["V2.7.19", "Starlight Card Shop", "Display your cards, choose a fox shopkeeper and unlock two more shelves. Your room is private. Guests can try sample cards."],
  ["V2.7.18", "Simpler navigation", "Scan from Home or open your binders directly. Expand Advanced tools for imports, price alerts and duplicate management."],
  ["V2.7.17", "Faster binder browsing", "Binders load nine cards at a time. Price alerts include every matching card."],
  ["V2.7.16", "Your binder shelf", "Open Collection to flip through binders, check missing printings, save a wishlist and review price history. Scan can return to the camera after each confirmed save."],
  ["V2.7.12", "Organize your collection", "Open Collection to group cards in binders, find duplicates and track costs and price alerts. Owners can check backups in Admin."],
  ["Available", "Failed-scan history", "Scan modes now keep first failures with reason tags and retry outcomes. Open Scan history on the Scan page. Photos and recognized text are not stored in the log."],
  ["V2.7.8", "Your workspace, reimagined", "Search from the header, browse with a sidebar or top navigation, choose six new workspace looks, reorder dashboard panels and save or export your personal design. Existing tools and themes remain available."],
  ["V2.7.7", "Your background, better refreshes", "Layer PNG, JPEG or GIF uploads over three original backgrounds. Choose interface cues and motion speed, restore shared branding, retry failed catalogs and export larger recaps using less memory per card."],
  ["V2.7.5", "Streamer preview and pack video", "Choose instant, fade or flip reveals, account sound/mute settings, a private OBS pop-out, and a replayable recap with local video export. Open Streamer preview on Scan to begin."],
  ["Available", "Difficult-card matching refinements", "Either half of a split card can match. Ambiguous printings require a choice, stalled searches can be retried, and Scan includes foil/promo guidance."],
  ["V2.6", "Remembered scanning set", "Return to Scan with your last game and preferred set restored for this account and browser. Each game remembers its own set; Auto clears it."],
  ["Available", "Custom Card Import", "Add missing cards privately, with optional images, set details and values. Use them in collections, decks, imports and exports."],
  ["Available", "Sales-based collection value", "Compare asking and market prices per card and see a collection-wide sales-based estimate with priced-copy coverage."],
  ["Available", "Interactive value history", "Explore dashboard values with numeric axes, a timeline slider, exact snapshots and a data table."],
];

const roadmap = [
  ["Next", "Collector and Play modes", "Bring a consistent cartoon look to each page with a lightweight layout, touch controls and keyboard navigation."],
  ["Next", "Room builder", "Display sets and sealed packs. Expand furniture, outfits, goals and a catalogue of reviewed items."],
  ["Planned", "Friends and town square", "Start with private invites, visits, blocking, reporting and moderation. Add a meeting map and casual games after safety testing."],
  ["Planned", "Trading and competition", "Separate physical exchanges from verified digital items. Keep ranked games and scheduled tournaments on the official server."],
  ["Later", "Community worlds", "Add opt-in, isolated servers and reviewed add-ons. Keep core collecting free."],
  ["Next", "Mobile and scanner checks", "Test one-handed use, long sessions and tricky foil cards. Verify email delivery and price trends."],
  ["Follow-up", "Real-card scanner acceptance", "Split-card matching, ambiguity handling and search recovery are improved. Check your difficult Room, foil and promo cards and long phone/tablet sessions; further tuning follows observed failures."],
  ["V2.8", "Real feeder testing", "Physical testing pending: connect and validate a real feeder. This public release includes simulation; private Hardware Lab and firmware experiments are not included."],
  ["V3", "Solo tabletop and saved decks", "Planned: Magic and Pokémon camera layouts, saved-deck selection, play zones, counters and turn notes. Start with private solo practice."],
  ["V3.5", "Wireless feeders and Bluetooth", "Deferred: account-owned Wi-Fi and Bluetooth connections, one controlling session, reconnect and revoke controls. Validate phone and computer compatibility first."],
  ["Later", "Gameplay tracking and shared displays", "Explore deliberate scans or a second camera, friend/tournament displays, TV/YouTube layouts and companion tablets after solo play works."],
  ["Later", "Community and hardware compatibility", "Explore multiplayer and community features beyond the existing activity feed. Make supported Raspberry Pi, computer and custom-hardware setup easier using the existing Docker foundation."],
];

export function HomePage() {
  const auth = useAuth();
  const { branding } = useBranding();
  const signedIn = auth.status === "authenticated";
  const [activity, setActivity] = useState<CommunityActivity[]>([]);
  const [activityState, setActivityState] = useState<"loading" | "ready" | "unavailable">("loading");

  useEffect(() => {
    if (!signedIn) { setActivityState("ready"); return; }
    const controller = new AbortController();
    void getCommunityActivity(controller.signal).then((result) => {
      setActivity(Array.isArray(result.items) ? result.items : []); setActivityState("ready");
    }).catch(() => { if (!controller.signal.aborted) setActivityState("unavailable"); });
    return () => controller.abort();
  }, [signedIn]);

  const design = brandDesign(branding.design);
  return (
    <div className="home-page overview-page">
      <section className="vault-welcome">
        <div>
          <p className="eyebrow">{branding.site_name} · {branding.product_name}{!signedIn && design.home_eyebrow ? " · " + design.home_eyebrow : ""}</p>
          <h1>{signedIn ? (auth.user?.display_name ? `Welcome back, ${auth.user.display_name}` : "Your collection") : branding.tagline}</h1>
          {!signedIn && <p>{design.home_description}</p>}
          <div className="hero-actions">
            <Link className="button ghost" to={signedIn?"/play":"/play/demo"}>{signedIn?"My card shop":"Try the card shop"}</Link>
            {signedIn ? <>
              <Link className="button primary" to="/scan">Scan a card</Link>
              <Link className="button ghost" to="/dashboard">Open dashboard</Link>
            </> : <>
              <Link className="button primary" to="/login">Sign in</Link>
              <a className="button ghost" href="#whats-new" onClick={()=>document.getElementById("whats-new")?.setAttribute("open","")}>See what is new</a>
            </>}
          </div>
        </div>
        <div className="vault-fan" aria-hidden="true"><i/><i/><i>{branding.product_name.slice(0,1)}</i></div>
      </section>
      <div className="overview-content">
        {!signedIn && <nav className="vault-public" aria-label={`Explore ${branding.site_name} ${branding.product_name}`}>
          <Link to="/cards">Browse cards</Link><Link to="/scan">Scan cards</Link>
        </nav>}
        {signedIn && <>
          <nav className="vault-launch" aria-label="Quick access">
            {shortcuts.map(([title,to,hint,path])=><Link key={to} to={to}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d={path}/></svg>
              <strong>{title}</strong><small>{hint}</small>
            </Link>)}
          </nav>
          <details className="vault-more"><summary>Advanced tools</summary>
            <nav aria-label="Advanced tools">
              <Link to="/collection/organize">Duplicates and price alerts</Link>
              <Link to="/collection/pricing">Missing prices</Link>
              <Link to="/collection/import">Import or export CSV</Link>
              <Link to="/custom-card-import">Add custom cards</Link>
              <Link to="/account">Account and appearance</Link>
            </nav>
          </details>
        </>}
      {signedIn && <section className="home-activity-section" id="home-community" aria-labelledby="community-activity-heading">
        <div className="section-heading"><div><p className="eyebrow">Private community</p><h2 id="community-activity-heading">What collectors are doing.</h2></div><p>Only members who opt in appear here. Collection values and private details stay hidden.</p></div>
        {activityState === "loading" && <p role="status">Loading community activity&hellip;</p>}
        {activityState === "unavailable" && <p role="status">Community activity is temporarily unavailable.</p>}
        {activityState === "ready" && activity.length === 0 && <div className="home-activity-empty"><strong>No shared activity yet.</strong><p>Members can opt in from Account controls.</p></div>}
        <div className="home-activity-grid">
          {activity.map((item, index) => <article className={`home-activity-card activity-${item.kind}`} key={`${item.kind}-${item.occurred_at}-${index}`}>
            {item.kind === "card_added" && item.card_name ? <>
              <CardImage name={item.card_name} imageUris={item.image_uris} className="home-activity-image" />
              <span className="home-activity-kind">Recently added</span><h3>{item.card_name}</h3><p>{item.display_name} added {item.set_name} · {item.collector_number}</p>
              {item.printing_id && <Link to={`/cards/${item.printing_id}`}>View exact printing</Link>}
            </> : item.kind === "new_member" ? <><span className="home-activity-avatar">{item.display_name?.slice(0, 1).toUpperCase()}</span><span className="home-activity-kind">New member</span><h3>{item.display_name}</h3><p>Joined the private CardVault community.</p></> : item.kind === "set_updated" ? <><span className="home-activity-kind">Set release</span><h3>{item.set_name}</h3><p>{item.game?.toUpperCase()} · {item.set_code} · {item.released_at}</p></> : <><span className="home-activity-kind">Catalog update</span><h3>{item.game?.toUpperCase()} cards refreshed</h3><p>{item.printing_count?.toLocaleString()} printings across {item.set_count?.toLocaleString()} sets.</p></>}
            <time dateTime={item.occurred_at}>{new Date(item.occurred_at).toLocaleDateString()}</time>
          </article>)}
        </div>
      </section>}

      <details className="vault-more" id="whats-new">
        <summary>What’s new · V2.7.46</summary>
        <div className="home-update-grid">
          {updates.map(([label,title,copy])=><article className="home-update-card" key={title}>
            <span>{label}</span><h3>{title}</h3><p>{copy}</p>
          </article>)}
        </div>
      </details>
      <details className="vault-more" id="roadmap">
        <summary>Roadmap</summary>
        <p>Planned work. Timing depends on testing.</p>
        <ol className="home-roadmap-list">
          {roadmap.map(([status, title, copy]) => (
            <li key={`${status}-${title}`}>
              <span className={`roadmap-state roadmap-${status.toLowerCase()}`}>{status}</span>
              <div><h3>{title}</h3><p>{copy}</p></div>
            </li>
          ))}
        </ol>
      </details>
      </div>
    </div>
  );
}
