# FieldSignal 360 — Complete System Design Blueprint

A desktop-first, mobile-responsive design specification for **FieldSignal 360** across Eastern Uganda's six-category agricultural market. Every screen, token, navigation flow, database entity, and architecture layer is defined below before further application code changes.

---

## 1. Design System Foundations

### 1.1 Color Palette (Light & Forest-Dark Themes)

#### Brand & Semantic Colors

| Token | Role | Light Value | Dark Value | Contrast Notes |
|---|---|---|---|---|
| `--color-forest` | Primary brand dark, sidebar bg, H1 headings | `#063B22` | `#052617` | White text on `#063B22` = **13.5:1 (AAA)** |
| `--color-emerald-brand` | Active nav, accents, links, chart primary | `#118A44` | `#4ADE80` (text) / `#118A44` (bg) | White text on `#0E7A3D` = **5.4:1 (AA)** |
| `--color-cta-primary` | Primary buttons & CTAs | `#0E7A3D` | `#118A44` | Hover: `#0B6231` (light) / `#0F763A` (dark) |
| `--color-mint-soft` | Active pills, icon boxes, AI chat bubbles | `#E6F5EC` | `#153526` | Used with `#0E7A3D` / `#4ADE80` text |

#### Surface & Text Neutrals

| Token | Role | Light | Dark |
|---|---|---|---|
| `--surface-canvas` | App page background | `#F2F6F3` / `#F3F7F4` | `#08130E` |
| `--surface-card` | Cards, navbar, modals, top bar | `#FFFFFF` | `#0F1F18` |
| `--surface-subtle` | Inputs, nested panels, table headers, chat pane | `#F7FAF8` / `#FAFDFB` | `#14281F` |
| `--border-default` | Card, table, and divider hairlines | `#E2EBE5` / `#DCE8DF` | `#1F3C2E` |
| `--border-input` | Form controls & focus baselines | `#D4E2D9` | `#244535` |
| `--text-primary` | Headings & primary KPIs | `#063B22` / `#0B2E1E` | `#ECFDF5` |
| `--text-secondary` | Body copy & table data | `#375245` / `#3D594B` | `#CBE3D5` |
| `--text-muted` | Helper text, timestamps, labels | `#5A7265` / `#6B8476` | `#8FB09E` |

#### Status & Category Accents

| Status / Tag | Light Bg / Text | Dark Bg / Text |
|---|---|---|
| **Pending / Unverified** | `#FEF3C7` / `#92400E` (`amber`) | `rgba(217,119,6,0.18)` / `#FCD34D` |
| **Confirmed** | `#DBEAFE` / `#1E40AF` (`blue`) | `rgba(37,99,235,0.20)` / `#93C5FD` |
| **In Transit / Expansion** | `#E0E7FF` / `#3730A3` (`indigo`) | `rgba(79,70,229,0.22)` / `#A5B4FC` |
| **Delivered / Verified / High Priority** | `#E6F5EC` / `#0E7A3D` | `#153526` / `#6EE7B7` |
| **Error / Cancelled / Unread Badge** | `#FEE2E2` / `#B91C1C` (`red`) | `rgba(220,38,38,0.18)` / `#FCA5A5` |
| **Fruits Tag** | `#ECFCCB` / `#3F6212` (`lime`) | `rgba(132,204,22,0.20)` / `#BEF264` |
| **Roots Tag** | `#FFEDD5` / `#9A3412` (`orange`) | `rgba(234,88,12,0.20)` / `#FDBA74` |

### 1.2 Typography Scale

