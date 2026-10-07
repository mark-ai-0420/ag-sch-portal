# Antigravity visual QA handoff

Codex fixed two issues found while reviewing the existing uncommitted portal redesign.

## Changes

- `src/app/teacher/messages/page.tsx`: derive the active conversation from the route parameter; conversation links navigate to their thread URLs, preserve scroll position, and expose the selected link with `aria-current="page"`.
- `src/app/teacher/dashboard/page.tsx`: position the final table header cell so its screen-reader label stays inside the roster's horizontal scrolling container.

## Verified by Codex

- TypeScript: `node node_modules/typescript/bin/tsc --noEmit --incremental false` passed.
- Browser: open Miller's teacher thread, select Sarah, reload, and use Back. The URL and displayed recipient agree throughout.
- At a 375px viewport, the teacher dashboard document width decreased from 622px to 369px. The wider roster remains scrollable inside its 335px container.

## Antigravity visual QA

1. On `/teacher/messages`, check thread link appearance, selected styling, keyboard focus, and scroll position when switching conversations.
2. On `/teacher/dashboard` at 375px width, check roster scrolling, the final column, and the surrounding page layout. Confirm the page has no horizontal overflow.
3. Check both pages at desktop width for visual regressions.

## Remaining validation

Production build was not confirmed in the Codex environment. Earlier build attempts failed on Google Fonts network/DNS access, and a Turbopack retry hit a restricted port-binding operation. Run the normal production build in the development environment before shipping.

No commit or push has been performed. User approval remains the final step after verification and visual QA.
