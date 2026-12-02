---
name: Fresher Index
description: A conventional weekly dashboard of ranked tables showing the roles and skills employers in India want from freshers.
colors:
  blue: "#0b6fa4"
  blue-dark: "#085680"
  wash: "#e6f1f7"
  marigold: "#f4b740"
  marigold-wash: "#fef6e3"
  marigold-line: "#f0d28b"
  petrol: "#0b2b3a"
  petrol-field: "#143a4c"
  petrol-line: "#6b8a99"
  on-petrol: "#bcd0da"
  ink: "#16242c"
  soft: "#51626c"
  ground: "#ffffff"
  rail: "#f4f8fa"
  rail-hover: "#e7eff3"
  line: "#dfe6ea"
  head-line: "#b3c1c9"
  control-line: "#7d8f99"
  up: "#0c7048"
  down: "#a83224"
  map-1: "#e3eff6"
  map-2: "#bbdaeb"
  map-3: "#7fb9d8"
  map-4: "#0b6fa4"
  map-5: "#07486b"
typography:
  headline:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: "30px"
    letterSpacing: "-0.015em"
  detail-title:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "20px"
    fontWeight: 650
    lineHeight: "26px"
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 650
    lineHeight: "24px"
    letterSpacing: "-0.005em"
  subtitle:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 650
    lineHeight: "20px"
  lead:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: "23px"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  row-name:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 550
    lineHeight: "20px"
  figure:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
    fontFeature: "tnum"
  note:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: "19px"
  label:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: "18px"
rounded:
  cell: "3px"
  bar-end: "4px"
  control: "6px"
  switch: "8px"
spacing:
  row: "9px"
  hang: "10px"
  column: "16px"
  bar-inset: "24px"
  head-gap: "28px"
  gap: "32px"
  split-gap: "36px"
  block: "44px"
  pair-gap: "64px"
components:
  top-bar:
    backgroundColor: "{colors.petrol}"
    textColor: "{colors.ground}"
    height: "56px"
    padding: "0 24px"
  tab:
    textColor: "{colors.on-petrol}"
    padding: "3px 12px 0"
  tab-current:
    textColor: "{colors.ground}"
  rail-link:
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "7px 12px 11px"
  rail-link-hover:
    backgroundColor: "{colors.rail-hover}"
  rail-link-current:
    backgroundColor: "{colors.marigold-wash}"
  button:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.ground}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
  button-hover:
    backgroundColor: "{colors.blue-dark}"
  button-active:
    backgroundColor: "{colors.petrol}"
  picker:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "34px"
    padding: "0 32px 0 11px"
  picker-on-dark:
    backgroundColor: "{colors.petrol-field}"
    textColor: "{colors.ground}"
  table-row:
    textColor: "{colors.ink}"
    padding: "9px 0 9px 16px"
  table-row-hover:
    backgroundColor: "{colors.rail}"
  table-row-selected:
    backgroundColor: "{colors.marigold-wash}"
  switch-current:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "5px 14px"
  map-cell:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.ink}"
    rounded: "{rounded.cell}"
    height: "44px"
---

# Design System: Fresher Index

## Overview

**Creative North Star: "The Weekly Ledger"**

Fresher Index is a working dashboard played straight. Its neighbour is the Stripe Dashboard: a dark top bar, a filter rail, ranked tables, and a detail pane beside the list. Convention is the commitment, so nothing on screen has to be learned before it can be used.

The ground is white and stays white. Structure comes from alignment and hairlines, not containers. Petrol ink holds the shell, one cerulean does all data and action work, and marigold says only "you are here". The density suits an office desk, and the phone layout keeps the figures while dropping the decoration around them.

The signature is the skill map, a role by skill grid shaded in fixed steps. A skill that serves many roles reads as a dark column. Figures are always printed next to or inside the shape that represents them.

**Key Characteristics:**
- White ground, hairlines, no cards
- One data colour, one selection colour
- One typeface, with tabular figures in columns
- Whole rows are the primary action
- Small samples and missing data are stated in words

## Colors

A cool, quiet palette: petrol and cerulean from one blue family, with a single warm colour held back for selection.

### Primary
- **Cerulean** (`blue`): links, buttons, every data bar, map step 4, and the focus ring on light surfaces. **Deep Cerulean** (`blue-dark`) is its hover state.
- **Cerulean Wash** (`wash`): the unfilled part of a bar measured against 100%, and loading placeholders.
- **Map steps** (`map-1` to `map-5`): five fixed shades, light to dark, starting at 5%, 15%, 35%, 60% and 85% share. Steps 1 to 3 carry ink figures, steps 4 and 5 carry white.