- **Primary Sans Stack:** `system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` (offline-safe; optional self-hosted `Geist` or `Inter` in production)
- **Monospace Stack:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` (for SHA-256 hashes, order IDs, credentials)

| Style | Size / Line Height | Weight | Usage |
|---|---|---|---|
| **Display Hero** | `54px / 1.08` (`36px` mobile) | `800` ExtraBold | Landing page headline |
| **Page Title (H1)** | `30px / 1.2` (`24px` mobile) | `800` ExtraBold | Dashboard & marketplace headers |
| **Section Title (H2)** | `20px / 1.3` | `800` ExtraBold | Card groups, chart titles, modal headings |
| **Card Title (H3)** | `16px / 1.35` | `700` Bold | Produce titles, category cards, table groups |
| **KPI Value** | `24–36px / 1.1` | `800` ExtraBold | Metric highlights (`UGX 4,800,000`, `10K+`) |
| **Body** | `14px / 1.6` | `400–500` | Descriptions, chat bubbles, table rows |
| **Label / Form** | `12px / 1.4` | `700` Bold | Form labels, table headers (uppercase tracking) |
| **Caption / Badge** | `10–11px / 1.2` | `600–700` | Status pills, timestamps, category tags |

### 1.3 Spacing, Radii & Elevation

- **Spacing Scale (4px base):** `4px` (`1`), `8px` (`2`), `12px` (`3`), `16px` (`4`), `20px` (`5`), `24px` (`6`), `32px` (`8`), `48px` (`12`), `64px` (`16`).
- **Border Radius:** Inputs/buttons `12px` (`rounded-xl`), cards/panels/modals `16px` (`rounded-2xl`), hero media `28px`, pills/avatars/badges `9999px` (`rounded-full`).
- **Elevation:** Flat-bordered design (`1px solid var(--border-default)`) with soft `shadow-sm` for resting cards, `shadow-md` on hover, and `shadow-2xl` on modals and drawers.

### 1.4 Reusable Component System

| Component | Variants / States | Accessibility Requirements |
|---|---|---|
| **BrandLogo** | `light` / `dark`, `sm` (`28px`) / `md` (`36px`) / `lg` (`48px`), inline / stacked | Explicit `width`/`height` on SVG; `aria-hidden` icon paired with text |
| **Button** | `primary`, `secondary`, `outline`, `ghost`, `destructive`; sizes `sm`, `default`, `lg`, `icon`; states: default, hover, focus-visible ring, disabled, loading spinner | Minimum `40px` touch target on mobile; `aria-label` for icon-only buttons |
| **Input / Select / Textarea** | Default, focus (`ring-2 #118A44/40`), error (red border + inline message), disabled | Always paired with `<label htmlFor="...">` or `aria-label` |
| **Card** | Default KPI card, interactive link card (hover border green), horizontal plot card, banner overlay card | Clear heading hierarchy (`h2`/`h3`), consistent `p-5` or `p-6` padding |
| **Badge / Pill** | Category chip (emoji + short label), Priority (`High priority` / `Expansion`), Order status, Verification (`Verified Organic`) | Never convey status by color alone — always pair with text or icon |
| **Modal / Drawer** | Product detail, Order detail, Invoice preview, Add Crop Plot, Mobile Filter Drawer, Mobile Sidebar Drawer | `role="dialog"`, `aria-modal="true"`, backdrop click & `Escape` to close, `max-h-[90dvh] overflow-y-auto` |
| **Data Table** | Sticky header tint, horizontal scroll wrapper (`overflow-x-auto`), hover row highlight, empty state | Semantic `<thead>`/`<tbody>`, `whitespace-nowrap` on numeric UGX cells |
| **Charts (SVG)** | `SalesTrendChart` (area), `CropPriceTrendsChart` (auto-scaled multi-series), `TopCropsDonutChart`, `UgandaMap` | `role="img"` + descriptive `aria-label`, interactive keyboard-accessible points (`Enter`/`Space`), dynamic Y-axis scaling |
| **ThemeToggle** | Icon-only (headers) / labeled pill (auth card) / dual card selector (Settings) | `aria-label` reflects next state; pre-paint script prevents theme flash |
| **Notifications Dropdown** | Unread count badge, unread tint, **Mark all read** button, deep links | `fixed inset-x-3` on mobile, `absolute w-80` on desktop; closes on click-outside & `Escape` |
| **Empty / Loading States** | Centered icon + title + clear recovery CTA; skeleton loaders for async API fetches | Live status text announced cleanly |

### 1.5 Six-Category Eastern Uganda Taxonomy

| # | Category | Emoji | Priority | Crops | Target Market Segment | Key Hubs |
|---|---|---|---|---|---|---|
| 1 | Cereals and grains | 🌽 | High priority | Maize, Rice, Millet, Sorghum | Food, wholesale, milling, animal feed | Jinja, Iganga, Bugiri, Soroti |
| 2 | Legumes and oilseeds | 🥜 | High priority | Beans, Groundnuts, Soybeans, Green grams, Pigeon peas, Simsim, Sunflower | Protein, edible oils, processing | Mbale, Soroti, Iganga, Tororo |
| 3 | Roots and tubers | 🥔 | High priority | Cassava, Sweet potatoes, Irish potatoes, Yams | Fresh, flour, processing, food security | Iganga, Kamuli, Soroti, Kapchorwa |
| 4 | Fruits | 🍊 | High priority | Oranges, Mangoes, Avocado, Watermelon, Passion fruits, Pineapple, Bananas | Retail, supermarkets, juice, wholesale | Mbale, Soroti, Jinja, Sironko |
| 5 | Vegetables | 🥬 | High priority | Tomatoes, Onions, Cabbage, Pepper, Carrots, Eggplants, Nakati, Amaranth | Restaurants, retail, hotels, distributors | Mbale, Bududa, Jinja, Sironko |
| 6 | Cash and industrial crops | ☕ | Expansion | Coffee, Sugarcane, Cotton, Tea, Tobacco | Processors, exporters, factories | Mbale, Kapchorwa, Bududa, Sironko |

---

## 2. Layout Architecture & Mobile Responsiveness Strategy

### 2.1 Breakpoints (Desktop-First Design → Mobile-First CSS)

