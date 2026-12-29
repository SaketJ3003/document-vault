# Sandook: design rules

Sandook is a family trunk. Papers live safely in the trunk. A shared paper folds into a small paper boat and sails
out. The tide line shows how long it has left. The logo, landing page, sharing, empty screens and errors all tell
this one story.

The look is Sea Glass. The server, security rules, API and server tests do not change for the design.

## Colours

Flat colour only. No gradients, glass effects or glow. Text contrast is at least 4.5 to 1.

| Role | Light | Dark |
|---|---|---|
| Page | `#F6FAF9` | `#0B1A1B` |
| Card | `#FFFFFF` | `#132A2B` |
| Text | `#0F2E2E` | `#E6F3F1` |
| Quiet text | `#456160` | `#A9C4C1` |
| Teal: links, icons, tide line | `#0B5D5B` | `#6FC2BA` (`#0B5D5B` is too dark here: 2 to 1) |
| Teal areas with white text | `#0B5D5B` | `#0B5D5B` |
| Coral | `#FF6B4A` | `#FF6B4A` |

**Coral has two uses only:** the one main button of a screen (text `#0F2E2E`), and links about to end. Coral is never
the only sign: the words beside the line say the same thing. An open panel counts as its own screen.

| Category | Light: background / icon | Dark: background / icon |
|---|---|---|
| Marksheet | `#FFE0E6` / `#B4234A` | `#43202C` / `#FF9DB4` |
| Bill | `#FFEDB8` / `#8A5A00` | `#3D3014` / `#FFD166` |
| Insurance | `#D3F2E1` / `#17714A` | `#173A2B` / `#7FDDB0` |
| Rent | `#DCE8FF` / `#2456C7` | `#1D2E54` / `#A3C2FF` |
| Other | `#EAE1FF` / `#6941C0` | `#30264F` / `#C9B3FF` |

## Shape and space

- Cards 28px radius. Papers 16px. Buttons, inputs and dropdowns fully rounded. Dropdown arrow 18px from the edge.
- One grid for the whole app. Generous space. Touch targets at least 44px.
- The tall wave header is only on Landing, Home, sign in and the public page. Other screens have a short header.

## Type

Hanken Grotesk everywhere. Page titles light and large. Section titles 26px semibold. Row titles 18px semibold.
Text 17px.

## Drawings

- Icons are SVG: filled, rounded, two colours, one drawing style.
- The trunk, the paper and the boat are always drawn the same way, only at different sizes.

## Tide line

It drains by time or by downloads, whichever is closer to the end. It turns coral when a quarter or less is left, or
when less than an hour is left. The time left is written in plain words, such as "1 hour left".

## Motion

- 150 to 250ms, except the boat.
- After "Create link", the paper folds into a boat and sails off in about 1 second. The link and "Copy link" are ready
  as soon as the server answers. The boat sails above them and never delays copying.
- The landing card starts again 2 seconds after its link ends.
- With reduced motion, nothing moves: every scene shows its finished picture.

## Every control and screen

- Hover, pressed, focus, loading, success and error states on every control.
- Loading shapes match the real layout, so nothing jumps.
- Everything works by keyboard, in light and dark, on phones and on large screens.
- On phones: navigation at the bottom, share panel as a bottom sheet.

## Words

Friendly and plain. Never show a technical error: say what happened and what to do next. A button keeps its name through
the whole task. Never claim end-to-end encryption.

## Screens

1. **Landing:** a rounded trunk with colourful papers and one boat sailing away. Main button "Try demo". Then a real
   screenshot of Home, three illustrated steps, and "Try demo" again.
2. **Home:** the sentence about open links. Active links as cards with category icon, tide line and time left. Recent
   papers in category colours. Storage as one slim line.
3. **Vault:** short header with search and "Add document" beside the title. Rounded category chips. Real first-page
   previews, never cut at the sides. Drop files anywhere, with progress on the card. Demo visitors see "Add document"
   and learn that uploading needs sign-in.
4. **Document:** a clean picture of the first page. "Share" is the main button at the top, Download is secondary.
   Details are plain text with Edit. On phones, share links come before details.
5. **Share panel:** 1 hour, 1 day, 7 days or 30 days as large choices. Plus and minus for downloads. A password switch.
   One live sentence: "Closes after 1 day or 2 downloads, whichever comes first."
6. **Shared links:** cards under "Sailing now" and "Ended". History opens inside the card.
7. **Public page:** the boat arrives with the paper, who sent it and what is left. One Download button. Also designed:
   password, wrong password, locked and ended.
8. **Sign in, Settings, page not found, privacy, terms and every empty screen** get the same care.
