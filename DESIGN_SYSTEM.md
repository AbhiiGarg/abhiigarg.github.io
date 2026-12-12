# Night Shift — Design System

## Design intent

A premium dark cybersecurity portfolio with a confident hacker / security-operations feel. The interface uses a graphite base, restrained green glow, cyan telemetry accents and real project evidence. It avoids noisy terminal gimmicks so recruiters can still scan the work quickly.

## Palette

| Token | Value | Use |
|---|---|---|
| Graphite | `#080D12` | Main page background |
| Deep panel | `#0E151D` | Project cards and component surfaces |
| Raised panel | `#111C25` | Tags, cards and elevated surfaces |
| Technical text | `#E8EFF1` | Main headings and readable text |
| Muted text | `#A1B0B6` | Paragraphs and descriptions |
| Lab green | `#C6F36A` | Active controls, important metrics and status |
| Telemetry cyan | `#65D7DF` | Network / SOC accents and focus |
| Hairline | `rgba(173,204,209,.17)` | Dividers and subtle component borders |

## Typography

- **Space Grotesk:** large headings, project titles and evidence numbers.
- **DM Sans:** paragraphs, navigation, buttons and labels that need comfortable reading.
- **IBM Plex Mono:** section indexes, technical metadata and compact labels.
- System fallbacks are specified for offline use.

## Layout and components

- Sticky near-black masthead with compact brand mark and clear contact action.
- Role selector directly above the hero headline. SOC is the default landing view; VAPT is one click away.
- Hero evidence board shows an actual Elastic dashboard and actual Metasploitable Bind Shell validation. The evidence order switches with the active recruiter view.
- Four proof metrics appear beneath the hero and update with the selected track.
- Specialisation panels use deep charcoal surfaces and quiet telemetry linework.
- Project archive uses evidence-first cards, two columns on desktop and one column on small screens.
- Actual evidence screenshots retain a clean frame for legibility against the dark UI.
- Supporting exercises are grouped below featured work.
- Credentials and resume downloads share a deep panel; the lime resume band provides a strong action break.
- Contact details sit in a dark high-contrast card; email can be copied.

## Interaction and accessibility

- Visible keyboard focus uses terminal green.
- Skip-to-content link for keyboard navigation.
- Role selector uses `aria-pressed` and updates headline, metrics, hero evidence, project filter, CV link and application-target wording.
- Project details and evidence viewer support Escape to close and focus restoration.
- Mobile navigation announces expanded state and closes after a section link is chosen.
- All visual content has alt text; decorative linework is non-interactive.
- Content is visible by default and does not depend on JavaScript scroll observers to become readable.
- Hover/focus feedback is brief; reduced-motion preferences are respected.

## Responsive behaviour

The site was checked at widths 320, 360, 375, 390, 430, 700, 768, 880, 1024, 1280, 1440 and 1920 px. The project grid changes to one column on mobile and the hero evidence stack contracts without horizontal overflow.