| Tier | Width | Grid & Shell Behavior |
|---|---|---|
| **Desktop / Widescreen** | `1280px+` (`xl`) | Max container `1280px` (public) / `1400px` (dashboard main); sticky `256px` left sidebar; 4–5 col KPI rows; 12-col split content |
| **Laptop** | `1024px–1279px` (`lg`) | Sticky `256px` sidebar visible; marketplace right filter rail (`3/12` cols) visible; 2–3 col grids |
| **Tablet** | `768px–1023px` (`md`) | Sidebar collapses into slide-over drawer; marketplace filters move to slide-over drawer; 2-col grids; Messages shows dual-pane |
| **Mobile** | `<768px` (`sm` / base) | Single column stack; hamburger nav drawer; full-width `inset-x-3` dropdowns; `100dvh` chat/modal heights; Messages switches between **Inbox ↔ Chat** with `← Back` button; `overflow-x: clip` prevents side scroll |

### 2.2 Application Shells

```text
PUBLIC SHELL (Landing Page)
+----------------------------------------------------------------------+
| Navbar (72px sticky): [Logo]   Home Marketplace About Contact  [T] [Login] [Register] |
+----------------------------------------------------------------------+
|                          Full-width Sections                         |
+----------------------------------------------------------------------+
| Footer (Forest #063B22): Brand | Platform | Ecosystem | Contact      |
+----------------------------------------------------------------------+

AUTHENTICATED DASHBOARD SHELL
+------------------+---------------------------------------------------+
| Sidebar (256px)  | Top Bar (64px sticky)                             |
| #063B22 sticky   | [Menu*] [Visit Marketplace ->]   [T] [Bell] [User v] |
|                  +---------------------------------------------------+
| [BrandLogo]      |                                                   |
| Role Nav Items   | Main Workspace (max-w-1400px, p-3.5 / sm:p-6 / lg:p-8) |
| (active #118A44) |   Page Title + Action                             |
|                  |   KPI Strip                                       |
| Switch View (2x2)|   Content Grid (Charts / Tables / Forms / Chat)   |
| [Log Out]        |                                                   |
+------------------+---------------------------------------------------+
* Menu button visible below lg (1024px).
```

---

## 3. Navigation Structure & Route Map

```mermaid
flowchart LR
  subgraph Public["Public Routes (No Auth Required)"]
    HOME["/ (Landing Page)"]
    MKT["/marketplace (Marketplace)"]
    PD["/marketplace/[id] (Product Details - planned route; modal today)"]
    LOGIN["/login (Login)"]
    SIGNUP["/signup (Registration)"]
  end

  subgraph Guard["Auth Guard (ProtectedRoute -> /login?next=...)"]
    FARM["/dashboard (Farmer Dashboard)"]
    PROD["/dashboard/production (My Farm)"]
    CROPS["/dashboard/crops (My Crops)"]
    ADD["/dashboard/add-product (Add Produce)"]
    BUY["/dashboard/buyer (Buyer Dashboard)"]
    ORD["/dashboard/orders (Orders)"]
    MSG["/dashboard/messages (Messages)"]
    FAV["/dashboard/favourite (Saved Items)"]
    PRC["/dashboard/prices (Market Intelligence)"]
    AI["/dashboard/assistant (AI Assistant)"]
    PAY["/dashboard/payments (Payments)"]
    INV["/dashboard/invoices (Invoices)"]
    NGO["/dashboard/ngo (NGO Dashboard)"]
    ADM["/dashboard/admin (Admin Dashboard)"]
    SET["/dashboard/settings (Profile Settings)"]
  end

  HOME --> LOGIN
  HOME --> SIGNUP
  HOME --> MKT
  MKT --> PD
  LOGIN -->|"Farmer"| FARM
  LOGIN -->|"Buyer"| BUY
  LOGIN -->|"NGO"| NGO
  LOGIN -->|"Admin"| ADM
  FARM --> ADD --> MKT
  FARM --> ORD
  BUY --> ORD
  BUY --> FAV --> MKT
  ORD --> MSG
  ORD --> INV
  PD --> ORD
  NGO <--> ADM
```

### Role-Based Sidebar Matrix

| Role | Primary Sidebar Items | Default Landing Route |
|---|---|---|
| **Farmer** | Dashboard, My Farm, My Crops, My Produce, Orders, Messages *(live badge)*, Market Prices, AI Assistant, Payments, Settings | `/dashboard` |
| **Buyer** | Dashboard, Browse Produce, My Orders, Messages *(live badge)*, Saved Items, Market Prices, Invoices, Settings | `/dashboard/buyer` |
| **NGO** | Dashboard, Market Intelligence, AI Assistant, Production, Marketplace, Admin View | `/dashboard/ngo` |
| **Admin** | Dashboard, NGO Overview, Market Intelligence, Marketplace, Farmer View, Buyer View, AI Assistant | `/dashboard/admin` |

> [!NOTE]
> `About` (`/#impact`) and `Contact` (`/#contact`) are intentionally in-page anchor links on `/` to avoid unnecessary empty marketing pages. `/dashboard/market` remains accessible as a combined Revenue & Stock summary linked from the Farmer Dashboard quick-action strip.

---