### Secondary
- **Marigold** (`marigold`): the 3px line under the current tab, the top stripe of the brand mark, and the focus ring inside the petrol bar.
- **Marigold Wash** (`marigold-wash`): fill for the selected field, the open table row, and the open link in a rare list. The selected field also takes a 1px inset edge (`marigold-line`).

### Tertiary
- **Rise Green** (`up`) and **Fall Red** (`down`): change figures that are statistically clear. They have no other job.

### Neutral
- **Petrol Ink** (`petrol`): the top bar, code blocks, and the pressed button. Its picker uses `petrol-field` with a `petrol-line` edge; resting tabs and labels use `on-petrol`.
- **Ink** (`ink`): main text, row names and figures.
- **Soft Slate** (`soft`): column headings, notes, secondary lines, percentages beside counts, and unclear changes.
- **White** (`ground`): the working ground and light controls.
- **Cool Rail** (`rail`): the filter rail, row hover, and blank map cells. `rail-hover` is its hover step and the trough of the switch.
- **Hairlines**: `line` between rows and regions, the stronger `head-line` under column headings, and `control-line` around pickers.

### Named Rules
**The Marigold Is Place Rule.** Marigold marks the current tab and the selected field, row or rare-list link. The brand mark and the focus ring on petrol are the only other uses. It never carries data, warnings or actions.

**The Clear Change Rule.** A change is green or red only when it is statistically clear, and then it also carries a triangle and a sign. Every other change is grey, with no triangle.

**The Fixed Shade Rule.** Map shading uses the five steps, never a continuous ramp or an opacity, so every printed figure stays readable on its shade.

## Typography

**Display Font:** Hanken Grotesk (with system-ui, sans-serif)
**Body Font:** Hanken Grotesk (with system-ui, sans-serif)

**Character:** One plain, open grotesk does everything. Hierarchy comes from small size steps and the variable weights between regular and bold (550, 650), so dense tables stay calm.

### Hierarchy
- **Headline** (700, 24px, 30px): one page title per screen.
- **Detail title** (650, 20px, 26px): the open role or skill in the detail pane.
- **Title** (650, 17px, 24px): section headings above tables and the map.
- **Subtitle** (650, 14px, 20px): groups inside the detail pane, the rail heading, and the method note.
- **Lead** (400, 15px, 23px): the single sentence under the page title, up to 100ch, in soft slate.
- **Body** (400, 14px, 20px): running text. **Row name** (550) lifts the thing being ranked.
- **Figure** (400, 14px, 20px): numbers in columns, right-aligned with tabular figures. Detail totals rise to 650.
- **Note** (400, 13px, 19px): explanations beside data, up to 92ch.
- **Label** (500, 13px, 18px): column headings, in sentence case. The active sort rises to 650 in ink.

### Named Rules
**The Column Figures Rule.** Numbers that can be compared vertically are right-aligned and tabular, and their heading aligns right with them.

**The Count First Rule.** Where a count and its percentage appear together, the count comes first in ink and the percentage follows in soft slate.

## Layout

A 56px top bar sits over a two-column frame: a 248px filter rail and a fluid main column capped at 1320px, with 28px top and 32px side padding. The main column is left-aligned against the rail, not centred.

Overview pairs two ranked tables at 1.2 to 1 with a 64px gutter. Later sections start 44px below the one before. Roles and Skills use a list beside a 372px detail pane with a 36px gap; the pane is sticky, scrolls by itself, and is divided from the list by one hairline. List column headings are sticky too.

Rows have 9px vertical padding and 16px between columns. Tables extend 10px past the text column on both sides.

Responsive steps:
- **1240px:** the detail pane narrows to 328px and in-table bars shrink from 96px to 56px.
- **1080px:** paired sections stack.
- **960px:** the rail becomes a Field picker beside Portal. List and detail become one view at a time, with a back link. Main-column pickers and the back link reach 44px, picker text reaches 16px, and rows gain 12px padding.
- **600px:** tabs move to a second line of the bar. In-table bars disappear and their figures stay. Map headings turn upright so five skills show at once, and the map scrolls sideways with its role column pinned.

### Named Rules
**The Text Edge Rule.** Rules stop at the text edge, in line with headings and notes. Hover and selected washes hang 10px outside it.

