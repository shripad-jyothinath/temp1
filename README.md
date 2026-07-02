# Wobb Search — Influencer Discovery & Campaign Builder

A production-grade influencer search and campaign management platform built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS v4**, **Zustand**, and a **Node.js + Express** backend with **SQLite** persistence.

> **Live Demo:** _[Add your deployed URL here]_

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Architecture](#architecture)
- [Features](#features)
  - [UI/UX Redesign](#uiux-redesign)
  - [Search & Discovery](#search--discovery)
  - [Profile Detail View](#profile-detail-view)
  - [Campaign Builder](#campaign-builder)
  - [Authentication System](#authentication-system)
  - [Admin Control Panel](#admin-control-panel)
  - [Backend Server](#backend-server)
  - [Security Hardening](#security-hardening)
  - [Error Handling & Resilience](#error-handling--resilience)
  - [Performance Optimizations](#performance-optimizations)
  - [Code Quality](#code-quality)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Assumptions & Trade-offs](#assumptions--trade-offs)

---

## Overview

Wobb Search transforms a starter influencer search application into a fully functional, production-ready platform. The redesigned application allows marketing teams to discover creators across Instagram, YouTube, and TikTok — view detailed analytics, audience demographics, and top-performing content — and curate campaign shortlists with persistent storage across sessions.

The platform features a complete full-stack architecture with JWT authentication, SQLite-backed campaign persistence, an admin control panel, rate limiting, and security hardening.

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI framework with hooks and functional components |
| **TypeScript** | Full type safety across the entire codebase |
| **Vite 8** | Lightning-fast dev server and production bundler |
| **Tailwind CSS v4** | Utility-first styling with custom design system |
| **Zustand** | Lightweight state management with persistence middleware |
| **TanStack React Query** | Client-side data caching and fetch deduplication |
| **React Router v7** | Client-side routing with parameterized routes |
| **Sonner** | Toast notification system |
| **Lucide React** | Consistent iconography |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js + Express** | REST API server |
| **SQLite** | Embedded relational database for profiles, users, campaigns, and admin data |
| **bcrypt.js** | Password hashing with salted rounds |
| **JSON Web Tokens** | Stateless authentication for users and administrators |
| **Helmet** | HTTP security headers |
| **express-rate-limit** | Brute-force protection on auth endpoints |
| **Apify Client** | Influencer data scraping integration (configurable) |

---

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/vibe-coder-assignment.git
cd vibe-coder-assignment

# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

### Running Locally

```bash
# Terminal 1 — Start the backend server (port 5000)
cd server
npm run dev

# Terminal 2 — Start the frontend dev server (port 5173)
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to view the application.

---

## Architecture

```
┌──────────────────────────────────────────────────────┐
│                    Frontend (Vite + React)            │
│                                                      │
│  ┌─────────┐  ┌──────────────┐  ┌──────────────────┐│
│  │ Search  │  │ Profile      │  │ Admin Control    ││
│  │ Page    │  │ Detail Page  │  │ Panel            ││
│  └────┬────┘  └──────┬───────┘  └───────┬──────────┘│
│       │              │                  │            │
│  ┌────┴──────────────┴──────────────────┴──────┐     │
│  │        Zustand Store (persisted)            │     │
│  │  • Campaign selections                      │     │
│  │  • Auth state (JWT token, username)         │     │
│  └─────────────────────┬───────────────────────┘     │
│                        │                             │
│  ┌─────────────────────┴───────────────────────┐     │
│  │     Data Resolution Layer (api.ts)          │     │
│  │  1. Local mock JSON files                   │     │
│  │  2. Search index data                       │     │
│  │  3. Backend API                             │     │
│  └─────────────────────┬───────────────────────┘     │
└────────────────────────┼─────────────────────────────┘
                         │ HTTP (REST)
┌────────────────────────┼─────────────────────────────┐
│                  Backend (Express)                    │
│                        │                             │
│  ┌─────────────────────┴───────────────────────┐     │
│  │           Middleware Pipeline                │     │
│  │  • Helmet (security headers)                │     │
│  │  • CORS (origin validation)                 │     │
│  │  • Rate limiter (auth endpoints)            │     │
│  │  • JWT auth (user / admin)                  │     │
│  └─────────────────────┬───────────────────────┘     │
│                        │                             │
│  ┌─────────────────────┴───────────────────────┐     │
│  │              SQLite Database                 │     │
│  │  • profiles — scraper cache                 │     │
│  │  • users — auth credentials                 │     │
│  │  • campaigns — user selections              │     │
│  │  • admins — admin credentials               │     │
│  └─────────────────────────────────────────────┘     │
└──────────────────────────────────────────────────────┘
```

---

## Features

### UI/UX Redesign

The original starter UI was completely redesigned from scratch with a premium, modern design language:

- **Custom Design System** — A full CSS design system built on CSS custom properties with light/dark mode support, consistent spacing, and typography using the **Plus Jakarta Sans** font family.
- **Glassmorphism Components** — Cards, modals, and panels use a frosted-glass aesthetic with `backdrop-filter: blur()`, translucent backgrounds, and layered border effects.
- **Entrance Animations** — Every component enters the viewport with orchestrated animations (`slide-up`, `slide-down`, `scale-in`, `slide-in-right`) with staggered timing delays for list items.
- **Micro-interactions** — Hover effects on cards reveal gradient left-borders, metric cards emit subtle glow effects, profile avatars scale on hover, and the campaign counter animates on selection changes.
- **Dark Mode** — Full native dark mode support via `prefers-color-scheme`, with carefully tuned color palettes for both themes.
- **Platform-Specific Accents** — Instagram (pink gradient rings), YouTube (red rings), and TikTok (black rings) color-code profile avatars with platform badge overlays.
- **Responsive Layout** — Fully responsive grid system that adapts from mobile to desktop breakpoints, with optimized touch targets and readable typography at all sizes.
- **Custom Scrollbar Styling** — Styled scrollbars matching the design system's aesthetic.
- **Radial Gradient Background** — Subtle ambient color gradients on the page background for visual depth.

### Search & Discovery

- **Multi-Platform Filtering** — Toggle between Instagram, YouTube, and TikTok influencer databases with animated platform filter pills.
- **Real-Time Search** — Filter creators instantly by username or full name with case-insensitive matching.
- **Skeleton Loading States** — Animated placeholder cards displayed during data loading for perceived performance.
- **Paginated Results** — "Load More" button with progressive content loading (10 profiles at a time) to keep the UI responsive.
- **Apify Scraper Integration** — One-click scraper button to import new creator profiles from Instagram via the Apify platform API. Scraped profiles are cached in SQLite and merged with the default dataset.
- **Smart Data Merging** — The search page merges curated mock data (authoritative base) with database-cached scraped profiles, deduplicating by username to ensure consistent display.

### Profile Detail View

- **Rich Analytics Dashboard** — Displays followers, engagement rate, total posts, estimated engagements, average likes, average comments, and average views in metric cards with hover glow effects.
- **Audience Intelligence Panel** — Gender breakdown (visual progress bar), age distribution (bar chart), and geographic distribution (top countries with percentage bars).
- **Top Performing Content** — Grid of top posts with thumbnails, engagement metrics overlay on hover (views, likes, comments), captions, and publication dates.
- **Similar Creators** — Platform-aware recommendations with clickable navigation. Self-referencing profiles are automatically filtered out.
- **Three-Tier Data Resolution** — Profile details are resolved in priority order:
  1. **Local mock JSON files** — Rich, curated profile data for known creators
  2. **Search index data** — Builds accurate profiles from search metadata (real names, pictures, follower counts)
  3. **Backend API** — For genuinely new scraped profiles not in local data
- **Platform Query Propagation** — Platform context is passed through the detail API call and included in React Query cache keys for correct per-platform data isolation.

### Campaign Builder

- **Add / Remove from Campaign** — Toggle creators into a campaign shortlist directly from profile cards or the detail page. Duplicate additions are prevented at the store level.
- **Campaign Sidebar** — Persistent sidebar displaying:
  - Total estimated reach (sum of followers)
  - Average engagement rate across selected creators
  - Platform breakdown badges (Instagram, YouTube, TikTok counts)
  - Scrollable list of selected creators with remove-on-hover buttons
  - "Clear All" action to reset the campaign
- **Zustand State Management** — Campaign selections are managed via a Zustand store with `persist` middleware, replacing the original React Context implementation. State survives page refreshes via `localStorage`.
- **Optimistic Updates with Write-Through** — Adding/removing creators updates the UI instantly (optimistic), then writes through to the SQLite backend asynchronously for persistence across devices.
- **Session Sync** — On login, the user's campaign selections are fetched from the server and merged into the local store.

### Authentication System

- **Sign Up / Sign In Modal** — A glassmorphic authentication modal with username and password fields, error alerts, loading spinners, and toggle between sign-up and sign-in modes.
- **JWT-Based Authentication** — Stateless authentication using JSON Web Tokens with configurable expiry. Tokens are stored in the Zustand persistent store.
- **Bcrypt Password Hashing** — All user passwords are hashed with bcrypt (10 salt rounds) before storage.
- **Protected Campaign Routes** — Campaign API endpoints require a valid JWT bearer token in the Authorization header.
- **Header Auth State** — The global header displays the current user's username when authenticated, with a logout button. Unauthenticated users see a "Sign In" button.

### Admin Control Panel

- **Separate Admin Authentication** — Independent login form at `/admin` with its own JWT token scope and middleware validation.
- **Password Management** — Administrators can change the admin password directly from the dashboard, with minimum length validation.
- **Environment Configuration Manager** — Live `.env` file viewer and editor within the admin panel. Administrators can read and update server environment variables (JWT secrets, API tokens, etc.) without SSH access.
- **Auto-Seeding** — The SQLite `admins` table is automatically seeded with default credentials (`admin` / `admin1234`) on first boot if no admin exists.
- **Schema Migration** — On startup, the database automatically detects and migrates the legacy `hashed_username` schema to the current `username` schema, dropping and recreating the table if necessary.

### Backend Server

- **Express REST API** — Clean, modular controller architecture:
  - `GET /api/profiles/:username` — Profile detail retrieval with scraper cache
  - `GET /api/search` — Cached profile search with pagination
  - `POST /api/auth/signup` — User registration
  - `POST /api/auth/login` — User authentication
  - `POST /api/admin/login` — Admin authentication
  - `POST /api/admin/change-password` — Admin password update
  - `GET /api/admin/env` — Environment file reader
  - `POST /api/admin/env` — Environment file writer
  - `GET /api/campaign` — User campaign list
  - `POST /api/campaign/add` — Add influencer to campaign
  - `DELETE /api/campaign/remove/:user_id` — Remove influencer from campaign
  - `GET /health` — Server health check
- **SQLite Database** — Four tables (`profiles`, `users`, `campaigns`, `admins`) with proper foreign keys, unique constraints, and timestamps.
- **Apify Integration** — Pre-wired `apify-client` SDK for live scraper execution. Currently runs a simulated ingestion pipeline; to enable real scraping, uncomment the API call block and set `APIFY_TOKEN` in the `.env` file.
- **Cache TTL** — Scraped profiles are cached with timestamps. Stale entries (older than the configurable TTL) trigger re-scraping on the next request.
- **Hot Reload** — `npm run dev` uses `node --watch` for automatic server restart on file changes.

### Security Hardening

- **Helmet Middleware** — Sets strict HTTP security headers (Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, etc.).
- **CORS Configuration** — Dynamic origin validation. In development, allows `localhost:5173` and `localhost:5174`. In production, restricts to the configured `FRONTEND_URL`.
- **Rate Limiting** — Auth endpoints (`/api/auth/*`, `/api/admin/login`) are rate-limited to 20 requests per 15-minute window per IP to prevent brute-force attacks.
- **JWT Secret Validation** — The server refuses to start in production mode if `JWT_SECRET` is missing or set to the fallback default.
- **Dynamic JWT Secret Resolution** — All middleware and controllers resolve `process.env.JWT_SECRET` via a `getJwtSecret()` function at call time, ensuring runtime secret updates are immediately effective without server restart.
- **Single-Vector Password Verification** — Admin login performs a direct SQL lookup by plaintext username, followed by a single bcrypt comparison on the password only, eliminating a DoS vector from the original double-bcrypt implementation.

### Error Handling & Resilience

- **React Error Boundary** — A class-based error boundary wraps the entire application, catching uncaught runtime exceptions and rendering a styled fallback UI with error details and a reload button.
- **Toast Notifications** — All user-facing actions (login, signup, campaign changes, scraper results, errors) provide feedback via Sonner toast notifications with rich colors and close buttons.
- **Graceful Fallbacks** — If the backend is unreachable, the frontend gracefully degrades to local mock data without crashing.
- **Missing Data Guards** — Profile detail views safely handle missing metadata fields (audience demographics, geo data, posts) with optional chaining and conditional rendering.

### Performance Optimizations

- **TanStack React Query** — Profile details are cached client-side with React Query, preventing redundant network requests. Cache keys include username and platform for proper isolation.
- **`useCallback` Memoization** — Data-fetching functions in `SearchPage` and `AdminPage` are wrapped in `useCallback` with correct dependency arrays to prevent unnecessary re-renders.
- **Lazy Loading** — Profile images use the `loading="lazy"` attribute for deferred off-screen image loading.
- **Code Splitting** — Vite automatically code-splits per-route components and large JSON data files into separate chunks.
- **Staggered Animations** — CSS-only animations with `animation-delay` classes eliminate JavaScript animation overhead.
- **Zustand Selective Subscriptions** — Components subscribe to specific store slices rather than the entire state, minimizing re-render scope.

### Code Quality

- **Zero Lint Errors** — The entire codebase passes `npm run lint` (ESLint with `react-hooks` and `react-refresh` plugins) with zero errors and zero warnings.
- **Zero TypeScript Errors** — Full `tsc -b` compilation passes with strict type checking. No `any` type assertions remain.
- **Proper Hook Dependencies** — All `useEffect` and `useCallback` hooks have correct, exhaustive dependency arrays.
- **Modular Architecture** — Clear separation between pages, components, services, stores, types, and utilities.
- **Semantic HTML** — Proper heading hierarchy, semantic elements, and accessible interactive controls.

---

## Project Structure

```
vibe-coder-assignment/
├── public/                     # Static assets
├── src/
│   ├── assets/data/
│   │   ├── search/             # Platform search indices (10 profiles each)
│   │   │   ├── instagram.json
│   │   │   ├── youtube.json
│   │   │   └── tiktok.json
│   │   └── profiles/           # Detailed profile mock data
│   │       ├── cristiano.json
│   │       ├── khaby.lame.json
│   │       ├── mrbeast.json
│   │       ├── MrBeast6000.json
│   │       └── tseries.json
│   ├── components/
│   │   ├── AuthModal.tsx       # Sign in / sign up modal
│   │   ├── CampaignSidebar.tsx # Campaign builder sidebar
│   │   ├── ErrorBoundary.tsx   # Global error boundary
│   │   ├── Layout.tsx          # App shell with header and footer
│   │   ├── PlatformFilter.tsx  # Platform toggle pills
│   │   ├── ProfileCard.tsx     # Search result card
│   │   ├── ProfileList.tsx     # Profile card list container
│   │   ├── SearchBar.tsx       # Search input component
│   │   └── VerifiedBadge.tsx   # Verified checkmark badge
│   ├── pages/
│   │   ├── SearchPage.tsx      # Home / search page
│   │   ├── ProfileDetailPage.tsx # Creator analytics page
│   │   └── AdminPage.tsx       # Admin control panel
│   ├── services/
│   │   └── api.ts              # Data resolution layer
│   ├── store/
│   │   └── useInfluencerStore.ts # Zustand state management
│   ├── types/
│   │   └── index.ts            # TypeScript type definitions
│   ├── utils/
│   │   ├── dataHelpers.ts      # Platform data extraction
│   │   ├── formatters.ts       # Number formatting utilities
│   │   └── profileLoader.ts    # Dynamic JSON file loader
│   ├── App.tsx                 # Root component with routing
│   ├── main.tsx                # Application entry point
│   └── index.css               # Design system and animations
├── server/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── adminController.cjs    # Admin auth and config management
│   │   │   ├── authController.cjs     # User signup and login
│   │   │   ├── campaignController.cjs # Campaign CRUD operations
│   │   │   └── profileController.cjs  # Profile detail and search
│   │   ├── middleware/
│   │   │   ├── adminMiddleware.cjs    # Admin JWT verification
│   │   │   └── authMiddleware.cjs     # User JWT verification
│   │   ├── db.cjs                     # SQLite initialization and migrations
│   │   └── server.cjs                 # Express app configuration
│   ├── database.sqlite                # SQLite database file
│   ├── .env                           # Server environment variables
│   └── package.json
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Environment Variables

### Frontend (`.env` or Vite environment)

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000` |

### Backend (`server/.env`)

| Variable | Description | Default |
|---|---|---|
| `PORT` | Server port | `5000` |
| `JWT_SECRET` | Secret key for JWT signing | `wobb_fallback_jwt_secret_key` |
| `APIFY_TOKEN` | Apify API token for live scraping | _(disabled)_ |
| `SQLITE_DB_PATH` | Path to SQLite database file | `./database.sqlite` |
| `NODE_ENV` | Runtime environment | `development` |
| `FRONTEND_URL` | Allowed CORS origin (production) | — |

---

## Scripts

### Frontend

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | TypeScript compilation + production bundle |
| `npm run lint` | Run ESLint across the entire codebase |
| `npm run preview` | Preview the production build locally |

### Backend

| Command | Description |
|---|---|
| `npm run dev` | Start Express server with file watching |
| `npm start` | Start Express server (production) |

---

## Assumptions & Trade-offs

1. **Apify Scraper Simulation** — The Apify scraper integration is fully wired but the actual API call is commented out to avoid consuming API credits during development and review. To enable live scraping, uncomment the API block in `profileController.cjs` and set `APIFY_TOKEN` in the server `.env` file.

2. **Data Resolution Priority** — Local mock files take precedence over backend data for the default creator profiles. This ensures the curated, data-rich profiles (with audience demographics, top posts, and similar creators) are always displayed correctly, while genuinely new scraped profiles are served from the backend.

3. **SQLite over PostgreSQL** — SQLite was chosen for zero-configuration deployment. For production at scale, the database layer can be swapped to PostgreSQL with minimal changes to the query layer.

4. **JWT in Local Storage** — Auth tokens are persisted via Zustand's localStorage middleware. For production environments handling sensitive data, `httpOnly` cookies with CSRF protection would be more appropriate.

5. **Admin Panel ESLint Suppress** — The `react-hooks/set-state-in-effect` rule is suppressed in two `useEffect` blocks that intentionally call async data-loading functions. These are valid data-fetching patterns (not synchronous state cascades) and the suppress comments document the reasoning.

6. **No Unit Tests** — Given the time constraints, the focus was placed on delivering a complete, production-quality feature set with clean code. The architecture is modular and testable — unit tests can be added with Vitest and React Testing Library.

---

**Built with care for the Wobb Frontend Assignment.**
