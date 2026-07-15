# OAIL Goals

OAIL Goals is a public strategy site with two intentionally separate views:

- `/canvas` is the read-only OAIL Business Model Canvas. The root route (`/`) redirects here.
- `/planner` is an editable 3-, 6-, 12-, and 24-month operating planner for Edge Operator, Operra, and FieldSafe.

The views share navigation and branding, but each has its own browser print layout. The visual source is the Canva design **OAIL Brand Kit - Official**.

## Live release

- Production: [https://oailgoals.vercel.app](https://oailgoals.vercel.app)
- Source: [https://github.com/UOdrones/oailgoals](https://github.com/UOdrones/oailgoals)

## Local setup

Use a current Node.js LTS release and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The development server redirects the root URL to the Canvas.

## Verification and production build

```bash
npm run lint
npm test
npm run test:e2e
npm run build
```

`npm test` runs the Vitest unit and component suite. `npm run test:e2e` starts the app and runs Playwright in desktop Chrome and an emulated mobile viewport. If Chromium is not installed locally, run:

```bash
npx playwright install chromium
```

To exercise the production server locally:

```bash
npm run build
npm start
```

## Revenue model

Each product can use either calculated or manual recurring revenue at the selected planning horizon.

- Calculated MRR = target units × monthly price per unit
- Manual MRR = the monthly revenue entered directly for that horizon
- ARR = MRR × 12
- One-time revenue = target units × one-time fee per unit
- Portfolio totals = the sum of the three product projections at the selected horizon

One-time revenue is always shown separately. It is never included in MRR or ARR, including when a product uses manual MRR.

## Data, privacy, and reset

The first release has no account system, database, or server-side planner storage. Planner state is saved in `localStorage` under a versioned key and remains in the current browser profile for this site. It is not synchronized between browsers or devices and is not embedded in a shareable URL.

Use **Reset plan** on `/planner` to restore the current release defaults after confirming the prompt. Reset replaces locally saved edits with the default qualitative milestones and zero numeric assumptions. Clearing site data in the browser also removes the saved plan.

Because planner data is browser-local, use PDF export when a snapshot needs to be reviewed or shared.

## PDF export

1. Open `/canvas` or `/planner` and select **Export canvas PDF** or **Export plan PDF**.
2. In the browser print dialog, choose **Save as PDF** as the destination.
3. Keep the layout selected by the page: landscape for the Canvas and portrait for the Planner.
4. Review the preview, then save the file locally.

The Planner PDF contains all horizons, milestones, statuses, product assumptions, recurring projections, and separately reported one-time revenue. The Canvas uses its own one-page print treatment.

## GitHub and Vercel workflow

The source repository is `UOdrones/oailgoals`.

1. Create a focused branch, commit the change, and push the branch to GitHub.
2. Open a pull request and run the lint, Vitest, Playwright, and production-build commands above before merging.
3. Connect the GitHub repository to a Vercel project and use the default Next.js framework settings. This release requires no application secrets or database configuration.
4. Let Vercel create preview deployments for pull requests. Review both routes, mobile layout, and both print previews from the preview URL.
5. Merge the approved pull request into the production branch. Vercel then builds and promotes that branch according to the project's production deployment settings.

If a future release introduces environment variables, configure them separately for Preview and Production in Vercel and document them in an untracked local `.env` file plus a safe `.env.example`.
