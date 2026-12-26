# earthly.

**A socio-connecting platform for environmental awareness, community building and real-world action.**

> Don't just make people aware of environmental problems. Give them a community and opportunities to actively do something about them.

EARTHLY helps people **Connect** (profiles, interests, communities), **Discover** (local plantation drives, cleanups, nature and heritage walks, workshops) and **Participate** (register, organise, and build a record of what they actually did).

This README is the team's shared guide to **how the project works**: every page, every tab, how data flows, and where the project is heading. Please read it before you start working on any part.

---

## Table of contents

1. [Quick start](#1-quick-start)
2. [Current status: what exists and what doesn't](#2-current-status-what-exists-and-what-doesnt)
3. [Tech stack](#3-tech-stack)
4. [Folder structure](#4-folder-structure)
5. [System architecture (current prototype)](#5-system-architecture-current-prototype)
6. [Routing map](#6-routing-map)
7. [Global layout: the frame around every page](#7-global-layout-the-frame-around-every-page)
8. [Page-by-page guide](#8-page-by-page-guide)
9. [State and actions (AppContext)](#9-state-and-actions-appcontext)
10. [Data model](#10-data-model)
11. [Key user flows](#11-key-user-flows)
12. [Target architecture (with backend)](#12-target-architecture-with-backend)
13. [Known gaps in the prototype](#13-known-gaps-in-the-prototype)
14. [Design system and motion](#14-design-system-and-motion)
15. [How to contribute](#15-how-to-contribute)

---

## 1. Quick start

**Prerequisite:** [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install        # install dependencies (first time only)
npm run dev        # start the dev server
```

Open **http://localhost:3000**. The page reloads automatically when you save a file.

| Command | What it does |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | TypeScript type-check (`tsc --noEmit`) — run before every commit |

> No `.env` file is needed right now. `.env.example` and the `@google/genai` / `express` dependencies are leftovers from the Google AI Studio template and are **not used** by the app.

---

## 2. Current status: what exists and what doesn't

| Layer | Status |
|---|---|
| Frontend UI (11 pages, layout, components, animations) | ✅ Built (prototype) |
| Data | ⚠️ **Mock data only**: seed files in `src/data/`, saved to the browser's `localStorage` |
| Login / sign-up / real users | ❌ Not built. Everyone is logged in as one demo user (`CURRENT_USER_ID = 'u1'`) |
| Backend server, database, API | ❌ Not built (see [§12](#12-target-architecture-with-backend) for the plan) |
| Image upload | ❌ Image fields take a URL; there's no real upload yet |

Changes you make while clicking around (joining, registering, posting) **persist only in your own browser**. Use **Settings → Reset prototype data** to get back to the original sample data.

---

## 3. Tech stack

| Concern | Technology | Why |
|---|---|---|
| UI library | **React 19** + **TypeScript** | Component model, type safety, huge ecosystem |
| Build tool / dev server | **Vite** | Very fast startup and hot reload |
| Styling | **Tailwind CSS v4** + CSS variables in `src/index.css` | Utility classes; light/dark theme tokens |
| Routing | **react-router-dom v7** | URL-based pages (`/events/:id`, …) |
| Animation | **motion** (`motion/react`, formerly Framer Motion) + CSS keyframes | Page transitions, scroll reveals, sliding nav pill, marquees |
| Icons | **lucide-react** | Consistent, tree-shakeable icon set |
| State | **React Context** (`src/context/AppContext.tsx`) + `localStorage` | Simple global state for the prototype |

---

## 4. Folder structure

```
EARTHLY/
├── index.html                  # HTML shell, fonts (Bricolage Grotesque, Manrope), meta tags
├── vite.config.ts              # Vite + React + Tailwind plugins
├── package.json
└── src/
    ├── main.tsx                # Entry point: mounts <App/> into #root
    ├── App.tsx                 # AppProvider + Router + all routes + global modal & toasts
    ├── index.css               # Theme tokens (light/dark), animation keyframes, utility classes
    ├── types/index.ts          # All shared TypeScript types (User, Community, Event, Post…)
    ├── context/
    │   └── AppContext.tsx      # Global state + every action (join, register, post…)
    ├── data/                   # Seed / mock data — replaced by the API later
    │   ├── users.ts            # INITIAL_USERS, CURRENT_USER_ID
    │   ├── communities.ts
    │   ├── events.ts
    │   ├── posts.ts
    │   ├── notifications.ts
    │   └── assets.ts           # Image paths
    ├── assets/images/          # Event & hero photos
    ├── pages/                  # One file per route (see §8)
    └── components/
        ├── layout/             # The frame around pages
        │   ├── AppShell.tsx            # Wraps every logged-in page
        │   ├── TopNavbar.tsx           # Floating top navigation bar
        │   ├── UpcomingEventsTicker.tsx# Auto-scrolling upcoming events strip
        │   ├── RightSidebar.tsx        # Suggestions column (wide screens)
        │   └── MobileNavbar.tsx        # Floating bottom tab bar (phones)
        ├── common/             # Generic building blocks
        │   ├── Button, Avatar, Modal, SearchBar, EmptyState
        │   ├── MediaCover      # Image with generated-artwork fallback
        │   ├── Marquee         # Infinite horizontal scroller
        │   ├── BrandWordmark   # "earthly." logo
        │   └── ToastContainer  # Pop-up confirmations
        ├── events/             # EventCard, EventFormModal (create event)
        ├── communities/        # CommunityCard
        ├── feed/               # CreatePost, PostCard
        └── profile/            # EditProfileModal
```

**Rule of thumb:** `pages/` decides *what* is on a screen; `components/` decides *how* a piece looks; `context/` decides *what happens* when the user does something.

---

## 5. System architecture (current prototype)

```mermaid
flowchart TD
    subgraph Browser
        main[main.tsx] --> App[App.tsx]
        App --> Provider["AppProvider<br/>context/AppContext.tsx"]
        Provider --> Router[BrowserRouter + Routes]
        Router --> Landing["LandingPage ( / )"]
        Router --> Shell["AppShell<br/>TopNavbar · Ticker · RightSidebar · MobileNav"]
        Shell --> Pages[Home · Explore · Events · EventDetails<br/>Communities · CommunityDetails<br/>Profile · Notifications · Settings]
        Router --> Global["EventFormModal + ToastContainer<br/>rendered once, on top of every page"]

        Seed[("src/data/*.ts<br/>seed data")] -->|first load| Provider
        Provider <-->|save on every change| LS[("localStorage<br/>earthly_prototype_state_v1")]

        Pages -->|"useApp() reads state"| Provider
        Pages -->|"call actions: toggleRegisterEvent(), createPost()…"| Provider
        Provider -->|"new state → React re-renders"| Pages
    end
```

### How data moves (the one idea to understand)

1. On first load, `AppProvider` reads the saved state from `localStorage`. If there isn't any, it uses the seed data in `src/data/`.
2. Any component can call `const { events, toggleRegisterEvent } = useApp();`.
3. When the user clicks something, the component calls an **action** (for example `toggleRegisterEvent(id)`).
4. The action updates the single `state` object and may also add a **notification** and show a **toast**.
5. React re-renders every component that uses that data, and the new state is saved to `localStorage`.

Components **never** modify data directly. They always go through an action in `AppContext`. Keeping that rule makes the backend switch easy: later, each action will call the API instead of updating local state (see [§12](#12-target-architecture-with-backend)).

---

## 6. Routing map

Defined in `src/App.tsx`.

| URL | Page file | Uses AppShell? | Right sidebar? | Purpose |
|---|---|---|---|---|
| `/` | `LandingPage.tsx` | No (logo + theme button only) | – | Public landing page |
| `/auth` | `AuthPage.tsx` | No | – | Log in / sign up with email and password (prototype: no backend yet) |
| `/home` | `HomePage.tsx` | ✅ | ✅ | Personal feed + post composer |
| `/explore` | `ExplorePage.tsx` | ✅ | ✅ | Search across communities, people, events (`?q=` in URL) |
| `/events` | `EventsPage.tsx` | ✅ (ticker hidden) | – | Browse & filter all events |
| `/events/:id` | `EventDetailsPage.tsx` | ✅ | – | One event: details, attendees, register |
| `/communities` | `CommunitiesPage.tsx` | ✅ | – | Browse & filter communities |
| `/communities/:id` | `CommunityDetailsPage.tsx` | ✅ | – | One community: feed, events, members |
| `/profile` | `ProfilePage.tsx` | ✅ | ✅ | Your own profile |
| `/profile/:username` | `ProfilePage.tsx` | ✅ | ✅ | Someone else's profile |
| `/notifications` | `NotificationsPage.tsx` | ✅ | ✅ | Activity & reminders |
| `/settings` | `SettingsPage.tsx` | ✅ | – | Theme, notification and privacy preferences |
| anything else | – | – | – | Redirects to `/home` |

```mermaid
flowchart LR
    L["/ Landing"] -->|Get started| A["/auth"]
    A -->|Log in / Sign up| H["/home"]
    H <--> X["/explore"]
    H <--> E
    H <--> C
    E --> ED["/events/:id"]
    C --> CD["/communities/:id"]
    CD --> ED
    ED -->|organiser / attendee| P["/profile/:username"]
    CD -->|member| P
    H -->|post author| P
    N["/notifications"] -->|click item| ED
    N --> CD
    N --> P
    TOP{{Top navbar}} -.-> H & X & E & C & N
    TOP -.->|avatar menu| ME["/profile"] & S["/settings"] & L
```

---

## 7. Global layout: the frame around every page

Every logged-in page is wrapped in `<AppShell>`:

```
┌───────────────────────────────────────────────────────────────┐
│ TopNavbar (sticky, glass)                                     │
│ earthly.   [Home][Explore][Events][Communities]   +Create 🔔 AM▾│
├───────────────────────────────────────────────────────────────┤
│ ● Upcoming Events → │ 13 Dec Lake Cleanup · 19 Dec Tree Drive… │  ← auto-scrolls, pauses on hover
├──────────────────────────────────────────────┬────────────────┤
│                                              │ RightSidebar   │
│   <main> — the page content                  │ (xl screens,   │
│   (fades/slides in on every route change)    │  only if page  │
│                                              │  asks for it)  │
└──────────────────────────────────────────────┴────────────────┘
          [ Home | Explore | Events | Groups | Profile ]   ← MobileBottomNav (phones only)
```

| Piece | File | What it does |
|---|---|---|
| **TopNavbar** | `layout/TopNavbar.tsx` | Main navigation. Includes the **theme button** (Nature / Animal / Aqua). The active tab has a pill that slides (`motion` `layoutId`). **+ Create Event** opens the global event modal. The bell shows the unread count and links to `/notifications`. The avatar menu has Profile, Settings and Overview (`/`). The tab links are hidden below the `md` breakpoint (phones use the bottom bar). |
| **UpcomingEventsTicker** | `layout/UpcomingEventsTicker.tsx` | The 8 soonest events, sorted by date, in an endless scrolling strip. Shows "N spots left" when 15 or fewer remain. Clicking an event opens its detail page; clicking the label opens `/events`. Hidden on `/events`. |
| **RightSidebar** | `layout/RightSidebar.tsx` | Only on pages that pass `showRightSidebar` (Home, Explore, Profile, Notifications), and only on very wide screens. Contains *Suggested Communities* (Join), *People to Connect With* (Connect) and *Trending Locally* (links to `/explore?q=…`). |
| **MobileBottomNav** | `layout/MobileNavbar.tsx` | Floating tab bar on phones with a sliding active pill. |
| **EventFormModal** | `events/EventFormModal.tsx` | Rendered once in `App.tsx`. Opens anywhere via `setCreateEventOpen(true)`. |
| **ToastContainer** | `common/ToastContainer.tsx` | Shows the short confirmation messages that actions send through `showToast()`. At most 3 at a time; each disappears after about 3.4 seconds. |

---

## 8. Page-by-page guide

Each page below lists its **purpose**, the **sections and tabs** on it, the **data it reads**, the **actions it can trigger** and **where it links to**.

### 8.1 Landing page — `/` (`LandingPage.tsx`)
**Purpose:** explain EARTHLY in 5 seconds and send the visitor to sign up. It deliberately doesn't list events or communities.

| Section | Behaviour |
|---|---|
| Header | **No navbar.** Only the `earthly.` logo (top left) and, in the top-right corner level with the logo, the spinning circular badge, which **is the theme button** (`<ThemeSwitcher variant="badge" />`). Clicking it opens the theme menu below it; its centre icon and circling text change with the theme. On this page, clicking the logo **scrolls smoothly back to the top**. Inside the app, the logo goes to `/home`. |
| Hero | All-caps headline with a rotating phrase (solid theme colour) that changes per theme, then a large **CARE ABOUT THE PLANET? LET'S MEET!** tagline with a highlighter underline. **Get started** is the only button, and it opens `/auth`. |
| Impact map (`components/landing/ImpactMap.tsx`) | Replaces the hero photo and sits **directly on the page background** (no card, no text above or below). A large **Why EARTHLY?** types itself out with a blinking caret on the background (about 2 s), then the map **fades in from the bottom edge to the top** and the pins arrive after it. The hero text on the left stays hidden until the pins start (`onPinsStart`), then rises in from below, so the map is always the first thing visitors see. The land is **one even style per theme**: **Nature** is one even green with layered, darker pine-forest silhouettes, **Aqua** is a blue watercolour wash, **Animal** is embossed tan leather with country borders. **Blinking pins** mark the facts; hovering (or tapping / tabbing to) a pin floats a card up from below the pin with one complete fact (figure, what it means, year, source), opening away from screen edges. Pins are spaced so cards never overlap. Six pins per theme: Nature (forest loss, fires: Global Forest Watch / WRI, Natural Resources Canada, WWF), Animal (WWF Living Planet Report, IUCN elephants, India tiger census, Australian fires, vaquita survey, European birds), Aqua (AIMS Great Barrier Reef, NOAA bleaching and dead zone, Pacific garbage patch, Aral Sea, FAO fisheries). All figures live in `PINS` in that file. Built with `d3-geo` (Miller projection), `topojson-client` and `world-atlas`, plus SVG filters for the textures. |
| Activity marquee | A straight band of themed activity words, scrolling endlessly. |
| Stats | 4 cards that count up when scrolled into view. ⚠️ These are placeholder numbers. Stats and How it works share one screen-height block, so both fit in a single view. |
| How it works (`#how`) | Left: **FROM SCROLLING, / TO SHOWING UP.** on two lines. Right: a 2×2 grid — **1 Discover**, **2 Connect** on top; **4 Make it count** under 1 and **3 Participate** under 2. Each card has a giant watermark number with its title on top. A line draws 1 → 2 → 3 → 4, and a dashed arrow from 4 back to 1 shows the loop. The cards' colour fill is **tied to scrolling**: each card fills during its own quarter of the scroll range, in flow order and from its own direction (1 and 2 from the left, 3 from the top, 4 from the right). Scrolling back up empties them in reverse. The grid's width is capped by the screen height so it never overflows the view. |
| Footer | Contact, Privacy, Terms and social links (each shows an "upcoming launch" toast), plus a large `earthly.` wordmark whose letters rise in, and which fills from hollow outline to a moving theme gradient as the footer scrolls into view. |

**Cursor effects** (`components/common/CursorEffects.tsx`, on the landing and auth pages): a smooth, tapered trail that glides after the cursor in every theme, plus a theme extra:
- **Nature:** leaves burst out where you click.
- **Animal:** paw prints follow the cursor and fade slowly.
- **Aqua:** clicking empty background (not text, images or buttons) drops water: a train of light crests and darker troughs spreads out, slowing and fading with distance, followed by a weaker rebound wave. A few splash droplets arc up and make small ripples where they land.

The effects are drawn on a single canvas that sits **behind** the page content (content sections use `relative z-10`), so they never cover text, images or buttons, and never block clicks. They're off for touch trails and for users who prefer reduced motion.

### 8.1b Auth — `/auth` (`AuthPage.tsx`)
- **Log in / Sign up toggle.** Sign up adds a **Name** field.
- **Fields:** email and password, with a show/hide eye button.
- **Validation:** the email must be valid and the password at least 8 characters. Errors appear under each field.
- **On submit:** it shows a short loading state, a toast, and then opens `/home`.
- ⚠️ **Prototype only.** Nothing is sent or stored, and the password is cleared after submit. The backend will replace `handleSubmit` with `POST /auth/login` or `POST /auth/signup`.
- The right-hand panel shows the theme's photo. The logo returns to `/`.

### 8.2 Home — `/home` (`HomePage.tsx`)
**Purpose:** the logged-in user's daily starting point.

- **Greeting:** "Good morning / afternoon / evening, *Name*!" based on the time of day.
- **CreatePost composer:** text, optional photo URL, choose a community (or the general feed) and a category. Calls `createPost()`.
- **Feed tabs:**
  - **For You:** all posts.
  - **Following:** posts from you and the people you're connected with.
  - **Communities:** posts from communities you've joined.
  - **Nearby:** posts marked nearby or in your city.
- **Filter box:** filters the current tab by text, category, location or author.
- **PostCard** (each post): like (`toggleLikePost`), comment (`addComment`), share (`sharePost`, which copies a link), save (`toggleSavePost`), delete your own (`deletePost`). The *Compact feed* setting makes the cards tighter.
- An **empty state** with a *Reset filters* button appears when nothing matches.

### 8.3 Explore — `/explore` (`ExplorePage.tsx`)
**Purpose:** one search across everything.

- A search box synced to the URL (`/explore?q=lake`), so search links can be shared. The RightSidebar's *Trending Locally* links use this.
- Category chips (All, Environment, …).
- Sections: **Trending Communities**, **People You May Want to Meet** (Connect button → `toggleConnectUser`), **Popular Weekend Activities** and **Featured Events**.

### 8.4 Events — `/events` (`EventsPage.tsx`)
**Purpose:** find something to attend.

- **Filters:**
  - text search (title, description, location, city)
  - category
  - city (built from the existing events)
  - date: *All*, *December*, *January* or *Registered by me*
- **Featured This Month:** events with `featured: true` that match the filters.
- **All Upcoming Events** (titled **Matching Events** when filters are active): a grid of `EventCard`s.
- A **Create event** button opens the global modal.
- When nothing matches, an empty state suggests changing the filters or creating an event.

### 8.5 Event details — `/events/:id` (`EventDetailsPage.tsx`)
**Purpose:** everything needed to decide, then register.

- Cover image, category, title, date, time, location and city.
- **About this experience** (description), **What to expect** (highlights list), **Who's going** (attendee avatars → their profiles), and the organiser and host community (links).
- **Register / Cancel registration** button with a capacity bar. It calls `toggleRegisterEvent(id)`:
  - If the event is full, it shows a warning toast and nothing else happens.
  - Registering adds you to `registeredUserIds`, creates an `event_registered` notification and shows a success toast.
- Unknown IDs show a "not found" state.

### 8.6 Communities — `/communities` (`CommunitiesPage.tsx`)
**Purpose:** find your people.

- **Tabs:** *All (n)*, *Joined (n)* and *Recommended*.
- Category filter and search.
- A grid of `CommunityCard`s, each with a Join or Leave button (`toggleJoinCommunity`).

### 8.7 Community details — `/communities/:id` (`CommunityDetailsPage.tsx`)
**Purpose:** a community's home.

- Header with cover, logo, name, category, location, member count and **Join / Leave**.
- **Tabs:**
  - **Community Feed (n):** a composer (members only) and the community's posts. Non-members see a prompt to join.
  - **Upcoming Events (n):** events hosted by this community.
  - **About & Members (n):** *Our story & purpose* and a members preview.
- The side panel shows **About** and **Active Members**.

### 8.8 Profile — `/profile` and `/profile/:username` (`ProfilePage.tsx`)
**Purpose:** who someone is and what they've taken part in.

- Cover, avatar, name, role, bio, location, interests, and counts (events attended, events organised, hours).
- **Own profile:** an **Edit profile** button opens `EditProfileModal` (`updateProfile`).
- **Someone else's profile:** a **Connect / Connected** button (`toggleConnectUser`).
- **Tabs:**
  - **Posts (n):** posts by this user.
  - **Communities (n):** communities they belong to.
  - **Events (n):** events they've registered for or organised.
  - **Contributions:** a *Community Participation Log*. This is the early version of the **Earthly Passport**.

### 8.9 Notifications — `/notifications` (`NotificationsPage.tsx`)
**Purpose:** activity and reminders.

- Filter: **All** or **Unread**.
- Types: like, comment, connect, community invite, event registered, event reminder and community announcement. Each type has its own icon.
- Clicking a notification marks it read (`markNotificationRead`) and opens its `linkTo` page.
- **Mark all as read** calls `markAllNotificationsRead`.
- The unread count also appears on the navbar bell.

### 8.10 Settings — `/settings` (`SettingsPage.tsx`)
**Purpose:** personal preferences. Every change goes through `updateSettings()`.

| Section | Options |
|---|---|
| Account header | Your name; **Log out** (currently just returns to `/` with a toast) |
| Appearance | **Light / Dark** mode (adds the `.dark` class to `<html>`); **Compact feed**. Colour theme (Nature / Animal / Aqua) is picked from the navbar's theme button |
| Notification preferences | Event reminders, community updates, connection requests, email notifications |
| Privacy | Profile visibility (public / community / connections), show location, allow event invites |
| Session & prototype data | **Reset prototype data** (`resetDemoData`) restores the seed data |

> These preferences are saved but most don't change behaviour yet (no emails are sent, for example). They become real once the backend exists.

### 8.11 Create Event modal (global, `EventFormModal.tsx`)
Opened from the navbar, the Events page or anywhere that calls `setCreateEventOpen(true)`.

- **Fields:** title, description, category, date, start time, end time, location, city, max participants, an optional host community, and an optional cover image URL (with a live preview card).
- **Validation:** name, description, date and venue are required, and max participants must be between 2 and 500. If either check fails, an error appears inside the modal.
- On submit, `createEvent()`:
  - adds the event to the top of the list
  - registers the organiser
  - increases the organiser's *events organised* count
  - creates a "published" notification
  - shows a toast

---

## 9. State and actions (AppContext)

`src/context/AppContext.tsx` is the prototype's "backend". Read it with the `useApp()` hook.

### State
| Key | Type | Notes |
|---|---|---|
| `currentUser` | `User` | The demo user (`u1`) |
| `users`, `communities`, `events`, `posts`, `notifications` | arrays | Seeded from `src/data/` |
| `connectedUserIds` | `string[]` | People the current user is connected to |
| `savedPostIds` | `string[]` | Bookmarked posts |
| `settings` | `UserSettings` | Theme, notifications, privacy |
| `unreadNotificationsCount` | `number` | Derived |
| `toasts`, `isCreateEventOpen` | UI state | Not saved |

### Actions → what they change → who calls them
| Action | Effect | Used by |
|---|---|---|
| `createPost(input)` | Adds a post (category comes from the community if one is chosen) | Home, Community details (`CreatePost`) |
| `toggleLikePost(id)` / `toggleSavePost(id)` | Like or unlike, save or unsave | `PostCard` |
| `addComment(id, text)` | Adds a comment | `PostCard` |
| `sharePost(id)` | Increases the share count and copies the link | `PostCard` |
| `deletePost(id)` | Removes your own post | `PostCard` |
| `toggleJoinCommunity(id)` | Join or leave; updates `memberIds` and `memberCount` | Communities, Community details, RightSidebar |
| `toggleRegisterEvent(id)` | Register or cancel; checks capacity; adds a notification | Event details, `EventCard` |
| `createEvent(input)` | New event; the organiser is auto-registered; adds a notification | `EventFormModal` |
| `toggleConnectUser(id)` | Connect or disconnect | Explore, Profile, RightSidebar |
| `updateProfile(changes)` | Edits name, username, role, bio, location, interests | `EditProfileModal` |
| `markNotificationRead(id)` / `markAllNotificationsRead()` | Marks notifications read | Notifications |
| `updateSettings(changes)` | Saves preferences; theme applies immediately | Settings |
| `resetDemoData()` | Restores the seed data | Settings |
| `showToast(msg, tone)` | Shows a pop-up confirmation | Everywhere |
| `getUserById`, `getUserByUsername`, `getCommunityById` | Lookup helpers | Many pages |

---

## 10. Data model

Defined in `src/types/index.ts`. In the prototype, relationships are stored as **ID arrays inside objects** (e.g. `event.registeredUserIds`). In the real database these become **join tables**.

```mermaid
erDiagram
    USER ||--o{ POST : writes
    USER ||--o{ EVENT : organises
    USER }o--o{ COMMUNITY : "member of (memberIds)"
    USER }o--o{ EVENT : "registered for (registeredUserIds)"
    USER }o--o{ USER : "connected (connectedUserIds)"
    COMMUNITY ||--o{ EVENT : hosts
    COMMUNITY ||--o{ POST : contains
    POST ||--o{ COMMENT : has
    USER }o--o{ POST : "likes (likedBy)"
    USER ||--o{ NOTIFICATION : receives

    USER {
        string id
        string name
        string username
        string bio
        string location
        string[] interests
        number eventsAttendedCount
        number eventsOrganizedCount
    }
    COMMUNITY {
        string id
        string name
        string category
        string location
        number memberCount
        string[] memberIds
        boolean featured
    }
    EVENT {
        string id
        string title
        string category
        string date
        string startTime
        string city
        string organizerId
        string communityId
        number maxParticipants
        string[] registeredUserIds
    }
    POST {
        string id
        string userId
        string communityId
        string content
        string image
        string[] likedBy
        number sharesCount
    }
    COMMENT {
        string id
        string userId
        string text
        string timestamp
    }
    NOTIFICATION {
        string id
        string type
        string title
        boolean read
        string linkTo
    }
```

**Categories** (`CategoryName`): Environment, Education, Animal Welfare, Art & Culture, Volunteering, Sports, Social Welfare, Technology & Innovation.
> ⚠️ Team decision pending: several of these go beyond EARTHLY's environmental focus. See [§13](#13-known-gaps-in-the-prototype).

---

## 11. Key user flows

### Register for an event
```mermaid
sequenceDiagram
    actor U as User
    participant ED as EventDetailsPage
    participant C as AppContext
    participant LS as localStorage
    U->>ED: Click "Register"
    ED->>C: toggleRegisterEvent(eventId)
    alt event is full
        C-->>U: ⚠️ toast "maximum capacity"
    else space available
        C->>C: add user to registeredUserIds
        C->>C: add "Registration confirmed" notification
        C->>LS: save state
        C-->>ED: re-render (button → "Cancel registration")
        C-->>U: ✅ toast "Registered! See you there."
    end
```

### Create an event
```mermaid
sequenceDiagram
    actor O as Organiser
    participant N as TopNavbar
    participant M as EventFormModal
    participant C as AppContext
    O->>N: Click "+ Create Event"
    N->>C: setCreateEventOpen(true)
    C-->>M: modal opens
    O->>M: Fill form and submit
    M->>M: validate required fields
    M->>C: createEvent(input)
    C->>C: new event (organiser auto-registered)<br/>organiser.eventsOrganizedCount++<br/>"Event published" notification
    C-->>O: ✅ toast · event appears on /events and in the ticker
```

### Join a community and post
1. `/communities` → **Join** → `toggleJoinCommunity` → you're now in `memberIds`.
2. Open the community → the **Community Feed** composer is now enabled.
3. Write a post → `createPost({ communityId })` → it appears in the community feed and in Home → *Communities*.

---

## 12. Target architecture (with backend)

> 🚧 **Planned, not built yet.** This is the agreed direction so the frontend and backend teams can work in parallel. The final stack is still a team decision; this is the recommended option.

```mermaid
flowchart LR
    subgraph Client
        SPA[React SPA<br/>Vercel]
    end
    subgraph Server
        API[Node.js + Express API<br/>auth · users · communities<br/>events · posts · notifications<br/>zod validation · role checks]
    end
    DB[(PostgreSQL<br/>via Prisma)]
    IMG[(Cloudinary<br/>images)]
    SPA -- "HTTPS JSON · httpOnly JWT cookie" --> API
    API --> DB
    SPA -- signed upload --> IMG
    API -. "cron: reminders,<br/>mark events completed" .-> DB
```

### Migration path: action → API endpoint
The pages don't change. Only the inside of each `AppContext` action changes, from "update local state" to "call the API, then update".

| Prototype action | Future endpoint |
|---|---|
| *(new)* sign up / log in / log out | `POST /auth/signup`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| `events` (read) | `GET /events?city=&category=&from=&to=` · `GET /events/:id` |
| `createEvent` | `POST /events` · `PATCH /events/:id` |
| `toggleRegisterEvent` | `POST /events/:id/register` · `DELETE /events/:id/register` |
| *(new)* organiser marks attendance | `GET /events/:id/registrations` · `POST /events/:id/attendance` |
| `toggleJoinCommunity` | `POST /communities/:id/join` · `DELETE /communities/:id/join` |
| `createPost` | `POST /communities/:id/posts` · `POST /events/:id/posts` |
| `addComment` / `toggleLikePost` | `POST /posts/:id/comments` · `POST/DELETE /posts/:id/like` |
| `updateProfile` | `PATCH /users/me` |
| Profile → Contributions | `GET /users/:id/passport` (built from **verified attendance**) |
| `markNotificationRead` | `GET /notifications` · `PATCH /notifications/:id/read` |

### Planned database tables
`users`, `categories`, `user_interests`, `communities`, `community_members` (role: owner/admin/member), `events` (status: draft/published/cancelled/completed), `event_registrations` (status: registered/cancelled/**attended**/no_show), `posts`, `comments`, `post_likes`, `notifications`.

---

## 13. Known gaps in the prototype

These are deliberate shortcuts or open questions. Fix them before calling anything "done".

| # | Gap | Why it matters | Planned fix |
|---|---|---|---|
| 1 | **Registering adds to `eventsAttendedCount`** | Signing up isn't attending, so the impact numbers aren't credible | Count attendance only when the organiser marks it (`event_registrations.status = 'attended'`) |
| 2 | `hoursContributed` is just a stored number | It's self-reported and can't be verified | Remove it, or calculate it from verified attendance × event duration |
| 3 | No authentication; a single hard-coded user | No real accounts | Auth module (backend phase) |
| 4 | Landing page stats are placeholders | Showing invented numbers on a public site is misleading | Replace with real figures from the API, or remove before launch |
| 5 | The category list is broader than the environmental focus | Scope creep | Team to decide the final category list |
| 6 | The Events date filter has hard-coded months (Dec/Jan) | It breaks next year | Use "This week / This month / Upcoming" based on today's date |
| 7 | Images are URLs, with no upload | Users can't add their own photos | Cloudinary upload |
| 8 | Many settings are saved but have no effect | They're misleading | Wire them up once the backend exists |
| 9 | Unused `@google/genai`, `express`, `.env.example` (AI Studio template) | Noise | Remove when the backend is set up |

---

## 14. Design system and motion

### Colour themes: Nature, Animal, Aqua

The **theme button** in both navbars (`components/common/ThemeSwitcher.tsx`) switches between three themes. The choice is saved in `settings.colorTheme`, and `AppContext` writes it to `<html data-theme="…">`.

| Theme | Palette | Graphics | Content changes (`src/theme/themes.ts`) |
|---|---|---|---|
| 🌿 **Nature** (default) | Greens and light greens | Leaf burst on click | Forest-loss map, "Plant trees / Grow gardens…", leaf motifs |
| 🐾 **Animal** | Warm brown, caramel, sunny yellow | Paw prints following the cursor | Wildlife-decline map, "Foster pets / Feed strays…", paw motifs |
| 🌊 **Aqua** | Ocean blues and turquoise | Water ripple on click, animated waves (`WaveBand`) | Ocean & water map, "Clean lakes / Save oceans…", droplet motifs |

**Background:** every page has visibly drifting colour fields in the theme's palette  (`components/common/AmbientBackground.tsx`): `strong` on the landing and auth pages, `soft` inside the app. The old floating leaves, paws and bubbles were removed everywhere.

**How it works:**
- **Colours:** every themed colour is a CSS variable. `--t-900 … --t-50` is the theme's colour scale from dark to light, and `--t-accent` is its highlight colour. Each `[data-theme="…"]` block in `index.css` sets its own values, and dark mode has per-theme versions too.
- **Use the variables, not hex codes:** write `bg-[var(--t-500)]` or `text-[var(--t-800)]`. A hard-coded `#347A5A` won't change with the theme.
- **Graphics and text:** icons, the auth-page image, rotating words and marquee words come from `THEMES` in `src/theme/themes.ts`. Read them with `useColorTheme()`.
- **Exceptions:** semantic colours (red for errors and warnings) and the generated cover artwork in `MediaCover` stay the same in every theme on purpose.
- **Adding a theme:** add an entry to `ColorTheme`, `THEMES` and `THEME_ORDER`, and add a `[data-theme="new"]` palette block in `index.css`.

**Colour tokens** (`src/index.css`, switched automatically in dark mode):

| Token | Light | Use |
|---|---|---|
| `--t-800` / `--brand-deep` | `#183D32` (Nature) | Primary buttons, active nav pill |
| `--t-500` / `--brand-primary` | `#347A5A` (Nature) | Links, accents |
| `--t-accent` / `--accent-warm` | `#B5E37A` (Nature) | Highlights, CTA on dark backgrounds |
| `--accent-coral` | `#E88976` | Badges, warnings |
| `--bg-canvas` / `--bg-surface` / `--bg-subtle` / `--bg-sage` | – | Page / card / muted / green-tint backgrounds |
| `--text-primary` / `--text-secondary` / `--text-muted` | – | Text hierarchy |

**Fonts:** *Bricolage Grotesque* (`font-display`, all `h1`–`h4`) for bold keywords. `h1` and `h2` are automatically **UPPERCASE**. *Manrope* is used for body text, and `font-subtle` (Manrope 300) is for the quieter supporting lines.

**Reusable motion utilities** (in `index.css`):

| Class / component | Effect |
|---|---|
| `<Marquee duration reverse>` | Endless horizontal scroll; pauses on hover |
| `animate-float` | Gentle up/down bobbing |
| `animate-blob` | Slowly shifting background blob |
| `animate-ping-soft` | Pulsing "live" dot |
| `animate-spin-slow` | Slow rotation (circular badge) |
| `text-gradient-earth` | Animated green→gold gradient text (put it on an inner `<span>`, **not** on an element `motion` is animating, or the text disappears) |
| `bg-gradient-earth-animated` | Moving dark-green gradient background |
| `glass` | Frosted translucent surface |
| `card-lift` | Lifts with a shadow on hover |
| `outline-text` | Outlined (stroke-only) text |

All animations are switched off automatically for users who enable **reduced motion** in their OS settings.

---

## 15. How to contribute

### Adding a new page
1. Create `src/pages/MyPage.tsx` and wrap its content in `<AppShell>` (add `showRightSidebar` if it should have the suggestions column).
2. Add a `<Route path="/my-page" element={<MyPage />} />` in `src/App.tsx`.
3. If it belongs in the main navigation, add it to `NAV_ITEMS` in `TopNavbar.tsx` **and** `MobileNavbar.tsx`.
4. Document it in **§6 and §8 of this README**.

### Adding a new action or feature
1. Add or extend the type in `src/types/index.ts`.
2. Add the action to `AppContextValue` and implement it in `AppProvider`. Components must not modify state directly.
3. Call it from the component through `useApp()`.
4. Add it to the table in **§9**.

### Git workflow
- Never commit directly to `main`. Create a branch: `feature/<short-name>` or `fix/<short-name>`.
- Run `npm run lint` before committing; it must pass.
- Open a Pull Request and get at least one teammate to review it before merging.
- Write commit messages in the imperative: "Add event attendance marking".