## 4. Complete Screen-by-Screen Design (13 Screens)

### Screen 1: Landing Page (`/`)
- **Purpose:** Introduce FieldSignal 360, build trust, highlight Uganda market impact, and route visitors into discovery or signup.
- **Desktop Layout (12-col):**
  1. Sticky Navbar (`Home`, `Marketplace`, `About`, `Contact`, ThemeToggle, `Login` / `Register` — or User pill + Logout when signed in).
  2. **Hero Split (`5/7`):** Badge (`Uganda's Smart Agro-Trading Platform`), H1 (`Connecting Farmers to Better Markets.`), subtitle, dual CTAs (`Find Produce →`, `Sell Produce`), 3 trust ticks (`Verified Farmers`, `Live UGX Pricing`, `AI Advisory`) on left; smiling farmer portrait (`hero-farmer.jpg`, `16:10`, `object-top`) with floating live price pill + active grower badge on right.
  3. **Our Impact (4-col):** `10K+ Farmers`, `5K+ Buyers`, `UGX 2.3B+ Trade Volume`, `10+ Eastern Districts`.
  4. **Explore Platform Screens (4×2 card grid):** Numbered launch cards linking to all roles/modules.
  5. **Six Agricultural Market Categories (3×2 grid):** Photo, priority badge, crops list, market segment, hubs — deep-linking to `/marketplace?category=<id>`.
  6. **Fresh Harvests Today (4-col):** Sample live cards (`Tomatoes`, `Maize`, `Beans`, `Cassava`).
  7. **Forest Green Footer (`4-col`).**
- **Mobile Adaptation:** Hero stacks text above image; CTAs wrap cleanly; impact grid becomes `2×2`; screen/category grids collapse to `1–2` cols; navbar switches to hamburger drawer.

### Screen 2: Registration (`/signup`)
- **Purpose:** Create Farmer, Buyer, NGO, or Admin accounts (pre-selects `?role=farmer` from hero CTA).
- **Desktop Layout (`max-w-[980px]` centered split card):**
  - Left `5/12`: Full-bleed terraced Uganda hills backdrop with `#063B22` gradient overlay, stacked white `BrandLogo`, tagline.
  - Right `7/12`: ThemeToggle top-right, `Login | Register` tabs (active `#118A44` bottom bar), inline form: `First Name` + `Last Name`, `Email`, `Phone (+256...)` + `Role select`, conditional `Organization` (NGO/Admin), `Password` + `Confirm Password`, primary submit button, `Sign In` switch link.
- **Validation & States:** Password `>=8` chars, matching confirm password, valid phone pattern, clear inline error banner, disabled loading state.
- **Mobile Adaptation:** Left brand panel compresses into a `240px` top banner; paired input rows stack vertically (`grid-cols-1 sm:grid-cols-2`).

### Screen 3: Login (`/login`)
- **Purpose:** Authenticate returning users via `bcrypt`-verified credentials and return them to `?next=<path>` or their role dashboard.
- **Desktop Layout:** Same split card as Registration with `Login` tab active.
  - Fields: `Email Address`, `Password` (with show/hide toggle), `Remember me` checkbox, `Forgot password?` link.
  - Primary `#063B22` `Sign In` button, divider `or`, OAuth placeholders (`Continue with Google`, `Continue with Microsoft`), **Quick Demo Dashboards** (`Farmer`, `Buyer`, `NGO`, `Admin`) with visible demo credential hint (`farmer@example.com / password123`).
- **Mobile Adaptation:** Stacked card; demo role buttons switch from `4-col` to `2×2` grid.

### Screen 4: Farmer Dashboard (`/dashboard`)
- **Purpose:** Operational home for farmers to track farm listings, active orders, revenue trends, and act fast.
- **Desktop Layout:**
  1. Greeting header (`Welcome, John Okello!`, subtitle) + primary **`+ Add Produce`** CTA.
  2. **4 KPI Cards:** `Produce Listings`, `Active Orders`, `Estimated Revenue (UGX)`, `Growth (%)` — wired live to `AppDataContext`.
  3. **Main Split (`7/5`):** Left **Sales Trend** area/line chart (`0–5M` scale, interactive hover/click/keyboard tooltip); Right **Recent Orders** list (thumbnail, crop + quantity, status pill, buyer, time, `View All →` to `/dashboard/orders`).
  4. **Bottom Quick Actions (`3-col`):** Top Market Price, AI Advisory, Revenue & Stock (`/dashboard/market`).
- **Mobile Adaptation:** Header button drops below greeting; KPIs stack `1 → 2` cols; Sales Trend scrolls smoothly if needed; cards stack vertically.

### Screen 5: Buyer Dashboard (`/dashboard/buyer`)
- **Purpose:** Help buyers monitor active orders, spending, and discover reliable local suppliers.
- **Desktop Layout:**
  1. Greeting header (`Welcome, Mary Wanyama!`) + inline order search input (`Search Products...`).
  2. **4 KPI Cards:** `Total Orders`, `In Transit`, `Delivered`, `Total Spent (UGX)`.
  3. **Lower Split (`7/5`):** Left **My Orders** feed (live from `AppDataContext`, links to `/dashboard/orders`); Right **`Grow Your Business with FieldSignal 360`** image promo card (`buyer-banner.jpg`) with `Learn More →` to `/marketplace`.
