# Sandook design rules: folders that light up

**An orange folder has a link open right now. A blue folder is private.**

- Orange is never decoration: not for ordinary buttons, categories or pictures.
- When a link opens, is cancelled, runs out of time or uses its last download, its folder changes colour.
- Colour is never the only signal. The words "1 hour left" or "Only you" always stand next to it.

## Colours

All colours are defined once, in `web/src/index.css`, with a light and a dark value. Inside a folder, the classes
`live` (orange) and `shut` (blue) replace the colours of everything in it, so a button never needs to know where it is.

| Name | Light | Dark | Use |
|---|---|---|---|
| `page` | `#E8EDFB` | `#0D1330` | Page |
| `ink` | `#131D45` | `#EDF1FF` | Text and lines |
| `muted` | `#46517F` | `#AEB9E6` | Quiet text, on the page only |
| `line`, `dash` | `#A9B8EA`, `#7C8FD0` | `#3A477F`, `#5B6BB0` | Dividers, dashed outlines |
| `btn` | `#131D45` | `#EDF1FF` | Main button. On orange always `#131D45` |
| `chip` | `#CBD6F7` | `#222D62` | A choice that is not selected |
| `front`, `back` in `live` | `#FF8B3D`, `#DD681F` | the same | Folder with an open link |
| `front`, `back` in `shut` | `#B7C6F3`, `#8FA3E0` | `#33427F`, `#222D62` | Private folder |
| `danger` | `#A3220F` | `#FF9A85` | Deleting and errors, on the page only. In folders: ink with an icon |

Text contrast is at least 4.5 to 1. No shadows and no gradients.

## Type and size

One family: Gabarito. The interface is small and calm: text 15px, buttons 14px, page titles 27 to 40px, section titles
20px, the time left on a paper's page 38px. Sentence case everywhere.

Pages are at most 1040px wide. Buttons are 36px tall, and 44px on phones so that fingers can hit them. Fields use 16px
text on phones, because iPhones zoom into smaller ones.

## Parts

- **Folder** (`Folder.tsx`): a tab, the back with the paper, and the front. The front grows with its content. Long names
  wrap to two lines and then end with "…".
- **Paper** (`PaperSheet.tsx`): the real first page, or the name and grey lines.
- **Window** (`ui/Dialog.tsx`): a folder over a dark page. Orange only for sharing.
- **Button** (`Button.tsx`): main, second (outline), text (underlined), danger. While it works, its words change and a
  second click does nothing.

## Pages

- **Home:** the headline is a sentence made from real data. Open links first, then private papers, then activity.
- **Shared link page:** never a readable preview, because it would let people skip the download limit. Before the right
  password, and after the link has closed, nothing about the paper is shown.
- **Phones (below 720px):** navigation at the bottom, a plus button at the top, one column, nothing scrolls sideways.

## Movement

A folder changes colour in 350ms. "Look inside" lifts the paper in 300ms. After the last download the front slides up in
400ms. Nothing moves by itself, and nothing moves with "reduce motion" on.
