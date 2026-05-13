# Coredge Cloud Portal — Design System

**Version:** 1.0.0
**Brand:** Coredge
**Stack:** React + CSS Custom Properties
**Fonts:** Montserrat (headings / labels) · Nunito (body / descriptions)

---

## 1. Brand Identity

### Logo
- Mark: Gradient "C" — left arc lime-green `#96CC2A` → right arc teal `#00B5AD`
- Wordmark: "COREDGE" in Montserrat SemiBold, white on dark sidebar
- Minimum clear space: `16px` on all sides
- Do not recolor or distort the gradient mark

---

## 2. Color Palette

### Brand Tokens
| Token | Value | Usage |
|---|---|---|
| `--color-brand-teal` | `#00B09B` | Primary actions, active nav, CTA buttons |
| `--color-brand-lime` | `#8FCC28` | Accent, badges, highlights |
| `--color-brand-gradient` | `linear-gradient(135deg, #96CC2A, #00B5AD)` | Logo mark, hero accents |

### Sidebar (Dark Surface)
| Token | Value | Usage |
|---|---|---|
| `--color-sidebar-bg` | `#141F1A` | Sidebar background |
| `--color-sidebar-hover` | `#1E3028` | Nav item hover state |
| `--color-sidebar-active-bg` | `#2A4535` | Active nav item background |
| `--color-sidebar-active-bar` | `#00B09B` | Active indicator left bar |
| `--color-sidebar-text` | `#A8BDB6` | Default nav text |
| `--color-sidebar-text-active` | `#FFFFFF` | Active nav text |
| `--color-sidebar-icon` | `#6B8F84` | Default nav icon |
| `--color-sidebar-icon-active`| `#00B09B` | Active nav icon |
| `--color-sidebar-section` | `#4A6B5E` | Section label text (RESOURCES) |
| `--color-sidebar-border` | `#1E3028` | Dividers within sidebar |

### Surface & Background (Main Area)
| Token | Value | Usage |
|---|---|---|
| `--color-surface-bg` | `#F4F7F9` | App canvas |
| `--color-surface-0` | `#FFFFFF` | Cards, panels |
| `--color-surface-1` | `#F0F4F8` | Subtle grouped sections |
| `--color-border` | `#E2E8ED` | Card borders, dividers |
| `--color-border-focus` | `#00B09B` | Input focus ring |

### Header
| Token | Value | Usage |
|---|---|---|
| `--color-header-bg` | `#FFFFFF` | Top bar background |
| `--color-header-border` | `#E2E8ED` | Bottom border of header |

### Text
| Token | Value | Usage |
|---|---|---|
| `--color-text-primary` | `#1A2B3C` | Page titles, primary content |
| `--color-text-secondary` | `#4B6278` | Subtitles, descriptions |
| `--color-text-muted` | `#8FA3B1` | Placeholders, helper text |
| `--color-text-link` | `#00B09B` | Links ("Explore Service →") |

### Semantic / Status
| Token | Value | Usage |
|---|---|---|
| `--color-success` | `#10B981` | Running state, success |
| `--color-success-bg` | `#ECFDF5` | Running badge background |
| `--color-warning` | `#F59E0B` | Warning state |
| `--color-warning-bg` | `#FFFBEB` | Warning badge background |
| `--color-error` | `#EF4444` | Stopped / error state |
| `--color-error-bg` | `#FEF2F2` | Error badge background |
| `--color-info` | `#3B82F6` | Informational |
| `--color-info-bg` | `#EFF6FF` | Info badge background |

### Category Accent Colors (Service Icons / Badges)
| Category | Icon Color | Badge BG |
|---|---|---|
| Compute | `#3B82F6` (blue) | `#EFF6FF` |
| Storage | `#F59E0B` (amber) | `#FFFBEB` |
| Networking | `#10B981` (green) | `#ECFDF5` |
| Security | `#8B5CF6` (purple) | `#F5F3FF` |
| Monitoring | `#EC4899` (pink) | `#FDF2F8` |
| Database | `#06B6D4` (cyan) | `#ECFEFF` |

### Configuration Summary Panel
| Token | Value | Usage |
|---|---|---|
| `--color-summary-gradient-from` | `#6C63FF` | Left gradient stop |
| `--color-summary-gradient-to` | `#A78BFA` | Right gradient stop |
| `--color-summary-text` | `#FFFFFF` | Text on gradient header |

---

## 3. Typography

### Font Stack
```css
--font-heading: 'Montserrat', system-ui, sans-serif;  /* weights: 500, 600, 700 */
--font-body:    'Nunito', system-ui, sans-serif;       /* weights: 400, 500, 600 */
```