- **Mobile Adaptation:** Search spans full width; KPIs `1 → 2` cols; promo card keeps `min-h-[260px]` readability.

### Screen 6: NGO Dashboard (`/dashboard/ngo`)
- **Purpose:** Track regional outreach, active agricultural programs, community impact, and export reports.
- **Desktop Layout:**
  1. Header + wrapped toolbar: **`Export CSV`** button + `Open Admin Dashboard →`.
  2. **3 KPI Cards:** `8,250 Farmers`, `120 Projects`, `UGX 890M Impact Value`.
  3. **Middle Split (`6/6`):** Left **Interactive Uganda Map** (`Gulu`, `Lira`, `Mbale`, `Jinja`, `Kampala`, `Mbarara` pins with live hover/click summary card); Right **Program Overview** (`Training 72%`, `Seeds 65%`, `Market Access 78%` gradient progress bars).
  4. **Active Field Programs (`2×2` grid):** Program name, region, farmer count, status badge, progress bar.
- **Mobile Adaptation:** Map scales fluidly (`max-w-[230px]`); KPIs and program cards stack cleanly; toolbar wraps.

### Screen 7: Marketplace (`/marketplace`)
- **Purpose:** Public search and discovery engine covering Eastern Uganda's six categories and 10 priority districts.
- **Desktop Layout:**
  1. Sticky top bar: `BrandLogo`, centered search (`Search maize, beans, tomatoes...`), `ThemeToggle`, live **Notifications Bell**, User avatar link.
  2. Title header + **`Saved (n)`** pill + **Horizontal Emoji Category Chips:** `All produce`, `🌽 Cereals`, `🥜 Legumes`, `🥔 Roots`, `🍊 Fruits`, `🥬 Vegetables`, `☕ Cash crops`.
  3. **Main Split (`9/3`):**
     - Left (`9/12`): Result count + **3-col Produce Grid** (4:3 photo, category emoji badge, Heart bookmark button, form pill `Fresh`/`Dried`/`Processed`, rating, UGX price, district & quantity, farmer name, harvest date, `Verified Organic` shield when verified, `View Details` CTA).
     - Right (`3/12`, sticky): **Filters Rail** — Location chips (`Mbale`, `Jinja`, `Iganga`, `Bugiri`, `Tororo`, `Busia`, `Soroti`, `Kapchorwa`, `Sironko`, `Bududa`), Price range (`Min`/`Max`), Available quantity, Harvest date window (`3`/`7`/`30` days), Verified Organic/Conventional toggle, Product form pills, Supplier dropdown, `Reset all`.
- **Mobile Adaptation:** Filter rail hides into a slide-over drawer triggered by a `Filters (n)` button; category chips scroll horizontally; cards collapse `3 → 2 → 1` cols.

### Screen 8: Product Details *(Recommended Dedicated Route `/marketplace/[id]` + Current Modal)*
- **Purpose:** Present complete crop listing metadata, quality & verification proof, supplier profile, and instant order request.
- **Current State:** Opens as a centered modal on `/marketplace` (`role="dialog"`, `Escape` to close, `max-h-[90dvh]`).
- **Target Dedicated Screen Layout (`/marketplace/[id]`):**
  ```text
  Breadcrumb: Marketplace / Legumes & oilseeds / Groundnuts (Soroti)
  +-----------------------------------+--------------------------------+
  | Image Gallery (main 4:3 + thumbs) | Category • Form • Grade Badge  |
  |                                   | Title + Verified Organic Shield|
  | Target Market Segment Banner      | UGX 3,800 / kg  (negotiable)   |
  | Description & Handling Notes      | [Qty Input] [Request Order]    |
  | On-Chain Proof Hash (if verified) | [Save] [Message Farmer]        |
  |                                   | Supplier Card (name, hub, tel) |
  +-----------------------------------+--------------------------------+
  | Related Produce from Eastern Uganda (4-col strip)                  |
  +--------------------------------------------------------------------+
  ```
- **Mobile Adaptation:** Gallery stacks above purchase box; sticky bottom bar (`UGX total + Request Order`) keeps checkout reachable without scrolling.

### Screen 9: Orders (`/dashboard/orders`)
- **Purpose:** End-to-end order tracking for buyers and fulfillment status updates for farmers.
- **Desktop Layout:**
  1. Role-aware title (`My Orders` / `Orders Management`) + primary CTA (`Browse Produce` / `List New Produce`).
  2. **4 KPI Cards:** `Total Orders`, `Pending Action`, `Active / In Transit`, `Delivered`.
  3. Filter bar: status tabs (`All`, `Pending`, `Confirmed`, `In Transit`, `Delivered`) + search (`order ID, crop...`).
  4. **Orders Table:** Thumbnail + ID + qty, Supplier/Buyer, District, UGX Amount, Status pill, `Details` action.
  5. **Order Detail Modal:** Metadata summary, notes, farmer status progression buttons (`Confirm Order` → `Mark In Transit` → `Mark Delivered`), cross-links to **Message** (`/dashboard/messages`) and **View Invoice** (`/dashboard/invoices`).
