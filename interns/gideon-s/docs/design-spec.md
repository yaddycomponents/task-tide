# TaskTide — Tasks list design spec

Measured from the Figma file (frame "Tasks list", 1440 × 960) on 2026-12-16.
All sizes in px from Figma; the Mantine column is what to use in code. Write rem in CSS Modules (1rem = 16px).

## Colours (Figma token → hex → use in code)

| Figma token | Hex | Use |
| --- | --- | --- |
| color/text/primary | #181D27 | main text (`--mantine-color-text`) |
| color/text/secondary | #535862 | subtitles, table header, names, dates (`c="dimmed"`) |
| color/text/tertiary | #414651 | inactive nav, inactive segments, Delete link, avatar initials |
| color/text/placeholder | #717680 | input placeholders |
| color/border/default | #E9EAEB | panel borders, row dividers, sidebar border |
| color/border/input | #D5D7DA | inputs, segmented control, default buttons |
| color/bg/page | #FAFAFA | table header, URL row, active nav, active segment (`gray-0`) |
| color/bg/surface | #FFFFFF | sidebar, main, panel |
| color/tide/6 | #0B7A6B | primary button, Edit link |
| color/tide/1 | #CCFBF1 | avatar fill |
| color/red/fg · bg · border | #B42318 · #FEF3F2 · #FECDCA | Urgent badge, "Overdue" text |
| color/orange/bg · border | #FEF6EE · #F9DBAF | High badge |
| color/gray/bg · border | #FAFAFA · #E9EAEB | To do / Low / Sample badge |

## Type (all Inter)

| Text | Size / line height | Weight | Colour |
| --- | --- | --- | --- |
| Page title "Tasks" | 24 / 32 | 600 | primary |
| Page subtitle | 16 / 24 | 400 | secondary |
| Logo "TaskTide" | 18 / 28 | 600 | primary |
| Nav item | 15 / 22 | 600 | active primary, inactive tertiary |
| Sidebar search placeholder | 15 / 22 | 400 | placeholder |
| Button label | 14 / 20 | 600 | white (primary) |
| Segment label | 14 / 20 | 600 | active primary, inactive tertiary |
| URL row text | 13 / 20 | 400 | secondary |
| Table header | 12 / 18 | 500 | secondary |
| Task title | 14 / 20 | 500 | primary |
| Assignee name, due date, footer count | 14 / 20 | 400 | secondary |
| "Overdue · Dec 15" | 14 / 20 | 600 | red/fg #B42318 |
| Badge label | 12 / 18 | 500 | badge fg, normal case (not uppercase) |
| Edit / Delete links | 13 / 20 | 600 | Edit tide.6, Delete tertiary |
| Avatar initials (24px) | 10 | 600 | tertiary |
| Account name / "Signed in" | 14 / 20 | 600 / 400 | primary / secondary |

## Layout

**Page:** horizontal, sidebar 296px + main fills the rest (1144px at 1440).

**Sidebar** — Mantine `AppShell.Navbar` with `NavLink` (Figma note)
- width 296px (18.5rem), padding 32 top / 16 sides / 24 bottom, gap 24, border-right 1px #E9EAEB, white
- Logo row: logomark 32×32, gap 10, padding-left 8, height 32
- Search: height 40, radius 8, border 1px #D5D7DA, padding 0 12, gap 8, "⌘K" hint on the right
- Nav: vertical, gap 2. Each item: height 40, radius 6, padding 0 12, gap 12, icon 20×20
  - Active: background #FAFAFA, text primary. Inactive: no background, text tertiary
  - Note: Mantine `NavLink` active style defaults to a tinted primary colour; override it to the grey background above
- Spacer pushes the account box to the bottom
- Account: border-top 1px #E9EAEB, padding 20 top / 8 sides, gap 12, avatar 40px tide.1, logout icon on the right

**Main**
- vertical, padding 32 top / 32 right / 48 bottom / 32 left, gap 24
- Header row: space-between, height 60. Left: title + subtitle stacked, gap 4. Right: "New task" button

**Table panel** (card around the table)
- radius 12, border 1px #E9EAEB, white, shadow x0 y1 blur2 #0A0D12 at 5% (Mantine `shadow="xs"`)
- Rows inside, top to bottom:
  1. **Toolbar:** space-between, padding 16 / 20, border-bottom 1px
     - Left: status segmented control (All · To do · In progress · Done): 42 tall, radius 8, border 1px #D5D7DA, white. Each segment 40 tall, padding 10 / 16, 1px divider on the right; active segment background #FAFAFA
     - Right ("Filters", gap 12): search input 280×40 (radius 8, border #D5D7DA, padding 0 12, gap 8, search icon), "Priority (2)" button, "Assignee" button
  2. **URL row:** shows the current `/tasks?...` URL. Padding 10 / 20, background #FAFAFA, border-bottom 1px
  3. **Table header:** padding 12 / 20, background #FAFAFA, height 42
  4. **Rows:** padding 16 / 20, border-top 1px #E9EAEB, height 57
  5. **Footer:** space-between, padding 14 / 20, border-top 1px. Left "Showing 6 of 9 matching tasks", right "Load more" button

**Column widths** (cells gap 8 inside)

| Task | Status | Priority | Assignee | Due | Actions |
| --- | --- | --- | --- | --- | --- |
| fills (368 at 1440) | 120 | 120 | 170 | 150 | 110 |

## Components

| Component | Figma | Mantine |
| --- | --- | --- |
| Primary button "New task" | height 40, radius 8, padding 0 14, gap 6, plus icon, tide.6 | `<Button leftSection={<IconPlus/>}>`. Mantine `md` is 42px tall, so set height 40 (2.5rem) in a CSS Module or theme override |
| Default button "Priority (2)", "Assignee" | height 40, radius 8, padding 0 14, border #D5D7DA, filter icon #A4A7AE | `<Button variant="default">`, height 40 |
| "Load more" | height 32, radius 8, padding 0 10 | `<Button variant="default" size="xs">` (Mantine xs is 30px, set 32) |
| Status/priority badge | height 24, radius full, border 1px, padding 2 / 8, gap 4, 12px weight 500, normal case | `<Badge variant="light" color="gray|blue|green|yellow|orange|red">`. Mantine badges are uppercase with no border by default: set `tt="none"`, height 24, 1px border in a CSS Module |
| "Sample" badge (read-only rows) | gray badge after the title | same Badge, gray, plus lock icon per the brief |
| Avatar | 24×24 round, tide.1 fill, initials 10px | `<Avatar size={24} color="tide">`; unassigned shows "–" |
| Search | 280×40 | `<TextInput leftSection={<IconSearch/>} w={280}>` (Mantine default height 36, set 40) |
| Segmented control | see Toolbar | `<SegmentedControl>` styled to match, or a Button group |

## Details to keep
- Overdue rows show the words "Overdue · Dec 15" in red, not just a colour.
- Read-only sample rows: no Edit/Delete, show the "Sample" badge (add the lock icon the brief requires).
- Unassigned: "–" avatar + "Unassigned"; no date: "No due date".
- The design has a URL row showing the filter URL; it's a nice proof that filters live in the URL.
- Check the layout again at 375px wide: the brief requires phone width to work.
