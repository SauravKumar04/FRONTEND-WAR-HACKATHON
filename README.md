<div align="center">

# Orbit Finance

### Give every rupee a purpose.

A local-first personal finance workspace that turns accounts, budgets, shared
expenses, analytics, and savings goals into one calm visual system.

[![React](https://img.shields.io/badge/React-19-171a1d?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-171a1d?style=flat-square&logo=typescript&logoColor=4f8cff)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-171a1d?style=flat-square&logo=vite&logoColor=ffd166)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-171a1d?style=flat-square&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Local First](https://img.shields.io/badge/Data-Local_First-d7ff64?style=flat-square)](#privacy-by-design)

</div>

---

## The idea

Most finance tools present money as rows in a spreadsheet. Orbit Finance treats
it as a connected system.

Income sits at the centre. Accounts, categories, goals, upcoming payments, and
shared expenses move around it as understandable financial decisions. The
result is a complete frontend product that feels analytical without becoming
clinical—and expressive without becoming distracting.

## Product highlights

| Workspace | What it helps you do |
| --- | --- |
| **Overview** | Understand net balance, cash flow, savings, health, budgets, upcoming payments, and shared balances at a glance. |
| **Accounts** | Review six simulated accounts, hide balances, inspect trends, and perform local transfers. |
| **Budget Studio** | Allocate monthly income through an interactive financial orbit, sliders, amount controls, undo, and local saving. |
| **Transactions** | Search, filter, inspect, add, and export transaction history as CSV. |
| **Shared** | Track group spending, member balances, and deterministic simplified settlements. |
| **Analytics** | Explore cash flow, category share, spending rhythm, and an explainable health score. |
| **Goals** | Track progress, monthly contributions, deadlines, and whether each goal is on schedule. |
| **Settings** | Control themes, budget rules, notifications, exports, imports, and local workspace data. |

## Signature experience

The Budget Studio is the heart of Orbit Finance.

- Monthly income stays visible at the centre of the orbit.
- Categories communicate allocation, usage, and warning states without relying
  on colour alone.
- Every visual control has a direct numeric alternative.
- Changes update totals immediately and can be undone.
- Deterministic guidance explains why a suggested money shift matters.

## Interaction system

- Responsive desktop sidebar and purpose-built mobile bottom navigation
- Global command palette with `Ctrl/Cmd + K`
- Direct shortcuts for budgets, splits, goals, and new transactions
- Persistent premium light and dark themes
- Accessible dialogs, controls, focus states, and semantic landmarks
- Reduced-motion support through `prefers-reduced-motion`
- Responsive finance visualisations that remain readable from 360 px upward
- Local feedback through toasts, notifications, success states, and undo paths

## Technology

- **React 19** for the component and state model
- **TypeScript** with strict type checking
- **Vite 8** for development and production builds
- **Tailwind CSS 4** alongside a custom token-driven CSS design system
- **Framer Motion** for restrained interface transitions
- **Lucide React** for a consistent, accessible icon language
- **Browser APIs** for history, local preferences, CSV export, and local data

No backend, database, authentication service, or runtime financial API is
required.

## Getting started

### Requirements

- Node.js 20 or newer
- npm 10 or newer

### Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### Create a production build

```bash
npm run build
```

The production-ready static application is generated in `dist/`.

Run `npm run typecheck` for strict TypeScript validation.

## Application routes

```text
/               Product entry and workspace selection
/dashboard      Financial command centre
/accounts       Simulated account management
/budget         Visual Budget Studio
/transactions   Transaction explorer
/split          Shared-expense workspace
/analytics      Financial visualisations
/goals          Savings-goal tracking
/settings       Preferences and local data controls
```

## Project structure

```text
orbit-finance/
├── src/
│   ├── data/
│   │   └── financeData.ts        # Typed, internally consistent demo data
│   ├── lib/
│   │   └── finance.ts            # Currency, date, and settlement utilities
│   ├── styles/
│   │   └── globals.css           # Tokens, components, themes, breakpoints
│   ├── App.tsx                   # Product shell, routes, and interactions
│   └── main.tsx                  # Browser entry point
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json                   # SPA routing and Vercel build settings
└── vite.config.ts
```

## Design system

Orbit Finance uses a token-led visual system rather than a generic component
theme.

- Graphite and warm off-white foundations
- A controlled citrus accent for decisions and momentum
- Category colour only where it carries financial meaning
- Fine borders, layered surfaces, and limited shadow depth
- Editorial type scale with compact, data-dense supporting text
- Motion timings tuned for feedback rather than decoration
- Independent dark and light palettes instead of simple colour inversion

## Privacy by design

Orbit Finance is an honest frontend demonstration:

- Demo financial data stays in the browser.
- No real bank connection is made.
- No financial information is sent to an application server.
- Uploaded or imported content is intended to remain local.
- Clearing browser storage removes the local workspace.

The financial-health score is an explainable local estimate, not professional
financial advice.

## Accessibility and responsive behaviour

The interface is designed toward WCAG 2.1 AA expectations with semantic HTML,
visible focus treatment, keyboard-operable controls, non-colour status cues,
screen-reader labels, reduced-motion support, and touch targets sized for mobile
use.

Layouts are intentionally composed for 360, 390, 430, 768, 1024, 1280, and
1440 px viewports. Tables become compact records, drawers become mobile sheets,
and the allocation orbit keeps direct-input alternatives on every screen size.

---

<div align="center">

**Orbit Finance** · A premium frontend finance experience built around clarity.

</div>
