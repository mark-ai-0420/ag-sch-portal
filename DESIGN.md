# Design System: The Classroom Pocket Chart & Cubby Organizer

<!-- impeccable:direction 28b03c13 -->
<!-- visual-world: classroom-pocket-chart-and-cubby-organizer -->

## 1. Visual World & Creative Direction

Daine Elementary School's portal embodies **"The Classroom Pocket Chart & Cubby Organizer"** (Seed `28b03c13`). It rejects the sterile corporate dashboard and high-school period-bell software paradigms in favor of a warm, tactile, and dignified elementary school environment.

The visual language draws inspiration from physical elementary classrooms:
- **Warm Oak & Birch Wood Trim**: Framing the workspace with organic warmth and structure.
- **Kraft Paper & Felt Canvas**: Gentle, glare-free background surfaces that feel human and approachable.
- **Pocket Chart Cubby Cards**: Grid-organized student cards evoking labeled classroom cubbies and felt attendance charts.
- **Brass Label Holders & Badges**: Crisp, metallic-accented headers and identification plaques that elevate developmental milestones.
- **Zero AI Slop**: Free of colored side-tabs (`border-l-4`), floaty glowing neon cards, or low-contrast gray text on tinted backgrounds.

---

## 2. Color Palette & Material Tokens

### Surfaces & Backgrounds
- **Primary Canvas**: `#FAF7F2` (Warm Off-White / Natural Paper)
- **Cubby Surface**: `#FFFFFF` with warm border `#E7DFC6` and soft tactile depth
- **Wood Trim & Accents**: `#D4A373` (Light Oak) and `#8D5B4C` (Deep Warm Wood)
- **Pocket Header Banner**: `#1E3A5F` to `#2E5B88` (Institutional Deep Navy Slate)

### Semantic & Status Tokens
- **Present / Exceeding**: Emerald (`bg-emerald-600`, text `text-emerald-900`, badge `bg-emerald-100 text-emerald-800`)
- **Meeting Standard**: Blue (`bg-blue-600`, text `text-blue-900`, badge `bg-blue-100 text-blue-800`)
- **Tardy / Approaching**: Warm Amber (`bg-amber-600`, text `text-amber-900`, badge `bg-amber-100 text-amber-900`)
- **Absent / Needs Support**: Muted Rose (`bg-rose-600`, text `text-rose-900`, badge `bg-rose-100 text-rose-900`)
- **Excused**: Cornflower Blue (`bg-blue-600`, badge `bg-blue-100 text-blue-900`)
- **Brass Accent**: `#C29B38` / `#EAD690` for label holders, medals, and badges

---

## 3. Typography & Hierarchy

- **Masthead & Brand**: High-dignity serif / humanist typography communicating institutional trust and academic care.
- **Navigation & Section Titles**: Warm, structured sans-serif with subtle tracking and medium weights.
- **Data & Rubrics**: Tabular numerals for attendance muster counts, standards scores (1-4), and timestamps.
- **Badges & Tags**: Compact uppercase tracked labels (`text-[10px] uppercase font-bold tracking-wider`) with high contrast.

---

## 4. Component Patterns

### The Cubby Card
The primary atomic unit of classroom life. Each student cubby card features:
- Photo avatar with status indicator dot (Green = Present, Amber = Tardy, Red = Absent, Blue = Excused).
- Student name, grade, and ID label plaque.
- Standards mastery micro-bar and developmental badges.
- Critical safety indicators (Allergy/EpiPen alerts in high-visibility tags).
- Direct actions: View Profile, View Grades, Message Family.

### Roll-Call Muster Desk
- Daily homeroom roll-call with rapid toggle pills (`Present`, `Tardy`, `Absent`, `Excused`).
- One-click "Mark All Present" batch action.
- Inline check-in remark drawer with direct doctor-note linkage.
- Reconciliation status counter with pending excuse alerts.

### Standards-Based Gradebook Matrix
- K-5 developmental scale: 1 (Needs Support), 2 (Approaching), 3 (Meeting), 4 (Exceeding).
- Domain categorization: Reading & Foundational Skills, Writing & Communication, Operations & Algebraic Thinking, Measurement & Geometry, Scientific Inquiry, Social-Emotional Growth.
- Teacher developmental comment editor with rich qualitative feedback.

### Safety & Health Profiles
- Authorized Pickup Photo Roster: Clear photograph, full name, relationship to child, phone number, and verified government ID status.
- Allergy & Emergency Protocol: High-priority card featuring allergen type, severity, location of EpiPen/inhaler, and action plan.
- Priority Emergency Contacts: Tiered calling order with direct dial actions.

### Interactive E-Signature Permission Slips
- Digital document presenting field trip itinerary, educational goals, cost/chaperone requirements, and medical emergency waivers.
- HTML5 Canvas signature pad with real-time stroke smoothing, clear button, and cryptographic timestamped acceptance record.

### Parent-Teacher Communication & Quiet Hours
- Direct messaging with dedicated threads per student.
- Prominent teacher quiet-hours indicator (e.g., 6:00 PM - 7:30 AM) notifying parents that messages will be answered next school morning while allowing non-urgent submissions.

---

## 5. Responsive & Accessibility Guarantees

- **Viewport Fluidity**: Validated from 375px mobile viewport (`scrollWidth === clientWidth`, 0px horizontal overflow) up to 1600px desktop displays.
- **Touch-First Controls**: All interactive buttons, status pills, and navigation tabs enforce 44px+ touch targets.
- **Contrast Integrity**: Validated with zero mechanical linter anti-patterns (no washed-out gray text on colored containers, no unreadable badge contrasts).
- **Three-Route Triad**: Every domain entity strictly supports collection view, dynamic parameter detail view, and creation/action view with persistent state.
