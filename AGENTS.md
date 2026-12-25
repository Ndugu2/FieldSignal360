<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# FieldSignal 360 - Project Documentation

## Overview

FieldSignal 360 is an AI-Powered Business Operations, Automation and Intelligence Platform that connects farmers with buyers through a marketplace, provides farm management dashboards, and offers AI-powered market intelligence.

## Technology Stack

### Frontend
- **Framework**: Next.js 16.5.3 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4.3.3
- **UI Components**: Custom components based on Shadcn UI patterns
- **Icons**: Lucide React

### Backend
- **API**: Next.js API Routes (Node.js)
- **Database Schema**: SQL (see `database/schema.sql`)

## Project Structure

```
fieldsignal360/
├── database/
│   └── schema.sql              # Complete database schema based on ERD
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── users/          # User management API
│   │   │   ├── products/       # Product listing API
│   │   │   └── orders/         # Order management API
│   │   ├── dashboard/          # Farmer dashboard pages
│   │   ├── login/              # Login page
│   │   ├── marketplace/        # Buyer marketplace
│   │   ├── signup/             # Registration page
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Landing page
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── dashboard/          # Dashboard components
│   │   ├── layout/             # Navbar, Footer
│   │   ├── marketplace/        # Product cards
│   │   └── ui/                 # Reusable UI components
│   ├── lib/
│   │   └── utils.ts            # Utility functions
│   └── types/
│       └── index.ts            # TypeScript type definitions
└── package.json
```

## Development Commands

### Start Development Server
```bash
npm run dev
```
The application will be available at `http://localhost:3000`

### Build for Production
```bash
npm run build
```

### Run Production Server
```bash
npm start
```

### Lint Code
```bash
npm run lint
```

## Database Setup

The database schema is defined in `database/schema.sql`. To set up the database:

1. Create a MySQL/PostgreSQL database
2. Run the schema SQL file to create all tables
3. Configure environment variables for database connection

## API Endpoints

### Users API
- `GET /api/users` - Get all users
- `POST /api/users` - Create a new user

### Products API
- `GET /api/products` - Get all products (supports query params: category, search)
- `POST /api/products` - Create a new product listing

### Orders API
- `GET /api/orders` - Get orders (supports query params: buyer_id, status)
- `POST /api/orders` - Create a new order

## Pages

### Public Pages
- `/` - Landing page with hero section and featured products
- `/login` - User login page
- `/signup` - User registration page
- `/marketplace` - Product marketplace with search and filters

### Dashboard Pages
- `/dashboard` - Farmer dashboard with production overview, weather, tasks
- `/dashboard/add-product` - Product listing form for farmers
- `/dashboard/market` - MarketEase-style dashboard with income/stock monitoring
- `/dashboard/prices` - AgroPrecios-style price analytics dashboard
- `/dashboard/assistant` - FarmMemory AI assistant chat interface
- `/dashboard/production` - Uganda Agricultural Dashboard with production analytics
- `/dashboard/categories` - Category management (planned)
- `/dashboard/orders` - Order management (planned)
- `/dashboard/customers` - Customer management (planned)
- `/dashboard/favourite` - Favorite items (planned)
- `/dashboard/messages` - Messaging system (planned)
- `/dashboard/feedback` - Feedback management (planned)
- `/dashboard/crops` - Crop management (planned)
- `/dashboard/soil-water` - Soil and water monitoring (planned)
- `/dashboard/weather` - Weather information (planned)
- `/dashboard/equipment` - Equipment management (planned)
- `/dashboard/tasks` - Task management (planned)
- `/dashboard/labor` - Labor management (planned)
- `/dashboard/reports` - Reports and analytics (planned)
- `/dashboard/settings` - Account settings (planned)

## Development Roadmap

### Phase 1: Foundation (Completed)
- ✅ Project setup with Next.js and TypeScript
- ✅ Tailwind CSS configuration
- ✅ Database schema design
- ✅ Basic UI components
- ✅ Landing page
- ✅ Authentication pages
- ✅ Marketplace page
- ✅ Farmer dashboard
- ✅ Basic API structure

### Phase 2: Authentication & Users (Completed)
- ✅ Implement actual authentication (JWT/session)
- ✅ User profile management
- ✅ Role-based access control
- ✅ Protected routes wrapper
- ✅ Login/Register API endpoints
- ✅ Token management with localStorage
- ✅ Navbar integration with user state
- ✅ Backend repository layer with PostgreSQL support
- ✅ Permission-based API protection
- [ ] Email verification

### Phase 3: Marketplace Features (Completed)
- ✅ Product listing creation for farmers (connected to /api/listings)
- ✅ Marketplace filters (category, district, price, form, method)
- ✅ Product detail page (/marketplace/[id])
- [ ] Shopping cart functionality
- [ ] Order placement flow
- [ ] Payment integration
- [ ] Real-time chat between farmers and buyers

### Phase 4: Dashboard Enhancements (Completed)
- ✅ Crops management page (connected to /api/crops)
- ✅ Farms registration page (connected to /api/farms)
- ✅ Farmer/Buyer profile management (connected to /api/farmers, /api/buyers)
- ✅ Settings page (connected to /api/users/me)
- ✅ Backend data source with PostgreSQL fallback
- [ ] Real-time data integration
- [ ] IoT sensor data display
- [ ] Advanced analytics charts
- [ ] Task scheduling and reminders

### Phase 5: AI & Intelligence
- [ ] Market price analysis
- [ ] Demand forecasting
- [ ] Crop recommendations
- [ ] AI-powered business reports

### Phase 6: Automation
- [ ] n8n workflow integration
- [ ] Automated notifications
- [ ] Invoice generation
- [ ] QuickBooks integration

### Phase 7: Deployment
- [ ] Docker containerization
- [ ] AWS/Azure/GCP deployment
- [ ] CI/CD pipeline setup
- [ ] Production database setup

## Notes

- The current implementation uses mock data in API routes. In production, these should connect to a real database.
- Images are sourced from Unsplash for demonstration purposes.
- The dashboard sidebar is hidden on mobile - responsive navigation needs to be implemented.
- Authentication is not yet implemented - forms are UI only.