### Scale
| Token | Size | Weight | Line Height | Usage |
|---|---|---|---|---|
| `--text-xs` | `11px` | 500 | 1.4 | Labels, section headers |
| `--text-sm` | `12px` | 400 | 1.5 | Helper text, nav sub-items |
| `--text-base` | `14px` | 400 | 1.6 | Body, descriptions, form labels |
| `--text-md` | `15px` | 500 | 1.5 | Nav items, sub-headings |
| `--text-lg` | `18px` | 600 | 1.4 | Card titles, section titles |
| `--text-xl` | `22px` | 700 | 1.3 | Page titles |
| `--text-2xl` | `28px` | 700 | 1.2 | Dashboard hero headings |

### Rules
- **Headings** (page titles, card titles): Montserrat
- **Body** (descriptions, form labels, nav text, helper): Nunito
- **Monospace** (CIDR, IDs, code): `'Fira Code', monospace`
- Letter spacing for section labels (RESOURCES): `0.08em` uppercase

---

## 4. Spacing Scale

```
--space-1:  4px
--space-2:  8px
--space-3:  12px
--space-4:  16px
--space-5:  20px
--space-6:  24px
--space-8:  32px
--space-10: 40px
--space-12: 48px
--space-16: 64px
```

### Layout Dimensions
| Token | Value |
|---|---|
| `--sidebar-width` | `240px` |
| `--sidebar-collapsed-width` | `60px` |
| `--header-height` | `60px` |
| `--content-max-width` | `1280px` |
| `--card-radius` | `10px` |
| `--input-radius` | `8px` |
| `--button-radius` | `8px` |
| `--badge-radius` | `6px` |

---

## 5. Elevation / Shadow
```
--shadow-sm:  0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
--shadow-md:  0 4px 12px rgba(0,0,0,0.08);
--shadow-lg:  0 8px 24px rgba(0,0,0,0.12);
--shadow-focus: 0 0 0 3px rgba(0,176,155,0.25);
```

---

## 6. Component Inventory

