# Taskora — Design Spec

**Part 1 (§1–7)** captures the reference that was supplied:
[`website-referance.jpg`](../website-referance.jpg) — source concept **"iDraft"**, a
task/productivity dashboard. **Part 2 (§8)** is the system Taskora actually ships,
and where it deliberately departs from the reference.

> Palette is **monochrome by intent** — the reference uses no brand color. Hex values
> below are approximations pulled from the grayscale reference; treat them as a
> starting system, not pixel-exact samples.

---

## 1. Visual identity

- **Glassmorphism.** The entire app sits on a translucent frosted panel over a soft,
  blurred abstract background (flowing silk in grayscale). Panels use `backdrop-blur`,
  a faint white border, and low-opacity fills.
- **Monochrome, high-contrast.** Black, white, and grays only. Punch comes from
  pairing pure-white cards against near-black cards — not from hue.
- **Soft & airy.** Large corner radii, generous whitespace, low-opacity shadows.
- **Restraint.** Minimal iconography, thin chart strokes, no decorative color.

## 2. Color tokens

| Token | Value (approx) | Use |
|---|---|---|
| `--bg` | `#E8E9EB` | App backdrop (with blurred abstract image) |
| `--glass` | `rgba(255,255,255,0.45)` + `blur(20px)` | Frosted container panel |
| `--glass-border` | `rgba(255,255,255,0.6)` | 1px hairline on glass edges |
| `--surface` | `#FFFFFF` | White cards, sidebar |
| `--surface-invert` | `#1E1E1E` | Dark cards (stats, projects, active nav) |
| `--text` | `#1A1A1A` | Primary text |
| `--text-2` | `#6B7280` | Secondary / labels |
| `--text-muted` | `#AEB2B8` | Placeholder, unchecked, disabled |
| `--on-invert` | `#FFFFFF` | Text on dark surfaces |
| `--on-invert-2` | `#9AA0A6` | Muted text on dark surfaces |
| `--hairline` | `#E5E7EB` | Dividers, borders, dashed "add" cards |
| `--chart-strong` | `#1A1A1A` | Primary chart stroke / radial fill |
| `--chart-soft` | `#B4B8BE` | Secondary chart stroke |

## 3. Typography

- **Family:** geometric/humanist sans — Inter, Satoshi, or General Sans.
- **Display numbers** (43, 28, 120%): ~40px, bold. The hero stat is the loudest thing on a card.
- **Card titles:** 18–20px, semibold.
- **Body:** 14px, regular.
- **Labels / meta:** 12–13px, `--text-2`.
- **Section eyebrows** (`INTEGRATIONS`, `TEAMS`): 11px, uppercase, letter-spaced, `--text-muted`.

## 4. Shape, shadow, spacing

- **Radii:** container `24px`, cards `20px`, inner chips/notes `12–14px`, pills/avatars full (`999px`).
- **Shadow:** soft and wide — `0 10px 30px rgba(0,0,0,0.06)`.
- **Card padding:** `20–24px`. **Gap between cards:** `20–24px`.

## 5. Layout

```
┌───────────────────────────────────────────────────────────────┐
│  [ frosted glass container over blurred backdrop ]              │
│  ┌─────────┐  Hi, Dilan!            [+ Create] (Q) (bell) (av)  │
│  │ sidebar │  ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │ (white  │  │ Overall  │ │ Weekly   │ │ Month    │  row 1     │
│  │  float) │  │ (dark)   │ │ progress │ │ progress │           │
│  │         │  └──────────┘ └──────────┘ └──────────┘           │
│  │ nav     │  ┌──────────┐ ┌──────── Task in process ───────┐  │
│  │ integr. │  │ Month    │ │ note  note  [+ add (dashed)]   │  row 2 │
│  │ teams   │  │ goals    │ └────────────────────────────────┘  │
│  │ settings│  Last Projects   ┌──────┐ ┌──────┐ ┌──────┐        row 3│
│  └─────────┘                  │ dark │ │ dark │ │ dark │        │
└───────────────────────────────────────────────────────────────┘
```

- **Sidebar** (floating white, rounded): logo → primary nav (Dashboard·Calendar·My Tasks·
  Statistics·Documents) → `INTEGRATIONS` (Slack·Notion·Add new plugin) → `TEAMS` (colored
  dot + name) → `Settings` pinned bottom. Active item = black rounded highlight.
- **Topbar:** greeting left; `+ Create` black pill, search, notifications, avatar right.

## 6. Component inventory

- Floating **sidebar nav** with active pill state + eyebrow section headers.
- **Stat card** (dark & light variants) — hero number + label + sub-stat chips.
- **Line chart** card with legend + `+24%` badge + day axis.
- **Radial/progress** card with legend + share/download actions.
- **Checklist** card — custom round checkboxes (filled black w/ white tick), progress `1/4`.
- **Note/task card** — icon, title, date, `...` menu, optional reminder bell.
- **Context menu** popover — Pin / Edit / Delete.
- **Dashed "+ Add task"** placeholder card.
- **Project card** (dark) — title, status dot, `3/6` progress ring.
- Controls: black **pill button**, circular **icon buttons**, **badges**, **Sort by**
  dropdown, **grid/list** view toggle, **avatar**.

## 7. Mapping to our Todo app

The reference is a full dashboard; a Todo app uses a focused subset:

- **Keep:** glass container + monochrome system, sidebar nav, checklist card, note/task
  cards, dashed add-card, context menu, dark project/list cards, `+ Create` pill.
- **Core screens:** task list/board, add/edit task, and a light "overview" (counts:
  Total · In Progress · Completed) reusing the stat-card pattern.
- **Defer / optional:** charts, teams, integrations — pull in only if we add analytics.

---

# Part 2 — the shipped Taskora system

## 8. What we built

The brief was "similar to the reference, but higher quality." Similar structure;
different, and better, execution. The reference's frosted-glass-over-a-photo look is
a 2021 trope, and its blurred silk backdrop is a decorative image doing no work. We
kept the glass and threw out the photo.

### 8.1 The concept: Task + aura

The name hands us the idea. **The aura is the signature element** — a soft pool of
light that follows the cursor *behind* the interface, sampled through the glass
panels by their own `backdrop-filter`. It replaces the reference's static backdrop
image with something that responds to you, and it is the one place where boldness
is spent. Everything else is deliberately quiet so it has room to read.

Implementation (`src/components/Aura.jsx`):

- **Two layers, two speeds.** A 440px core eased at `0.2`, an 1180px halo at `0.075`.
  The halo trails the core, so the light reads as having mass instead of being glued
  to the pointer. One layer alone reads as a cheap cursor-follower.
- **Outside React.** No state, no re-renders. A `rAF` loop writes `--x`/`--y`, which
  feed a `transform` — compositor-only, no layout, no repaint. The loop parks itself
  once drift falls below `0.4px`, so an idle window costs zero frames.
- **Pure multi-stop radial-gradients**, never `filter: blur()`, which would cost a
  full-viewport blur every frame.
- **Gated:** `(pointer: fine)` only — on touch the light would stick where the last
  tap landed — and disabled entirely under `prefers-reduced-motion`. Both fall back
  to a static canvas with real depth, so nothing looks broken.

### 8.2 Why the canvas is darker than the reference

Light must be **lighter than the ground** or it reads as a smudge. The reference's
`#E8E9EB` backdrop leaves near-white light nowhere to land. Taskora's light canvas is
`--bg-base: #e7eaf1` with three fixed radial gradients painted on `body` itself —
deep enough to receive the aura, and present on touch devices that never get it.

### 8.3 Elevation, not shadow

One flat `0 10px 30px rgba(0,0,0,0.06)` (reference §4) is the tell of a template.
Taskora uses layered elevation — `--e1`/`--e2`/`--e3`/`--e-modal` — each combining a
tight contact shadow, a wide ambient shadow, and a `0 0 0 1px` ring, plus an
`inset 0 1px 0 var(--lit-edge)` highlight on cards, tasks, and the modal. One light
source, from above, consistently. That inset bevel is what separates "lit object"
from "rectangle with a blur under it".

### 8.4 Typography

**Manrope** (display, 500–800) + **Inter** (body, 400–600). Manrope's slightly
squared bowls and tight default tracking hold up at the negative letter-spacing the
display sizes use (`-0.022em` to `-0.032em`); Inter stays neutral underneath. All
counts and stats carry `font-variant-numeric: tabular-nums` so numbers don't jitter
as they change — the reference has no live numbers, so it never had to solve this.

### 8.5 Color discipline

Monochrome structure, inherited from the reference and kept. Hue is reserved
**strictly for meaning**: priority (`--prio-low` teal / `--prio-med` amber /
`--prio-high` red) and progress. Priority is set once per element as `--p`/`--p-bg`
by a `.prio-*` class, then consumed by the card's left bar, chips, and dots — so a
priority's color is defined in exactly one place per theme.

### 8.6 The progress ring

Kept from the reference's radial card, upgraded: the stroke is a two-stop
`linearGradient` sweep (`--ring-a` → `--ring-b`) rather than a flat line, so the arc
picks up light across its length. Stop colors are themed from CSS via `.ring-g1`/
`.ring-g2`. It turns `--success` and pops at 100%.

### 8.7 Cards catch the light

Each task card tracks the cursor across itself (`--cx`/`--cy`, rAF-throttled, written
straight to the node) and blooms a `--sheen` gradient underneath its content. Chosen
over putting `backdrop-filter` on every card, which would have risked real jank on
long lists — and, with no ability to preview in this environment, an unverifiable
perf risk wasn't worth taking.

### 8.8 Layering rules (fragile, don't break)

- Paint order: `body` background → `.aura` (z 0) → `.grain` (z 0, later in DOM) →
  `.app` (z 1). `.app` has **no background of its own** — that's what lets the light
  through.
- **No negative z-index and no `mix-blend-mode`.** `backdrop-filter` creates a
  containing block and interacts badly with blend modes; a plain `z-index` stacking
  context does *not* create a backdrop root, which is precisely why `.app { z-index: 1 }`
  still lets glass panels sample the aura beneath it.
- **Never use the bare keyword `transparent` in a gradient.** It computes to
  `rgba(0,0,0,0)` and produces a gray dirty fade. Always an explicit zero-alpha rgba
  of the same hue (`--sheen-0`, and the end stops of every aura and canvas gradient).
- A grain layer at `--grain-opacity` sits below the content layer, so it adds material
  texture without ever touching text contrast.