## Elevation & Depth

The system is flat. Depth comes from tone (petrol bar, cool rail, white ground) and from hairlines between regions. Sticky headings and panes have no shadow.

### Shadow Vocabulary
- **Switch thumb** (`box-shadow: 0 1px 2px rgb(11 43 58 / 0.18)`): the current option in the two-way switch, and nowhere else.

### Named Rules
**The Hairline Rule.** Group content with alignment, space and a 1px line. Content does not go in bordered or shadowed cards.

## Shapes

Corners belong to things you can operate. Pickers, buttons and rail links are gently rounded (6px), and the switch trough is 8px so its 6px thumb nests inside. Map cells and focus rings take 3px. The cautionary note and code block share the 6px corner.

Data bars are 8px tall, square at the zero line and rounded (4px) at the value end. Rail bars are a 2px version beneath the label. Tables, the rail and page regions have square edges.

## Components

### Buttons
Plain and rare, because rows do most of the work.
- **Shape:** gently rounded (6px), 8px by 16px padding, 600 weight text.
- **Primary:** white on cerulean. It appears for recovery actions in empty and error states.
- **Hover / Active / Focus:** deep cerulean, then petrol; a 2px cerulean ring with a 2px offset. Colour moves over 0.15s.
- **Secondary:** none. Lesser actions are text links that underline on hover.

### Pickers
Native selects, so phones show their own control.
- **Style:** 34px high, white, 1px edge, 6px corners, 550 weight value, drawn chevron. The label sits to the left in soft slate, and above the control on small screens.
- **On petrol:** a lighter petrol field with a white value and a pale chevron.
- **Hover / Pending / Disabled:** the edge darkens; the whole picker fades to 55% while the next view loads; with one option the chevron is removed and the value stays fully legible.

### Navigation
- **Top tabs:** 550 weight, pale on petrol, white on hover. The current tab is white over a 3px marigold line.
- **Filter rail:** each field shows its name, company count, and a thin bar scaled to the largest field. Hover is a cool tint; the selected field has the marigold wash, its inset edge, and 650 weight.
- **Switch:** two options in a cool trough, with the current one as a white thumb. It separates kinds of list within a page.

### Ranked Tables
The main component. Each row is one link with a hit area across its full width.
- **Content:** name at 550 weight with an optional soft second line, then right-aligned figures. The ranking figure has a bar before it, scaled to the top row.
- **States:** cool wash on hover, marigold wash when open, and a focus ring drawn inside the whole row.
- **Sorting:** a small down triangle sits before the label, faint at rest and solid on the active column.
- **Rare entries:** names below the table's cut-off fold into a disclosure as a wrapped list of links.

### Change Figure
A signed number in percentage points. Clear changes take a triangle plus green or red. Unclear changes are grey. Samples too small to compare read "Too few". A one-line explanation appears on every view that shows changes.

### Detail Pane
Title, then label and value pairs divided by hairlines, then skill bars, then example openings. Skill bars run on a pale track to 100% with the count, then the percentage. A pale grey note states the sample size when fewer than 10 companies support the percentages.

### Skill Map
Role by skill grid with 44px cells, 2px gaps and 3px corners. Cells print their percentage; a share under 5%, or from only one company, is left visually blank on the rail tint but remains available to screen readers. The note above says how to read it.

### Report Email
The email shares ink, soft slate, hairline and cerulean, the 6px button, and the same row structure in one 600px column. It uses the mail client's system sans because web fonts are unreliable there, and shows only clear changes, in soft slate.

### Loading
Pale blocks in the place of the title, lead and table, fading between full and half strength. All motion stops when reduced motion is requested.

## Do's and Don'ts

### Do:
- **Do** open a data page with ranked tables or the list itself, and make each row the way in.
- **Do** print the figure beside every bar and inside every shaded map cell.
- **Do** show missing data in words, such as "Not listed" or "Too few", in soft slate.
- **Do** put the explanation of a measure next to the data it explains.
- **Do** keep rules at the text edge and let hover and selected washes hang 10px outside it.
- **Do** drop bars before figures when space runs out.

### Don't:
- **Don't** use marigold for data, warnings or buttons.
- **Don't** colour a change that is within normal week-to-week variation.
- **Don't** add KPI card rows, chart walls, or cards around tables.
- **Don't** shade the map with a continuous ramp or opacity.
- **Don't** add a second data hue; use the cerulean range.
- **Don't** replace native selects with custom menus.
