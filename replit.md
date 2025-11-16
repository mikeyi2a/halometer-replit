# HaloMeter - Spiritual Song Analysis Application

## Overview

HaloMeter is a web application that analyzes songs for spiritual and demonic influence using AI-powered analysis. The application evaluates songs across four weighted dimensions (Lyrics 40%, Artist History 25%, Sound 20%, Visuals 15%) and provides a comprehensive spiritual analysis score ranging from 0-100, categorized into five distinct tiers from "Celestial Harmony" to "Infernal Anthems."

The application features a dark, mystical aesthetic with a modern SaaS interface, combining spiritual analysis visualization with data-driven insights. Users can search for songs, view detailed analysis breakdowns, and maintain a history of their analyses.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System:**
- React 18.3.1 with TypeScript for type-safe component development
- Vite 5.4.1 with React SWC plugin for fast build times and hot module replacement
- Wouter for lightweight client-side routing (single-page application)

**State Management:**
- React Query (@tanstack/react-query) for server state management and API caching
- Local React hooks (useState, useEffect) for component-level state
- localStorage for persistent data (analysis history, user preferences)

**UI Component System:**
- shadcn/ui components built on Radix UI primitives for accessibility
- Tailwind CSS with CSS variables for theming and styling
- Custom design system following "New York" style with dark theme only
- Figtree font for UI elements, JetBrains Mono for data/scores

**Key Design Decisions:**
- Dark-first design (no light mode) with mystical/spiritual aesthetic
- Three-column grid layout: collapsible left sidebar, flexible main content, fixed right sidebar
- Custom color palette with five tier-specific colors for spiritual scoring visualization
- Responsive design using Tailwind breakpoints

### Backend Architecture

**Server Framework:**
- Express.js server with TypeScript
- Vite middleware integration for development (HMR support)
- RESTful API design pattern

**Core Services:**
1. **Analysis Service** (`server/services/analysisService.ts`): Main orchestration layer that coordinates song analysis workflow
2. **Genius Service** (`server/services/geniusService.ts`): Handles song metadata and lyrics fetching from Genius API and fallback lyrics APIs
3. **Gemini Analysis Service** (`server/services/geminiAnalysisService.ts`): AI-powered analysis using Gemini 2.5 Flash model (with deterministic fallback)
4. **Content Detection Service** (`server/services/contentDetection.ts`): Pattern matching for devil references and sexual content detection

**Analysis Flow:**
1. User submits song title and artist (optional manual lyrics)
2. Genius API search for song metadata
3. Fallback lyrics fetching from multiple sources (lyrics.ovh, some-random-api, lyrist)
4. Content detection (devil references, sexual content)
5. AI analysis via Gemini or deterministic fallback
6. Weighted scoring calculation across four categories
7. Tier classification (0-20, 21-40, 41-60, 61-80, 81-100)

**Graceful Degradation:**
- All external API calls have fallback mechanisms
- Analysis continues even if Genius API fails
- Deterministic analysis used when AI service unavailable
- Manual lyrics input option for when automated fetching fails

### Data Storage Solutions

**Current Implementation:**
- PostgreSQL database (Neon Database with serverless driver)
- Drizzle ORM for type-safe database operations
- DatabaseStorage class implementing all CRUD operations
- localStorage for client-side temporary history (non-authenticated users)

**Database Schema:**
- `users` table: Stores user accounts from Replit Auth (id, email, firstName, lastName, profileImageUrl)
- `sessions` table: Stores Express session data for authentication (required for Replit Auth)
- `savedAnalyses` table: Stores user's saved song analyses with full analysis data as JSONB
- All tables use UUID primary keys with `gen_random_uuid()` defaults
- Foreign key relationships: savedAnalyses references users with cascade deletion

**Storage Operations:**
- User operations: getUser, upsertUser (for Replit Auth integration)
- Saved analyses: getSavedAnalyses, createSavedAnalysis, deleteSavedAnalysis, updateAnalysisVisibility
- Session management: Handled automatically by connect-pg-simple

### Authentication and Authorization

**Current Implementation:**
- Replit Auth (OpenID Connect) for user authentication
- Support for Google, GitHub, X, Apple, and email/password login
- Session-based authentication with PostgreSQL session store
- Secure session cookies with 7-day TTL
- Automatic token refresh handling

**Authentication Flow:**
1. User clicks login → redirects to /api/login
2. Replit Auth handles OAuth flow with selected provider
3. User data upserted to database on successful login
4. Session created and stored in PostgreSQL
5. User redirected back to application

**Protected Routes:**
- `/api/auth/user`: Get current user data
- `/api/saved-analyses`: CRUD operations for saved analyses
- All protected routes use `isAuthenticated` middleware

**Public Routes:**
- `/api/analyze`: Song analysis (available to all users)
- `/api/shared/:id`: Public shared analyses

## External Dependencies

### Third-Party APIs

1. **Genius API**
   - Purpose: Song metadata and search
   - Endpoint: `https://api.genius.com`
   - Authentication: Client token (hardcoded)
   - Fallback: Graceful degradation to manual input

2. **Lyrics APIs (Fallback Chain)**
   - lyrics.ovh: `https://api.lyrics.ovh/v1/{artist}/{songTitle}`
   - some-random-api: `https://some-random-api.com/lyrics?title={songTitle} {artist}`
   - lyrist: `https://lyrist.vercel.app/api/{artist}/{songTitle}`

3. **Gemini AI (via Replit AI Integrations)**
   - Model: gemini-2.5-flash
   - Purpose: Structured spiritual analysis generation
   - Authentication: Replit AI Integrations (environment variables)
   - Fallback: Deterministic analysis algorithm
   - Configuration: Low temperature (0.2) for consistent outputs

### UI Component Libraries

- **Radix UI**: Accessible, unstyled component primitives (accordions, dialogs, dropdowns, etc.)
- **Lucide React**: Icon library for consistent iconography
- **Recharts**: Data visualization for category score breakdowns
- **Framer Motion**: Animation library (included but minimal usage)
- **React Hook Form + Zod**: Form validation and schema validation

### Build & Development Tools

- **TypeScript**: Type safety across client and server
- **Vite**: Build tool with dev server and HMR
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS with Autoprefixer**: CSS processing
- **ESBuild**: Server bundle compilation for production

### Environment Variables

Required for full functionality:
- `DATABASE_URL`: PostgreSQL connection string (prepared but not required)
- `AI_INTEGRATIONS_GEMINI_API_KEY`: Gemini AI access (uses fallback if missing)
- `AI_INTEGRATIONS_GEMINI_BASE_URL`: Gemini API endpoint

### Design System

- Custom color palette with tier-specific colors (5 tiers)
- Border radius: Large (20px) for cards, medium (20px) for buttons
- Spacing scale: Consistent Tailwind units (2, 4, 6, 8, 12, 16, 20, 24, 32)
- Dark theme only with deep black backgrounds (#0a0a0a) and elevated surfaces (#131516)
- Typography: Font hierarchy from xs to 4xl with semantic sizing