### 6.1 Sidebar Navigation
- **Width:** 240px (expanded), 60px (collapsed)
- **Background:** `--color-sidebar-bg` (#141F1A)
- **Logo area:** 60px tall, padded 20px horizontal
- **Section labels:** 11px Montserrat, uppercase, letter-spacing 0.08em, `--color-sidebar-section`
- **Nav item height:** 44px, padding 0 16px
- **Active state:** Left 3px bar in `--color-brand-teal`, background `--color-sidebar-active-bg`
- **Collapse toggle:** Small arrow button at top-right of sidebar edge

### 6.2 Header / Top Bar
- **Height:** 60px
- **Background:** White, bottom border `--color-header-border`
- **Left:** Org breadcrumb (building icon + org name / project selector)
- **Center:** Region selector pill (flag + region name)
- **Right:** Search bar, Switch to Admin link, Create split-button, User avatar
- **Create button:** `--color-brand-teal` background, white text, dropdown caret

### 6.3 Breadcrumb
- Separator: `>` chevron, `--color-text-muted`
- Clickable ancestors: `--color-text-link`
- Current page: `--color-text-primary`, not clickable
- Home: house icon

### 6.4 Page Header
- Icon: 40×40px rounded square, brand teal background with white icon
- Title: 22px Montserrat Bold, `--color-text-primary`
- Subtitle: 14px Nunito, `--color-text-secondary`
- Back arrow: Left of title block, `--color-text-secondary`

### 6.5 Stat Card
- Border: 1px `--color-border`, radius `--card-radius`
- Left-colored icon: 36px circle, semantic color background + icon
- Count: 24px Montserrat Bold
- Label: 13px Nunito, `--color-text-secondary`
- States: Total (neutral), Running (success), Warning (warning), Stopped (error)

### 6.6 Service Card
- Border: 1px `--color-border`
- Category badge: top-right, pill with category color
- Illustration icon: 56×56px
- Title: 16px Montserrat SemiBold
- Subtitle (acronym): 12px Nunito, muted
- Description: 13px Nunito, 3-line clamp
- CTA: "Explore Service →" link in `--color-text-link`
- Add icon (+): top-right green `+`

### 6.7 Quick Action Card
- Border: 1px `--color-border`, dashed style on hover
- Left icon: colored `+` per category
- Label: "Create [Service Name]"
- Arrow: →

### 6.8 Buttons
| Variant | Background | Text | Border |
|---|---|---|---|
| Primary | `--color-brand-teal` | White | none |
| Secondary | White | `--color-brand-teal` | `--color-brand-teal` |
| Danger | `--color-error` | White | none |
| Ghost | Transparent | `--color-text-secondary` | `--color-border` |
| Split | Primary + caret dropdown | — | — |

- Height: 36px (default), 32px (sm), 44px (lg)
- Padding: 0 16px
- Radius: `--button-radius`
- Icon prefix: 16px, gap 8px

### 6.9 Form Inputs
- Height: 40px
- Border: 1px `--color-border`
- Radius: `--input-radius`
- Focus: `--color-border-focus` border + `--shadow-focus`
- Placeholder: `--color-text-muted`
- Label: 13px Montserrat Medium, `--color-text-primary`, margin-bottom 6px
- Required asterisk: `--color-error`
- Disabled: `--color-surface-1` background, muted text

### 6.10 Stepper / Step Card
- Step indicator: 28px circle, `--color-brand-teal` fill, white number
- Completed step: checkmark icon
- Step title: 15px Montserrat SemiBold
- Step subtitle: 13px Nunito, muted
- Card container: white, border, radius 10px, padding 24px
- Cards stack vertically with 16px gap

### 6.11 Configuration Summary Panel
- Header: gradient `--color-summary-gradient-from` → `--color-summary-gradient-to`
- Icon + title: white, 16px Montserrat SemiBold
- Body: white background, each row is label + value pairs
- CTA button: `--color-brand-teal`, full width, at bottom
- Width: ~320px, sticky on right column

### 6.12 Badge / Tag
- Variants: category color (Compute, Storage, etc.), status (success, warning, error)
- Height: 22px, padding 0 10px
- Font: 11px Montserrat Medium, uppercase
- Radius: `--badge-radius`

### 6.13 Toggle Switch
- Active: `--color-brand-teal` track
- Inactive: `--color-border`
- Label: "Skipped" / "Required" shown beside toggle

### 6.14 Empty State
- Icon: 48px, `--color-text-muted`
- Title: 16px Montserrat SemiBold
- Description: 14px Nunito, `--color-text-secondary`
- Optional CTA button below

### 6.15 Search Bar
- Full-width, height 40px
- Leading search icon: `--color-text-muted`
- Keyboard shortcut badge: ⌘K, right-aligned, styled as a key

---

## 7. Motion & Animation

```css
--transition-fast:   100ms ease;
--transition-base:   200ms ease;
--transition-slow:   300ms ease-in-out;
```

- Sidebar collapse: `300ms ease-in-out` width transition
- Nav hover: `100ms` background color
- Modal/panel slide-in: `200ms ease` translateX
- Accordion expand: `200ms ease` height

---

## 8. Icon System

Use **Lucide React** as the primary icon library.
- Default size: 18px (nav), 16px (inline), 20px (stat cards), 24px (page headers)
- Stroke width: 1.75px
- Color inherits from parent unless explicitly overridden

---

## 9. Grid & Layout

```
Main Layout:  [Sidebar 240px] [Content flex-1]
Content area: padding 24px
Header:       fixed top, full-width minus sidebar
Card grid:    CSS Grid, repeat(auto-fill, minmax(300px, 1fr)), gap 16px
Stat row:     4-column equal grid, gap 16px
Form layout:  2-column for short fields (Project + Name), 1-column for wide fields
```

---

## 10. Responsive Breakpoints

| Name | Width | Sidebar Behavior |
|---|---|---|
| `mobile` | < 768px | Sidebar hidden, hamburger trigger |
| `tablet` | 768–1024px | Sidebar collapsed (icon only) |
| `desktop` | > 1024px | Sidebar fully expanded |

---

## 11. File Structure (React)

```
src/
├── tokens/
│   ├── colors.js
│   ├── typography.js
│   ├── spacing.js
│   └── index.js
├── styles/
│   └── globals.css          ← all CSS custom properties
├── components/
│   ├── Sidebar/
│   │   ├── Sidebar.jsx
│   │   └── Sidebar.module.css
│   ├── Header/
│   │   ├── Header.jsx
│   │   └── Header.module.css
│   ├── Breadcrumb/
│   │   └── Breadcrumb.jsx
│   ├── PageHeader/
│   │   └── PageHeader.jsx
│   ├── StatCard/
│   │   └── StatCard.jsx
│   ├── ServiceCard/
│   │   └── ServiceCard.jsx
│   ├── QuickActionCard/
│   │   └── QuickActionCard.jsx
│   ├── Button/
│   │   └── Button.jsx
│   ├── Input/
│   │   └── Input.jsx
│   ├── Stepper/
│   │   └── Stepper.jsx
│   ├── SummaryPanel/
│   │   └── SummaryPanel.jsx
│   ├── Badge/
│   │   └── Badge.jsx
│   ├── Toggle/
│   │   └── Toggle.jsx
│   └── EmptyState/
│       └── EmptyState.jsx
└── index.js                 ← barrel export
```
