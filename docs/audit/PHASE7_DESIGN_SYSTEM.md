# ZenithRx design system: Clinical Calm

Phase 7, 2026-11-18. This shared system builds on ZenithRx's green pharmacy identity. It serves pharmacy operations, administration and patient self-service; it is not a separate visual theme for each module.

## Foundations

[Shared CSS](../../src/design-system.css) is imported by the [existing global stylesheet](../../src/index.css), so both pharmacy and patient builds use the same foundations.

| Purpose | Light | Dark |
| --- | --- | --- |
| Primary action | `#096b4d` | `#79e0b5` |
| Primary text | `#18392f` | `#edf5f0` |
| Secondary text | `#52665e` | `#b5c9bf` |
| Surface | `#ffffff` | `#13251e` |
| Canvas | `#f3f7f5` | `#0c1913` |
| Border | `#c5d2cc` | `#698377` |
| Keyboard focus | `#145bc7` | `#a3c5ff` |

Use semantic status text with color: error (not committed), pending (await confirmation), warning (review required), success (backend-confirmed). Availability is not reservation. AI output is not a clinical decision. A successful request is not a completed sale.

Typography retains Inter/system sans and existing ZenithRx display fonts, with local system fallbacks. Body content uses 14-16px; critical information should never depend on tiny decorative metadata. Page headings use a responsive 24-32px scale; use a clear document hierarchy rather than uppercase labels as headings. Retained legacy screens still contain small metadata requiring further review.

Spacing follows a 4/8/12/16/24/32px scale. Page gutters vary between 16 and 32px, replacing centimetre-based mobile gutters. Cards use 12px corners; dialogs use 16px. Primary touch controls have a 44px minimum height. Never remove focus outlines without the shared replacement.

## Reusable components

[DesignSystem](../../src/components/ui/DesignSystem.tsx):

| Component | Contract |
| --- | --- |
| Button | Primary, secondary, danger, quiet; explicit pending state; defaults to non-submitting button |
| Field | Visible label associated with generated ID, input/select/textarea child, hint/error association and invalid semantics |
| Card | Shared bordered surface with responsive padding |
| PageHeading | Heading, description and wrapping action area |
| Feedback | Error alert or polite status; written meaning and optional recovery action |
| EmptyState | Honest absence of data with explanation/action; do not use for failed reads |
| LoadingState | Named status; decorative spinner respects reduced motion |
| TableRegion | Named keyboard-scrollable region; retain a semantic table with headings/caption |
| Dialog | Native modal, heading, focus containment, Escape cancellation, inert background, focus restoration; busy can prevent closure |
| ConfirmationDialog | Explicit cancel and confirm; never confirms on Escape; destructive language must explain consequences |
| Dialog with drawer | Same accessible modal contract, side-aligned layout |

[Existing Badge](../../src/components/ui/Badge.tsx) retains semantic variants and written status. Do not invent a badge value from a timer or local assumption. Standalone badges do not automatically announce status changes; pair with Feedback for operation feedback.

Example:

```tsx
<Field label="Receiving reference" hint="Use the supplier delivery reference." error={error}>
  <input required value={reference} onChange={event => setReference(event.target.value)} />
</Field>
<Button type="submit" pending={busy}>Confirm goods received</Button>
```

Pending UI must not replace idempotent backend commands. Disable repeated submissions while pending, retain the retry identity after ambiguous responses, and report refresh failure separately from commit failure.

## Navigation and role experience

[Role task priorities](../../src/lib/roleExperience.ts) are presentation-only and always filtered through existing permission checks. [Sidebar](../../src/components/Sidebar.tsx) adds workspace search, current-page and expansion semantics, permission-filtered categories, small-screen focus handling and background exclusion. [Dashboard](../../src/components/MainRoleDashboard.tsx) offers relevant task shortcuts without fabricating operational metrics. Procurement remains an activity for existing permitted staff roles; no authorization role or grant is created.

[Application shell](../../src/App.tsx) provides skip navigation, a focusable main landmark, responsive gutters and an announced data loading state. Patient navigation uses the same spacing/colors, with a two-column mobile layout that retains every essential destination.

## Responsive and accessibility contracts

- Test desktop 1440px, tablet 768px and mobile 390px; narrower reflow, zoom and assistive-technology tests are additional gates.
- Keep tables horizontally scrollable inside a named region instead of hiding clinically important columns. Never require page-wide horizontal scrolling for ordinary controls.
- Use real buttons for medicine selection and links for navigation; icon-only controls require accessible names.
- Label form controls visibly; hints supplement labels. Show errors adjacent to the field where possible and preserve input after failure.
- Move focus into modal dialogs and restore it to their trigger. Background operations must not be confirmed by dismissal. Mobile navigation must not leave invisible links in the keyboard sequence.
- Honor reduced motion and forced colors. Test contrast on actual light/dark backgrounds, not only token swatches.
- WCAG 2.2 AA is the target. Automated scans and representative screenshots are evidence, not a whole-product conformance certificate.

## Adoption

Phase 7 applies foundations globally and deepens adoption in patient self-service, pharmacy task navigation, POS, inventory dialogs, stock/procurement/receiving, clinical review and patient requests. Backend authorization, financial calculations, stock allocation and clinical rules are unchanged. Legacy specialist modules remain inventoried in the [UX audit](PHASE7_UX_AUDIT.md); do not interpret shared styling as proof of their integration completeness.