- **Mobile Adaptation:** KPIs `2×2`; table scrolls smoothly inside card wrapper; modal fits `90dvh` with vertical scroll.

### Screen 10: Market Intelligence (`/dashboard/prices`)
- **Purpose:** Compare UGX/kg wholesale prices, toggle crop trends, inspect top crops share, and export spreadsheets.
- **Desktop Layout:**
  1. Header + **`Export CSV`** button + Timeframe select (`Last 3 / 6 / 12 Months`).
  2. **Balanced 5-Card KPI Row (`xl:grid-cols-5`):** `Maize`, `Beans`, `Groundnuts`, `Arabica Coffee`, `Market Demand: High`.
  3. **Charts Split (`7/5`):** Left **Crop Price Trends** multi-series SVG chart with clickable toggle pills (`Maize`, `Beans`, `Groundnuts`, `Rice`, `Coffee`) and **dynamic Y-axis auto-scaling**; Right **Top Crops Donut Chart** (`Maize 34%`, `Beans 26%`, `Groundnuts 22%`, `Coffee 18%`).
  4. **Regional Market Prices Table:** `Crop`, `Category`, `Kampala`, `Jinja`, `Mbale`, `Soroti`, `Iganga`, `Change`, `Demand`.
- **Mobile Adaptation:** KPIs wrap `5 → 3 → 2 → 1`; chart legend pills wrap; table scrolls horizontally with crisp `whitespace-nowrap` cells.

### Screen 11: AI Agricultural Assistant (`/dashboard/assistant`)
- **Purpose:** Grounded conversational advisor for agronomy, pest prevention, harvest timing, and Eastern Uganda prices.
- **Desktop Layout (`h-[calc(100vh-140px)]` card):**
  1. Header: Title, subtitle, live engine badge (`Gemini AI`, `OpenAI`, or `Local Market Data`).
  2. Scrollable chat canvas: User bubbles right-aligned (`#DDF5E6` tint + initials avatar); Assistant bubbles left-aligned (`#EFF7F2` tint + sprout avatar) with optional **Related insights** checkmark list.
  3. Horizontal **Quick Prompts** chip row (`Best time to sell maize in Jinja?`, `Groundnuts prices in Soroti?`, etc.).
  4. Composer: Full-width text input + `#0E7A3D` Send icon button.
- **States:** Typing bounce indicator, graceful offline fallback reply if `/api/assistant` is unreachable.
- **Mobile Adaptation:** Uses `100dvh-130px` so mobile keyboards don't push the input off-screen; bubbles expand to `max-w-[88%]`.

### Screen 12: Admin Dashboard (`/dashboard/admin`)
- **Purpose:** Platform governance — user oversight, live listing verification, financial reports, and system health.
- **Desktop Layout:**
  1. Header + `Open NGO Dashboard →`.
  2. **3 KPI Cards:** `1.2K Users`, `6 Branches`, `98% Active`.
  3. **Management Split (`5/7`):**
     - Left **Platform Management Menu:** `Manage Users`, `Manage Products`, `View Reports`, `System Settings` (active row highlighted `#E6F5EC`).
     - Right **Interactive Detail Panel:**
       - *Users:* Accounts table (`User`, `Role`, `Region`, `Status`).
       - *Products:* Live list from `AppDataContext` with working **`Approve` / `Verified ✓`** toggles (syncs immediately with `/marketplace` verification shields).
       - *Reports:* Trade volume & monthly payouts summary.
       - *Settings:* System health status cards (API, DB backups, Mobile Money sandbox).
- **Mobile Adaptation:** Stacks menu above detail panel; product cards collapse to `1 col`; tables scroll horizontally.

### Screen 13: Profile Settings (`/dashboard/settings`)
- **Purpose:** Update user identity, Mobile Money contact, theme preference, notification alerts, and password.
- **Desktop Layout (`max-w-4xl` stacked form sections):**
  1. **Profile Details Card (`2-col`):** First Name, Last Name, Email, Phone (Mobile Money), Primary District, Farm / Business Name — updates `AuthContext` + top bar immediately on save.
  2. **Appearance Card (`2-col`):** Visual **Light Mode** vs **Dark Mode** cards synced with `ThemeContext`.
  3. **Notifications & Alerts Card:** Toggle rows for Order updates, Daily UGX price alerts, SMS advisories, Partner programs.
  4. **Security Card (`2-col`):** New Password & Confirm Password.
  5. Sticky/bottom-aligned **`Save Changes`** CTA with inline green success banner.
- **Mobile Adaptation:** Every `2-col` pair collapses to `1-col`; notification toggles keep full-width touch targets.

