# HaloMeter Design Guidelines

## Design Approach
**Reference-Based:** Dark, mystical aesthetic inspired by spiritual analysis tools with modern SaaS polish. Think Spotify's dark mode meets spiritual/occult visualization tools with data-driven dashboards.

## Layout System

### Three-Column Grid Architecture
- **Left Sidebar:** 320px expanded / 80px collapsed with smooth transitions
- **Main Content:** Flexible width, centered focus area
- **Right Sidebar:** 300px fixed, always visible
- Sidebar collapse animation: 300ms ease-in-out

### Spacing Scale
Primary Tailwind units: **2, 4, 6, 8, 12, 16, 20, 24, 32**
- Component padding: p-6 to p-8
- Section spacing: py-12 to py-20
- Card gaps: gap-4 to gap-6

## Color Palette

### Core Colors (Dark Theme Only)
- **Background:** `#0a0a0a` (deepest black)
- **Card Background:** `#131516` (elevated surface)
- **HaloMeter Blue:** `#4461F2` (accent interactions)
- **Primary Purple:** `#8b5cf6` (primary actions, gradients)
- **Borders:** `rgba(255, 255, 255, 0.08)` (0.5px subtle lines)

### Tier Color System
- **Celestial (0-20):** `#91F291` 🕊️ (soft green)
- **Neutral (21-40):** `#C7C7C7` 🌍 (gray)
- **Shadowed (41-60):** `#FFD166` 🌒 (warm yellow)
- **Occult (61-80):** `#FF6B6B` 🕷️ (danger red)
- **Infernal (81-100):** `#B7094C` 🔥 (deep crimson)

## Typography

### Font Families
- **Sans-serif:** Figtree (primary UI font)
- **Monospace:** JetBrains Mono (scores, data)

### Hierarchy
- **Hero Text:** 3xl to 4xl, font-semibold
- **Section Headers:** xl to 2xl, font-semibold
- **Card Titles:** lg, font-medium
- **Body Text:** base, font-normal
- **Captions/Metadata:** sm to xs, text-muted-foreground

## Core Components

### Logo (HaloMeterLogo)
- Circular gradient design with "H" initial
- Purple gradient (#8b5cf6 to #4461F2)
- Subtle pulse animation on hover
- Size: 40px standard, scales to 80px in collapsed sidebar

### Cards
- Border radius: **20px** (all cards, inputs, buttons)
- Border: 0.5px solid rgba(255, 255, 255, 0.08)
- Background: Card color (#131516)
- Padding: p-6
- Shadow: Minimal, subtle glow on hover

### Search Interface
- Prominent search form with two inputs (song title, artist)
- Collapsible "Manual Lyrics Input" textarea with smooth accordion
- Large "Analyze Song" button with purple gradient
- Clean, spacious layout with clear labels

### Analysis Result Cards
Four category cards displayed prominently:
1. **Lyrics Card** (40% badge)
   - Devil references in red warning box
   - Sexual content in pink warning box with 1.5x multiplier badge
   - Key phrases highlighted
2. **Artist History Card** (25% badge)
   - Bullet points for background items
3. **Sound Analysis Card** (20% badge)
   - Musical elements list
4. **Visuals Card** (15% badge)
   - Imagery descriptions

### Right Sidebar Summary
- Large tier emoji at top (size: 4xl to 5xl)
- Overall score display: monospace, 3xl, color-coded
- Horizontal bar chart (Recharts) showing all 4 categories
- Compact, scannable design

### History Items
- Clickable cards showing: tier emoji, song/artist, score percentage, timestamp
- "Reanalyze" button on hover
- Compact list design, scrollable

### PixelCanvas Background
- Animated pixel effect during loading states
- Purple gradient colors matching theme
- Appears behind loading messages and welcome screen

## Animations

### Minimal, Purposeful Motion
- **Sidebar collapse:** 300ms ease-in-out
- **Card hover:** Subtle border glow, no movement
- **Logo pulse:** Gentle radial pulse on hover
- **Loading states:** PixelCanvas subtle animation
- **Transitions:** All interactive elements use transition-all duration-300

**NO scroll-based animations, NO excessive motion**

## Visual Hierarchy

### Information Architecture
1. **Primary Focus:** Analysis results (main content area)
2. **Quick Reference:** Score summary (right sidebar, always visible)
3. **Context:** History and navigation (left sidebar, collapsible)

### Content Density
- Generous whitespace between sections
- Cards clearly separated (gap-6)
- Text never feels cramped (adequate line-height)
- Breathing room around all interactive elements

## Special UI Elements

### Warning Indicators
- **Devil References:** Red border card with red-500 text highlights
- **Sexual Content:** Pink border card with pink-400 text + "1.5x Multiplier" badge

### Loading States
- PixelCanvas background
- Brain/PlayCircle icon (Lucide)
- Message: "Real AI Analysis in Progress..." or "Demo Analysis in Progress..."
- Progress indication optional

### Welcome Screen
- Tier system explanation with all 5 emoji tiers
- Example score ranges
- Call-to-action to search first song
- PixelCanvas subtle background

## Accessibility

- High contrast text (white on dark backgrounds)
- Minimum 0.5px borders for definition
- Clear focus states on all interactive elements
- Semantic HTML structure throughout
- Screen reader friendly labels

## Images
**No images required.** This is a data-focused analysis tool using:
- Lucide React icons for UI elements
- Tier emojis for visual classification (🕊️🌍🌒🕷️🔥)
- Charts for data visualization
- PixelCanvas for atmospheric loading states