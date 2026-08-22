# GlobeTrotter: 2-Frontend Developer Phased Implementation Plan

This implementation plan coordinates **2 Frontend Developers** (Dev A & Dev B) to build the complete **GlobeTrotter** travel platform with live backend API support and **zero hardcoded data**.

---

## Phase Breakdown for 2 Frontend Developers

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                               PHASE 1: Core App & Discovery                             │
│                                                                                         │
│   👨‍💻 Dev A: Auth, Profile & Marketing        👨‍💻 Dev B: App Shell, Dashboard & Trips   │
│   ──────────────────────────────────        ─────────────────────────────────────────   │
│   • Landing / Marketing Page                • Navigation Sidebar & Header Shell         │
│   • Login & Signup Flow with Validation     • Dynamic Dashboard with Real-Time Stats    │
│   • Profile & Settings / Preferences        • My Trips List with Status Filter & Search │
│   • Shared Contracts (Auth, Profile)        • Trip Creation & Edit Modal                │
│                                                                                         │
│   ⚙️ Backend Support: Auth API (login/signup), Profile API, Dashboard API, Trip CRUD    │
└───────────────────────────────────────────┬─────────────────────────────────────────────┘
                                            │
                                            ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                           PHASE 2: Itinerary Builder Engine                             │
│                                                                                         │
│   👨‍💻 Dev A: Discovery Drawers & Catalogs   👨‍💻 Dev B: Itinerary Builder Core         │
│   ───────────────────────────────────────   ─────────────────────────────────────────   │
│   • City Search & Filter Drawer             • Multi-City Stops List & Reordering        │
│   • Activity Search & Category Drawer       • Day-by-Day Activity Schedule Panel        │
│   • Destination Exploration Screen          • Planned Activity Edit & Conflict Warning  │
│                                             • Live Reactive Budget Counter              │
│                                                                                         │
│   ⚙️ Backend Support: City & Activity Catalog API, Stops API, Planned Activity API      │
└───────────────────────────────────────────┬─────────────────────────────────────────────┘
                                            │
                                            ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                      PHASE 3: Visualizations, Budget & Sharing                          │
│                                                                                         │
│   👨‍💻 Dev A: Budget & Expense Engine        👨‍💻 Dev B: Visualizations & Public Share  │
│   ──────────────────────────────────        ─────────────────────────────────────────   │
│   • Budget Breakdown & Target Health        • Interactive Calendar Month/Day Grid       │
│   • Expense Category Distribution Bars      • Chronological Transit Timeline View       │
│   • Add/Edit/Delete Expense Modal           • Public Share Page (/share/:slug)          │
│                                             • "Copy Trip to My Account" Duplication     │
│                                                                                         │
│   ⚙️ Backend Support: Budget Engine API, Public Share Serializer, Deep-Copy Endpoint    │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1 Detailed Deliverables

### 👨‍💻 Dev A Track:

1. **Shared Contracts & Zod Schemas**:
   - `packages/shared/src/config/api-routes.ts`: Auth, Profile, Dashboard, Trips endpoints.
   - `packages/shared/src/config/routes.ts`: UI paths.
   - `packages/shared/src/schemas/auth.ts`: Login, Signup, AuthUser, AuthSession schemas.
   - `packages/shared/src/schemas/trip.ts`: Trip create, update, detail schemas.
   - `packages/shared/src/schemas/city.ts`: City & Activity schemas.
2. **Landing / Marketing Page (`/`)**:
   - High-converting hero banner, interactive travel preview, world destinations showcase, "Start Planning" CTA.
3. **Authentication Screen (`/auth/login`)**:
   - Tabbed Login & Signup with validation, password visibility toggle, error toasts, demo account auto-fill.
4. **Settings & Profile (`/app/settings`)**:
   - Profile update form (name, email, preferred currency, language), saved destinations list.

### 👨‍💻 Dev B Track:

1. **App Shell & Modern Layout**:
   - Responsive Glassmorphism Sidebar, Top Header with user status, notification indicators, quick actions.
2. **Dynamic Dashboard (`/app`)**:
   - Connected to `/api/v1/dashboard/summary` with zero hardcoded numbers.
   - Upcoming Trip Countdown Hero Card.
   - Live metrics (Total Trips, Destinations Visited, Days Planned, Active Budget).
   - "Explore Popular Cities" quick-card carousel with instant "Plan Trip to City" action.
3. **My Trips Page (`/app/trips`)**:
   - Filter by status (All, Upcoming, Ongoing, Past), search query input.
   - Rich trip cards with cover images, destination tags, date badges, budget preview.
4. **Trip Create/Edit Modal**:
   - Modal with name, destination suggestions, date pickers, cover image presets, and live API persistence.

### ⚙️ Backend Foundation (Live API Data):

1. **Database & Memory Store**:
   - Prisma models and seeded dataset containing 12+ iconic world cities (Paris, Tokyo, Rome, New York, London, Barcelona, Kyoto, etc.) and 60+ curated activities.
2. **API Modules**:
   - `/api/v1/auth`: login, signup, current user.
   - `/api/v1/dashboard/summary`: dynamic metrics computed per user.
   - `/api/v1/trips`: full CRUD with ownership scoping.
   - `/api/v1/cities`: search & popular destinations catalog.