*(Supporting dedicated routes also exist for `/dashboard/production`, `/dashboard/crops`, `/dashboard/add-product`, `/dashboard/messages`, `/dashboard/payments`, `/dashboard/invoices`, `/dashboard/favourite`, and `/dashboard/market`.)*

---

## 5. Database Entity-Relationship (ER) Diagram

> [!IMPORTANT]
> The diagram below reconciles the existing MySQL schema in [schema.sql](file:///c:/Users/ADMIN/Desktop/Geo%20Agro/FieldSignal360/database/schema.sql) with the **recommended target upgrades** required for full Uganda production parity:
> - Add `'ngo'` to `users.role` ENUM
> - Switch default `currency` from `'USD'` → `'UGX'` and seed Eastern Uganda districts
> - Add `crop_categories` (6 categories with `priority_tier`)
> - Add `farming_method`, `is_method_verified`, `product_form`, and `proof_tx_signature` to `produce_listings`
> - Add `ngo_programs` and `saved_items` tables

```mermaid
erDiagram
  USERS ||--o| FARMER_PROFILES : "has"
  USERS ||--o| BUYER_PROFILES : "has"
  USERS ||--o{ FARMS : "owns"
  USERS ||--o{ NOTIFICATIONS : "receives"
  USERS ||--o{ MESSAGES : "sends"
  USERS ||--o{ AI_REPORTS : "generates"
  USERS ||--o{ SAVED_ITEMS : "bookmarks"
  USERS ||--o{ NGO_PROGRAMS : "manages"

  LOCATIONS ||--o{ FARMS : "locates"
  LOCATIONS ||--o{ MARKET_PRICES : "tracks"
  LOCATIONS ||--o{ NGO_PROGRAMS : "covers"

  CROP_CATEGORIES ||--o{ CROPS : "groups"
  CROPS ||--o{ FARM_CROPS : "planted_as"
  CROPS ||--o{ MARKET_PRICES : "priced_in"

  FARMS ||--o{ FARM_CROPS : "contains"
  FARMER_PROFILES ||--o{ PRODUCE_LISTINGS : "lists"
  FARM_CROPS ||--o{ PRODUCE_LISTINGS : "supplies"

  PRODUCE_LISTINGS ||--o{ ORDER_ITEMS : "ordered_in"
  PRODUCE_LISTINGS ||--o{ SAVED_ITEMS : "saved_as"
  PRODUCE_LISTINGS ||--o{ CONVERSATIONS : "discusses"

  BUYER_PROFILES ||--o{ ORDERS : "places"
  ORDERS ||--|{ ORDER_ITEMS : "includes"
  ORDERS ||--o{ PAYMENTS : "settled_by"

  CONVERSATIONS ||--|{ MESSAGES : "contains"

  USERS {
    int id PK
    varchar email UK
    varchar password_hash
    varchar first_name
    varchar last_name
    varchar phone
    enum role "farmer|buyer|ngo|admin"
    boolean is_verified
    timestamp created_at
  }

  LOCATIONS {
    int id PK
    varchar country "Uganda"
    varchar region "Eastern|Central|..."
    varchar district "Mbale|Jinja|..."
    decimal latitude
    decimal longitude
  }

  CROP_CATEGORIES {
    int id PK
    varchar slug UK
    varchar name
    enum priority_tier "high_priority|expansion"
    text market_segment
  }

  CROPS {
    int id PK
    int category_id FK
    varchar name UK
    text growing_season
    decimal typical_yield_per_ha
  }

  FARMS {
    int id PK
    int user_id FK
    int location_id FK
    varchar name
    decimal total_area_ha
  }

  FARM_CROPS {
    int id PK
    int farm_id FK
    int crop_id FK
    decimal area_planted
    date planting_date
    date expected_harvest_date
    enum current_status
  }

  FARMER_PROFILES {
    int id PK
    int user_id FK
    varchar business_name
    int years_of_experience
    decimal rating
  }

  BUYER_PROFILES {
    int id PK
    int user_id FK
    varchar business_name
    enum business_type
  }

  PRODUCE_LISTINGS {
    int id PK
    int farmer_profile_id FK
    int farm_crop_id FK
    varchar title
    decimal available_quantity
    varchar unit
    decimal price_per_unit
    varchar currency "UGX"
    date harvest_date
    enum product_form "Fresh|Dried|Processed"
    enum farming_method "Organic|Conventional"
    boolean is_method_verified
    varchar proof_tx_signature "Optional Solana Memo"
    boolean is_active
  }

  ORDERS {
    int id PK
    int buyer_profile_id FK
    varchar order_number UK
    decimal total_amount
    varchar currency "UGX"
    enum status "pending|confirmed|shipped|delivered"
    text shipping_address
  }

  ORDER_ITEMS {
    int id PK
    int order_id FK
    int produce_listing_id FK
    decimal quantity
    decimal price_per_unit
    decimal total_price
  }

  PAYMENTS {
    int id PK
    int order_id FK
    decimal amount
    varchar payment_method "MTN MoMo|Airtel|Bank"
    enum payment_status
    varchar transaction_id
  }

  MARKET_PRICES {
    int id PK
    int crop_id FK
    int location_id FK
    decimal price_per_unit
    varchar unit
    varchar currency "UGX"
    date price_date
  }

  SAVED_ITEMS {
    int id PK
    int user_id FK
    int produce_listing_id FK
    timestamp created_at
  }

  NGO_PROGRAMS {
    int id PK
    int manager_user_id FK
    int location_id FK
    varchar name
    int farmers_reached
    int progress_pct
    enum status
  }

  CONVERSATIONS {
    int id PK
    int user1_id FK
    int user2_id FK
    int produce_listing_id FK
  }

  MESSAGES {
    int id PK
    int conversation_id FK
    int sender_id FK
    text message
    boolean is_read
  }

  NOTIFICATIONS {
    int id PK
    int user_id FK
    varchar title
    enum type
    boolean is_read
  }

  AI_REPORTS {
    int id PK
    int user_id FK
    enum report_type
    text content
  }
```

---

## 6. System Architecture Diagrams

### 6.1 Layered Platform Architecture

```mermaid
flowchart TB
  subgraph Client["Presentation Layer (Next.js 16 / React 19 / TypeScript)"]
    PUB["Public Web: /, /marketplace, /login, /signup"]
    DASH["Role Dashboards: Farmer, Buyer, NGO, Admin"]
    DS["Design System: Tailwind CSS 4 + ThemeContext + AppDataContext"]
  end

  subgraph AppServer["Application & API Layer (Node.js Route Handlers)"]
    AUTH["/api/auth/* (JWT + bcrypt)"]
    PRD["/api/products (Catalog & Verification)"]
    ORD["/api/orders (Orders & Lifecycle)"]
    AI["/api/assistant (Grounded AI Advisor)"]
    WH["Webhook Dispatcher (src/lib/webhooks.ts)"]
  end

  subgraph Data["Data & Batch Analytics"]
    SQL[("MySQL 8.4 (database/schema.sql)")]
    PY["Python Analytics (analytics/price_forecast.py)"]
    R["R Seasonal Reports (analytics/seasonal_report.R)"]
    CSV["Excel / CSV Exports (UTF-8 BOM)"]
  end

  subgraph Plugins["Modular External Plug-Ins"]
    LLM["Google AI (Gemini) / OpenAI API"]
    N8N["n8n Automation (SMS / Email Alerts)"]
    QB["QuickBooks Online API (Draft Invoices)"]
    SOL["Solana Devnet (Memo Proof Digest)"]
  end

  subgraph Deploy["DevOps & Cloud Exercises (One at a Time)"]
    GIT["Git / GitHub"]
    DOC["Docker Container Image"]
    CLD["GCP Cloud Run  |  AWS App Runner  |  Azure Container Apps"]
  end

  PUB --> DS
  DASH --> DS
  Client --> AUTH & PRD & ORD & AI
  AUTH & PRD & ORD <--> SQL
  AI --> LLM
  AI -.->|"Fallback"| SQL
  ORD --> WH --> N8N --> QB
  SQL --> PY & R --> CSV
  PRD -.->|"SHA-256 Digest"| SOL
  GIT --> DOC --> CLD
```

### 6.2 Core Order & Verification Sequence

```mermaid
sequenceDiagram
  actor F as Farmer
  actor A as Admin
  actor B as Buyer
  participant UI as Next.js UI
  participant API as API Routes
  participant DB as MySQL / Store
  participant N8N as n8n / QuickBooks

  F->>UI: Submit Add Produce (/dashboard/add-product)
  UI->>API: POST /api/products (is_method_verified: false)
  API->>DB: Insert listing
  A->>UI: Click Approve in /dashboard/admin
  UI->>API: PATCH /api/products (is_method_verified: true)
  API->>DB: Update verification badge
  B->>UI: Filter Marketplace & click Request Order
  UI->>API: POST /api/orders (UGX total)
  API->>DB: Persist order
  API-->>N8N: Non-blocking order.created webhook
  N8N-->>F: Email / SMS alert
  N8N-->>QB: Draft invoice sync
```

---

## 7. Open Design Decisions to Confirm Before Next Build Phase

1. **Product Details Route:** Keep Product Details as a fast modal on `/marketplace`, or add a dedicated shareable route `/marketplace/[id]` (better for WhatsApp sharing & SEO)?
2. **Database Migration:** Apply the `UGX`, `'ngo'` role, `crop_categories`, `farming_method`, `product_form`, `ngo_programs`, and `saved_items` upgrades directly to `database/schema.sql` + create `database/seed.sql`?
3. **Production Auth Gate:** Keep demo role buttons visible on `/login` while toggling real SQL authentication via `DATABASE_URL`?
4. **Image Optimization:** Compress and convert `public/images/*.jpg` to WebP/Next `<Image>` for faster loading on 3G/4G connections in Eastern Uganda?
