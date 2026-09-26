# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js 15 (App Router), Supabase (Postgres, Auth, RLS, Realtime), Tailwind CSS v4, shadcn/ui, TypeScript, pnpm

## Users

- **Elementary School Parents**: Monitoring their child's daily school life, attendance records, submitting digital excuse notes with medical attachments, reviewing standards-based report cards, updating authorized pickup contacts & emergency allergy plans, signing digital field trip permission slips, and communicating directly with teachers.
- **Homeroom & Specials Teachers**: Conducting morning roll-call muster, recording standards-based gradebook assessments (1-4 scale), publishing classroom announcements, fielding direct messages within quiet hours, and managing permission slip approvals.
- **School Administrators & Office Staff**: Overseeing school-wide student, staff, and classroom rosters, reconciling daily campus attendance and excuse requests, monitoring chronic absenteeism flags, publishing emergency broadcasts, and issuing secure parent/teacher invite tokens.

## Product Purpose

A unified, dignified, and secure operational elementary school portal for Daine Elementary School (DepEd Region IV-A CALABARZON, Division of Cavite, District of Indang, School ID: 107985). It replaces fragmented paper slips, disjointed group chats, and legacy portals with an integrated, intuitive platform tailored specifically to DepEd K to 12 / MATATAG academic structures, learner safety, and respectful parent-teacher collaboration.

## Positioning

Tailored specifically for Philippine public elementary education under DepEd: 12-digit Learner Reference Numbers (LRNs), DepEd statutory grading (60–100 numerical grading with 75 passing mark and Core Values AO/SO/RO/NO), morning homeroom attendance muster aligned with DepEd School Form 2 (SF2) and SF1 Masterlist, digital medical absence reconciliation with Barangay Daine Health Center slips, authorized pickup (Sundo) photo rosters with PhilSys / Barangay ID verification, and DepEd Order No. 66 s. 2017 off-campus activity waivers.

## Operating Context

- **Morning Arrival Rush (6:30 AM - 7:30 AM)**: Teachers conducting rapid morning roll-call muster (SF2) on laptops/mobile devices; front-office staff reviewing incoming digital absence notices and LGU Indang weather suspensions.
- **School Day & Dismissal (12:00 PM - 3:00 PM)**: Gate guards & teachers verifying authorized pickup (Sundo) contacts, PhilSys/Barangay IDs, and emergency notes; teachers updating E-Class records and DepEd Form 8 nutritional tracking.
- **Evening Family Routine (6:00 PM - 8:00 PM)**: Parents reviewing quarterly grades (SF9 / Form 138), signing field trip permission slips with interactive e-signatures under DO 66, and sending teacher inquiries (respectfully buffered by quiet-hours signaling).

## Capabilities and Constraints

- **DepEd K to 12 & MATATAG Grading**: Statutory 60-100 numerical grading (75 passing mark), descriptors (Outstanding, Very Satisfactory, Satisfactory, Fairly Satisfactory, Did Not Meet Expectations), Maka-Diyos, Makatao, Makakalikasan, Makabansa Core Values, and Form 138 / SF9 quarterly cards.
- **Daily Attendance & Absence Reconciliation**: Fast morning roll-call for homeroom teachers (SF2) + parent digital excuse note submission (reasons, date range, Barangay Health Center attachments) + admin approval queue.
- **Communication & Quiet Hours**: School-wide broadcasts and homeroom feeds + direct 1-on-1 parent-teacher chat threads with visible teacher quiet hours indicators and respectful notification suppression.
- **Student Profile & Safety Records**: 12-digit LRN, authorized pickup (Sundo) roster with contact photos, PhilSys ID verification, 4Ps beneficiary and SBFP feeding program indicators, and DepEd Form 8 nutritional status.
- **Digital Field Trip Permission Slips**: DepEd Order No. 66, s. 2017 compliant off-campus activity waivers with itinerary, emergency authorization, PHP (₱) fees, chaperone status, and interactive canvas e-signature submission.
- **Admin-Issued Onboarding**: Secure invite claim tokens (`/claim?token=...`) linking parents to children and teachers to classrooms.
- **Mobile Viewport Stability**: Tested at 375px width, 0px horizontal overflow, and `min-h-[100dvh]`.

## Brand Commitments

- **Name**: Daine Elementary School (DepEd School ID: 107985, District of Indang, Cavite)
- **Voice**: Warm, encouraging, clear, trustworthy, bilingual (Tagalog/Filipino & English), and respectful of teacher time and parent peace of mind.
- **Visual World**: Impeccable — grounded in editorial clarity, warm tactile surfaces, dignified typography, rich contrast, and zero AI generic slop.

## Evidence on Hand

- K-5 grade levels (Kindergarten through 5th Grade) with sample homeroom rosters, standards rubrics, real-world excuse categories, and field trip permission slips.

## Product Principles

1. **K-5 Native First**: Design around the realities of elementary education — homerooms, developmental growth standards, and family pickup safety.
2. **Respect Boundaries**: Protect teacher personal time with explicit quiet-hours signaling while giving parents seamless, transparent communication.
3. **Zero Dead-Ends**: Every entity follows the 3-route triad (collection, detail with dynamic param, creation/management action) with real URL state.
4. **Uncompromising Dignity & Safety**: Sensitive student data, allergies, and pickup rosters must be visually unmistakable, accessible (WCAG 2.2 AA), and fast to scan.

## Accessibility & Inclusion

- WCAG 2.2 AA conformance
- Minimum 4.5:1 text contrast on all surfaces
- 44px+ minimum interactive touch targets for mobile accessibility
- Visible focus rings for keyboard-only navigation
- Screen-reader friendly semantic table headers, ARIA labels, and live status announcements
