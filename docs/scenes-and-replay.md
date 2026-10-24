# Background scenes and replay controls

October 23, 2026 follow-up on the v2 branch. Version remains 2.7.8; existing release tags are unchanged.

## Choose a scene

Open Account → Personalization → Background studio for a personal background, or Admin → Site branding for the shared default. Personal choices are saved per account in the current browser and override the shared background until you choose Use site background.

The picker includes the original trainer horizon, five mana realms and anime evening, plus:

- Magic-inspired: arcane observatory, enchanted woodland, ember peaks.
- Pokémon-inspired: meadow adventure, ocean journey, electric skyline.
- Holidays: Halloween pumpkins, Christmas village, winter northern lights, New Year celebration, Valentine’s rose garden, spring egg hunt.

Use All, Magic, Pokémon, Holidays or Classic to narrow the gallery. Filtering does not change the selected scene. Custom PNG/JPEG/GIF artwork stays layered above the scene and the theme colors stay beneath it. Intensity, image framing, position, reset and upload controls remain available. New preset artwork is bundled static SVG (under 100 KB combined), without animation loops or remote image services. Uploaded SVG files are still not accepted. These are original stylized illustrations, not official game artwork.

## Replay your cards

Open Scan → Streamer preview → Replay & OBS. Replay recap watches the current saved pack; Finish Pack & replay finishes it. Previous session & new pack contains recovery and fresh-pack controls. Choose cards for the replay contains highlighting and removal from the recap, without editing the collection. Save your video and Share with OBS group export and private viewing-link controls. Existing sounds, look settings, download, cancel and link rotation/revocation remain available.

## Upgrade and checks

Rebuild/redeploy both API and web; the API preset allowlist must match the new picker. No database migration is needed. Existing identifiers and uploads remain compatible. The focused frontend checks cover background layering, category selection and presentation behavior; schema roundtrip/rejection checks cover all 16 selections and unknown values. Visual scene review used a local preview. A signed-in live account verification is separate from server health and asset delivery checks.
