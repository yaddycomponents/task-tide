# TaskTide: exact Figma spec (Dashboard, Tasks, Board)

Source: Figma file "TaskTide — Mini Project 3 (Copy)", page **Screens**, read through the Figma API (supplied by the intern on 2026-12-17).
Frames: **Board** (node 7:2), **Dashboard** (7:296), **Tasks list** (7:490). Each frame is **1440 × 960**.
Font everywhere: **Inter** (400 Regular, 500 Medium, 600 Semi Bold). Text format: `size/line-height weight colour`.

## 1. Design tokens

| Token | Value |
| --- | --- |
| text primary / secondary / tertiary / placeholder | #181d27 / #535862 / #414651 / #717680 |
| bg surface / page / track | #ffffff / #fafafa / #f5f5f5 |
| border default / input | #e9eaeb / #d5d7da |
| tide 1 / 6 / 8 | #ccfbf1 / #0b7a6b / #0b564d |
| radius nav / control / card / pill | 6 / 8 / 12 / 999 |
| shadow xs (buttons, stat cards, task cards) | 0 1px 1px rgba(10,13,18,0.05) |
| shadow sm (panels) | 0 1px 2px 0 rgba(10,13,18,0.05) |

Badge colours (bg / border / text): gray #fafafa / #e9eaeb / #414651 · blue #eff8ff / #b2ddff / #175cd3 · green #ecfdf3 / #abefc6 / #067647 · yellow #fffaeb / #fedf89 / #b54708 · orange #fef6ee / #f9dbaf / #b93815 · red #fef3f2 / #fecdca / #b42318.

## 2. Shared components

**Button:** border 1px, radius 8, shadow xs, gap 6, icon 20×20.

| Variant | Height | Padding x | Background / border | Label |
| --- | --- | --- | --- | --- |
| Primary md | 40 | 14 | #0b7a6b / #0b7a6b | 14/20 600 white |
| Default md | 40 | 14 | white / #d5d7da | 14/20 600 #414651 |
| Default xs | 32 | 10 | white / #d5d7da | 13/20 600 #414651 |

**Badge:** padding 2px 8px, border 1px, radius 999, label 12/18 500, height 24. Gray: Low, To do, Sample, counts. Blue: In progress. Green: Done, "+3 vs last". Yellow: Medium, "By Sun". Orange: High. Red: Urgent, "Needs action".

**Avatar:** 24 (tables, cards) and 32 (Team workload): #ccfbf1, initials 10px 600 #414651. 40 (sidebar): #ccfbf1, initials 15/22 600 #0b564d. Unassigned shows "–".

**Due text:** normal 400 secondary (`Dec 18`, `Today`, `No due date`, `Done Dec 16`); overdue `Overdue · Dec 15` 600 #b42318. 14/20 in tables, 12/18 on board cards.

## 3. Sidebar (all frames)
- Width 296, white, border-right 1px #e9eaeb. Padding 32 top, 16 sides, 24 bottom. Gap between blocks 24.
- Logo: padding-left 8, gap 10, logomark 32×32, "TaskTide" 18/28 600.
- Search: h 40, padding x 12, gap 8, radius 8, border #d5d7da; icon 20; "Search" 15/22 400 #717680; "⌘K" 12/18 500 #717680 on the right.
- Nav: gap 2. Item h 40, padding x 12, gap 12, radius 6, icon 20, label 15/22 600. Inactive #414651; active bg #fafafa, label #181d27. Dashboard (home), Board, Tasks (list), People (users).
- Account at the bottom: border-top #e9eaeb, padding-top 20, padding x 8, gap 12. Avatar 40. "GoREST token" 14/20 600, "Signed in" 14/20 400 #535862. Logout icon 20 on the right.

## 4. Main area
- Padding 32 top, 32 sides, 48 bottom. Background white (Dashboard, Tasks), #fafafa (Board).
- Gap between sections: 32 Dashboard, 24 Tasks and Board.
- Header: space-between, align-items flex-end, title block gap 4. Title: Dashboard 30/38 600; Tasks and Board 24/32 600. Subtitle 16/24 400 #535862.

