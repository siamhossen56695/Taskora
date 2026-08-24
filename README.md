# Taskora — a calm daily to-do

A minimal, motivating to-do app for one day at a time. Plan your **Today**, look
**Upcoming**, and review what's **Completed** — with priorities, due dates and
times, recurring tasks, notes, search, light/dark mode, and a progress ring that
fills as you finish the day. Everything saves to your browser; there's no account
and no backend.

Built with **React + Vite**. Zero runtime dependencies beyond React itself —
icons are inline SVG, animations are pure CSS, dates use the native `Date`.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Then open the URL Vite prints (default http://localhost:5173).

To build for production:

```bash
npm run build
```

```bash
npm run preview
```

> **Note:** I couldn't start the dev server for you in this session — the
> environment blocks network access to the npm registry, so `npm install` has to
> run on your machine. Everything is written and cross-checked; if anything trips
> on first run, paste me the error and I'll fix it.

## Features

- **Add, edit, complete, delete** — click a task to edit; the circle to complete;
  delete asks for a quick inline confirm.
- **Three views** — Today (includes anything overdue), Upcoming, Completed.
- **Priorities** — Low / Medium / High, each with its own color on the card's
  left bar and chip.
- **Scheduling** — due date, optional time, and repeat (daily, weekdays, weekly,
  monthly). Completing a repeating task logs it as done and rolls it to the next
  occurrence.
- **Daily progress ring** — shows how much of today's plate is done; turns green
  and celebrates at 100%.
- **Search & filter** — search titles and notes; filter by priority from the
  sidebar.
- **The aura** — a soft pool of light follows your cursor behind the interface and
  blurs through the glass panels; task cards catch it as you move across them.
  Skipped on touch devices and when `prefers-reduced-motion` is set.
- **Light & dark mode** — respects your system setting on first visit, then
  remembers your choice.
- **Encouraging empty states** and friendly starter tasks on first run.
- **Responsive** — sidebar on desktop, bottom tab bar + floating add button on
  mobile, and the task editor becomes a bottom sheet on small screens.
- **Accessible** — keyboard focus rings, ARIA labels, `role="checkbox"` toggles,
  and `prefers-reduced-motion` honored.

## Project structure

```
index.html            Fonts, theme <meta>, pre-paint theme script (no flash)
vite.config.js
src/
  main.jsx            Entry — mounts <App/>, imports styles.css
  App.jsx             Shell: aura + sidebar + topbar + content + modal
  styles.css          Design tokens, glass surfaces, priority colors, motion
  context/
    AppContext.jsx    Tasks reducer + view/search/filter/editor state, actions
  hooks/
    useTheme.js       Light/dark, synced to <html data-theme> and localStorage
  lib/
    date.js           YMD helpers, recurrence, formatting
    tasks.js          Task model, sorting, grouping, filtering, progress
    storage.js        localStorage load/save + first-run seed data
  components/
    Aura, Sidebar, Topbar, SearchBar, ThemeToggle, PriorityFilter,
    ProgressHero, ProgressRing, TaskList, TaskCard, EmptyState,
    MobileTabBar, TaskModal, Icon
```

## Data & privacy

Tasks live in `localStorage` under `taskora.tasks.v1`; your theme under
`taskora.theme`. Tasks saved under the app's previous keys (`today.*`) are
migrated across automatically on first load, so the rename doesn't cost you
anything. Clearing site data resets the app to its starter tasks.

## Design notes

The name is the concept: **Task + aura**. A cool neutral canvas, soft glass
surfaces, a monochrome structure, and color reserved strictly for meaning —
priority and progress. The boldness is spent in exactly one place, the aura,
which is why everything around it stays quiet.

Two layers chase the cursor at different rates, so the wide halo trails the
bright core and the light reads as having weight instead of being glued to the
pointer. It runs outside React entirely: no state, no re-renders — a `rAF` loop
writes two custom properties that feed a `transform`, and it parks itself once
the light catches up. See [design/design-spec.md](design/design-spec.md) for the
full system.
