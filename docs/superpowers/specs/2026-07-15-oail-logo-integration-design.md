# OAIL Logo Integration Design

## Goal

Replace the temporary text wordmark with the official OAIL signature across the Canvas and Planner, and carry the same branding into both PDF exports without weakening readability or existing print-fit guarantees.

## Approved Direction

Use the selected “signature + watermark” treatment:

- Web headers use the full white OAIL horizontal signature on the existing dark background.
- The visible `Canvas` and `Planner` navigation labels are removed.
- Route switching remains available through two compact icon-only links: a grid icon for the Canvas and a sliders/controls icon for the Planner.
- Each icon link has an accessible name, title tooltip, keyboard focus treatment, and clear active state.
- PDF headers use the full blue OAIL horizontal signature on white.
- PDFs include a restrained blue OAIL watermark near the lower-right edge at low opacity.

## Brand Assets

Use the existing official transparent PNG exports from the local OAIL logo package:

- Dark surfaces: `black/full/white_logo_transparent_background.png`
- Light and print surfaces: `color1/full/color1_logo_transparent_background.png`

Copy optimized project-owned versions into `public/brand/`. Preserve their aspect ratio and transparent background; do not redraw, recolor, crop, or add effects to the signature.

## Web Placement

The shared `SiteHeader` renders the white signature as the home link. It replaces the current `OAIL.AI` text wordmark. The two route icons sit in the navigation area, followed by the existing page action. Mobile retains the same order and keeps all controls comfortably tappable.

The logo must remain visually dominant over the route icons while fitting within the current header height. Navigation icons use the established blue active indicator and muted-to-white hover behavior.

## PDF Placement

The Canvas print layout gains a compact branded header above the existing title and canvas grid. The blue signature sits at upper left; the report descriptor/date remains aligned to the right. The watermark is decorative and must not overlap business-model copy. Canvas export must remain exactly one A3 landscape page.

The Planner print header replaces the text-only `OAIL.AI / EXECUTION TARGETS` line with the blue signature while retaining the operating-plan title and report date. A low-opacity decorative watermark appears at the lower right of each printed page without interfering with tables, totals, or the assumptions disclaimer.

The logo and watermark are hidden from assistive technology in print when adjacent text already identifies the document; the on-screen logo retains the accessible name `OAIL home`.

## Failure Handling

Brand assets are served locally by Next.js and require no external runtime dependency. Explicit dimensions prevent layout shift. If an asset cannot load, the accessible link name and report title still identify the product.

## Verification

- Component tests verify the official logo appears in the shared header and both print surfaces.
- Accessibility tests verify icon links have names, titles, active state, and keyboard focus support.
- Existing navigation, planner persistence, revenue, reset, and PDF-action tests remain green.
- Browser checks cover desktop and mobile header fit with no horizontal overflow.
- PDF smoke tests confirm the Canvas remains one page and both exports contain visible branding without content clipping.

## Out of Scope

No changes to product names, business-model content, revenue calculations, planner storage, roadmap structure, or the logo artwork itself.