## 5. Dashboard (7:296)
- Header: "Welcome back" + "Thursday, Dec 17 · 24 tasks across 5 people"; New task on the right.
- Stats: 4 cards, flex 1, gap 24, 252×108; white, border #e9eaeb, radius 12, shadow xs, padding 20/24, gap 8. Label 14/20 500 #535862. Value row space-between, align flex-end: value 30/38 600, badge on the right. Open tasks 16 (gray "9 to do"), Overdue 3 (red "Needs action"), Due this week 6 (yellow "By Sun"), Done this week 8 (green "+3 vs last").
- Panels: gap 24, align flex-start. Needs attention flex 3, Team workload flex 2.
- Needs attention: white, border, radius 12, shadow sm. Header padding 20/24: "Needs attention" 18/28 600, "Overdue and due this week" 14/20 400 (gap 4), "View all" 14/20 600 #0b7a6b. Table header #fafafa, border-top, padding 12/24, 12/18 500 #535862: Task (flex 1), Priority 100, Due 130 (right). Rows 71 high, border-top, padding 14/24: title 14/20 500, then (gap 2) "Ravi V · To do" 14/20 400 #535862; priority badge; due right-aligned (overdue 600 red).
- Team workload: white, border, radius 12, shadow sm, padding 20/24, gap 20. "Team workload" 18/28 600, "Open tasks per person" 14/20 400. Person row gap 12: avatar 32; column gap 6: name 14/20 500 and "5 open" 14/20 400 (space-between); track h 8 #f5f5f5 radius 999, bar #0b7a6b (60px per open task on a 357.6px track). Footer: border-top, padding-top 16, gap 8: gray "To do 9", blue "In progress 7", green "Done 8".

## 6. Tasks (7:490)
- Header: "Tasks" + "Filters are saved in the URL, so you can share this view."; New task on the right.
- Panel: white, border #e9eaeb, radius 12, shadow sm, overflow hidden.
- Toolbar: padding 16/20, border-bottom. Segmented control: border #d5d7da, radius 8, items padding 10/16, 14/20 600, 1px #d5d7da dividers (All 51, To do 71, In progress 110, Done 68; 302×42); inactive white #414651, active #fafafa #181d27. Filters (gap 12): search 280×40 (padding x 12, gap 8, radius 8, icon 20, value 15/22 400), "Priority (2)" default md with filter icon, "Assignee" default md.
- URL strip: #fafafa, border-bottom, padding 10/20, 13/20 400 #535862 (Inter). Example `/tasks?status=todo&priority=high,urgent&q=login`.
- Table header: #fafafa, padding 12/20, 12/18 500 #535862. Task (flex 1), Status 120, Priority 120, Assignee 170, Due 150, Actions 110 (right, no label).
- Rows 57 high: border-top, padding 16/20. Title 14/20 500 (+ gray "Sample" badge, gap 8). Badges. Assignee avatar 24 + name 14/20 400 #535862 (gap 8). Due 14/20. Actions right, gap 8, 13/20 600: Edit #0b7a6b, Delete #414651; none for Sample rows.
- Footer: border-top, padding 14/20: "Showing 6 of 9 matching tasks" 14/20 400; "Load more" default xs.

## 7. Board (7:2)
- Main background #fafafa.
- Header: border-bottom #e9eaeb, padding-bottom 20. "Board" 24/32 600 + "24 tasks · 3 overdue" 16/24. Right (gap 12): "Priority: High, Urgent" (default md, filter icon), "Assignee: Anyone" (default md), "New task" (primary md).
- Columns: 3, flex 1, gap 20, no background or border; gap 12 inside. Column header gap 8: name 16/24 600 + count badge (gray, blue, green).
- Card: white, border #e9eaeb, radius 12, shadow xs, padding 16, gap 14. Title 14/20 600 (done: #535862 + line-through). Meta row gap 8: priority badge + date 12/18. Footer: border-top, padding-top 12, space-between: avatar 24 + name 13/20 400 #535862 (gap 8); "Move to" default xs.

## 8. Icons
20×20 SVGs in the Figma Components page: Search, Plus, Logout, Board, Filter, home, list, users; 32×32 Logomark. Export from Figma as SVG for an exact match. (`src/components/Icons.tsx` currently has hand-drawn approximations.)
