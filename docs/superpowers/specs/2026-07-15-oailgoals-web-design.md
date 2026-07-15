# OAIL Goals Website Design

Date: July 15, 2026

## Objective

Build and publicly deploy `UOdrones/oailgoals`, a branded OAIL strategy website with two deliberately separate surfaces:

1. `/canvas`: a public, read-only Business Model Canvas for explaining OAIL's business.
2. `/planner`: a public planning tool whose editable goals and assumptions remain private to each visitor's browser.

The website must use OAIL's official Canva brand direction, work on desktop and mobile, and export both surfaces to shareable PDFs.

## Audience

- OAIL leadership and operating teams
- Investors and lenders
- Prospective customers
- Strategic, technology, and channel partners

## Product boundaries

The Canvas communicates the business model and contains no editing controls. The Planner models execution goals, product adoption, and revenue assumptions. The two surfaces share the same navigation and visual system but have independent URLs, responsibilities, and PDF layouts.

The first release has no accounts, database, server-side persistence, or collaborative editing. Planner edits are stored only in the current browser. Sharing configured goals happens through PDF export rather than encoded URLs or public data storage.

## Information architecture

### `/`

Redirect to `/canvas`.

### `/canvas`

- OAIL brand header
- Short strategic introduction
- Read-only nine-block Business Model Canvas
- Link to `/planner`
- One-page Canvas PDF export

### `/planner`

- OAIL brand header
- 3/6/12/24-month roadmap editor
- Product assumptions and goal controls
- Monthly recurring revenue and annualized recurring revenue projections
- Separate one-time deployment revenue totals
- Save status, reset action, and Planner PDF export
- Link back to `/canvas`

## Business Model Canvas content

### Customer Segments

- Independent, mid-sized, and enterprise oil and gas operators
- Operations leaders, production teams, HSE teams, completions and site-planning teams, and field supervisors
- Oilfield service companies, contractors, and midstream operators
- Initial geographic focus: North American onshore operations, beginning with the Williston Basin
- Future adjacency: industrial operators with remote assets, safety-intensive workflows, or complex field planning

### Value Proposition

OAIL gives operators and service companies one field-native intelligence platform connecting the field, office, and edge. It reduces downtime, planning delays, safety risk, paperwork, and coordination drag.

- Edge Operator: camera-agnostic, edge-ready monitoring that detects leaks and operational anomalies and sends real-time alerts
- Operra: rapid surface and frac-site planning using drone imagery, satellite imagery, and site maps, turning hours of layout work into minutes
- FieldSafe: conversational, voice-first safety intelligence that identifies hazards, verifies controls, and creates usable safety documentation
- Portfolio outcomes: faster decisions, fewer handoff failures, reduced nonproductive time and rework, stronger compliance evidence, and scalable intelligence across locations

### Customer Relationships

- High-touch, consultative enterprise sales
- Paid pilots and proof-of-value deployments tied to measurable operational outcomes
- Product onboarding, workflow configuration, integrations, and field training
- Ongoing technical support and customer-success reviews
- Land through one urgent use case, then expand across products, locations, and operating teams
- Strategic co-development with selected design partners

### Channels

- Direct founder-led and enterprise sales
- Field demonstrations and site-specific pilots
- Industry conferences, basin networks, trade groups, and operator associations
- Referrals through oilfield service companies and trusted field partners
- Hardware, drone, engineering, and systems-integration partners
- Product websites, case studies, technical content, and targeted digital outreach

### Key Activities

- Develop and maintain AI, computer-vision, conversational, geospatial, and orchestration capabilities
- Validate models and workflows in real oilfield conditions
- Deploy and integrate software, cameras, edge devices, maps, and customer data
- Maintain cybersecurity, reliability, auditability, and regulatory readiness
- Deliver onboarding, training, support, and measurable proof of value
- Build enterprise sales, partnerships, and product-led expansion paths

### Key Resources

- Proprietary models, workflows, software, and field-operating data
- Oil and gas domain expertise and customer trust
- AI, engineering, geospatial, drone, and edge-computing talent
- Cloud and edge infrastructure
- Camera, mapping, weather, location, and operational-data integrations
- Product brands, intellectual property, design partners, and basin relationships

### Key Partners

- Operators and service companies serving as early customers and design partners
- Camera, sensor, networking, and edge-hardware providers
- Drone operators, imagery providers, GIS platforms, and mapping partners
- Cloud, AI-model, data, and cybersecurity vendors
- Systems integrators and field-technology implementation partners
- HSE, compliance, insurance, and industry-association partners

### Revenue Streams

- Recurring SaaS subscriptions priced by product, site, asset, user, or operating scale
- Enterprise platform agreements bundling Edge Operator, Operra, and FieldSafe
- Edge Operator deployment fees for hardware configuration, installation, and commissioning
- Paid pilots and proof-of-value engagements, with pilot fees optionally credited toward longer-term contracts
- Implementation, workflow configuration, data integration, and migration fees
- Premium support, training, analytics, and service-level agreements
- Drone capture, mapping, and specialized field-data services that accelerate product adoption
- Expansion revenue from additional sites, basins, workflows, products, and contractors

### Cost Structure

- Software, AI, geospatial, computer-vision, and edge-engineering personnel
- Product development, field testing, model improvement, and quality assurance
- Cloud hosting, data storage, model inference, connectivity, and third-party APIs
- Cameras, edge devices, installation, maintenance, and deployment logistics
- Drone operations, imagery, mapping, weather, and geospatial data
- Cybersecurity, insurance, legal, compliance, and intellectual-property protection
- Enterprise sales, marketing, industry events, partnerships, and travel
- Customer onboarding, training, technical support, and customer success

## Planner model

### Fixed product set

The initial Planner contains Edge Operator, Operra, and FieldSafe. Product names and descriptions are editable, but the first release does not add or delete product rows. This keeps the OAIL portfolio structure recognizable while allowing the working assumptions to change.

### Editable product fields

Each product supports:

- Product display name and short description
- Revenue mode: `calculated` or `manual`
- Custom unit label, such as users, sites, cameras, assets, projects, or contracts
- Monthly recurring price per unit
- One-time fee per unit
- Slider minimum, maximum, and step
- 3-, 6-, 12-, and 24-month unit targets
- 3-, 6-, 12-, and 24-month manual monthly-revenue targets
- Product milestone text at each horizon
- Milestone status: not started, in progress, achieved, or at risk

All numeric inputs accept zero. Currency values are stored as non-negative decimal numbers and displayed as US dollars. Unit targets and slider settings are stored as non-negative numbers. Invalid or incomplete text entry does not crash the page; the projection uses zero until a valid number is available.

### Revenue formulas

For a product using calculated mode at a selected horizon:

- Monthly recurring revenue (MRR) = target units x monthly recurring price per unit
- Annualized recurring revenue (ARR) = MRR x 12
- Cumulative one-time deployment revenue = target units x one-time fee per unit

One-time fees are never added to MRR or ARR. They are displayed separately so recurring performance is not overstated.

For a product using manual mode:

- MRR = the directly entered monthly-revenue target for that horizon
- ARR = MRR x 12
- One-time deployment revenue remains target units x one-time fee when a unit target exists; otherwise it is zero

Portfolio totals are the sum of the three products for the selected horizon.

### Horizon selector

The Planner exposes 3, 6, 12, and 24 months as distinct selectable horizons. Changing the horizon updates product controls, milestone copy, status, MRR, ARR, and one-time revenue. Each horizon retains its own values.

### Default roadmap milestones

Numeric targets and prices default to zero so the site never presents invented commitments as OAIL goals. The following editable qualitative milestones provide a useful starting structure.

#### 3 months: Prove

- Company: confirm packaging, pilot success criteria, security baseline, and design-partner cadence
- Edge Operator: validate monitoring and alert workflows in representative field conditions and establish an accuracy/false-alert baseline
- Operra: complete the field-ready site-planning workflow and validate time-to-plan with design partners
- FieldSafe: deploy voice-first JSA workflows with pilot crews and verify adoption, completeness, and document quality

#### 6 months: Convert

- Company: convert successful pilots into recurring agreements and publish approved proof-of-value evidence
- Edge Operator: standardize deployment, commissioning, alert escalation, and support
- Operra: make repeatable planning templates and data-ingestion workflows available to multiple customers
- FieldSafe: integrate safety packets into customer review and recordkeeping routines

#### 12 months: Scale

- Company: establish repeatable enterprise onboarding, customer success, and cross-product expansion across multiple basins
- Edge Operator: support multi-site fleet management and enterprise reporting
- Operra: expand planning coverage across additional operational use cases and partner channels
- FieldSafe: support organization-wide rollout, analytics, and configurable safety workflows

#### 24 months: Lead

- Company: establish OAIL as the operating intelligence layer connecting field, office, and edge
- Edge Operator: scale remote monitoring across large asset portfolios
- Operra: become the shared planning and operational-context layer for field execution
- FieldSafe: become the conversational safety system of record across customer and contractor workflows

## Persistence and reset

- Planner state is stored in `localStorage` under a versioned key.
- State is saved after valid edits without requiring a separate save button.
- A visible status communicates saved, saving, and reset states.
- On first visit, the Planner loads the default qualitative milestones and zero numeric targets.
- Reset requires confirmation and restores the current release's defaults.
- If stored state is missing, malformed, or from an unsupported version, the Planner falls back to defaults without losing page access.

## PDF export

### Canvas PDF

- Triggered by an `Export canvas PDF` button
- Uses a dedicated landscape print stylesheet
- Fits the nine blocks on one page at readable size
- Removes site navigation and interactive chrome
- Includes OAIL title, date, and a concise source note

### Planner PDF

- Triggered by an `Export plan PDF` button
- Uses a dedicated print stylesheet and the browser's Save as PDF flow
- Exports the current locally saved configuration
- Includes an executive summary, 3/6/12/24-month milestones, product assumptions, horizon revenue tables, and portfolio totals
- Converts controls into clean, non-interactive values
- Clearly separates MRR, ARR, and one-time revenue
- Includes an assumptions disclaimer stating that figures are user-configured planning inputs, not audited forecasts

## Visual system

The official Canva design `OAIL Brand Kit - Official` is the visual source of truth.

- Primary background: `#03070A`
- Primary accent: `#0086BF`
- Primary text: `#FFFFFF`
- Supporting surfaces: near-black and blue-gray values derived from the official kit
- Typography: bold, condensed-feeling sans-serif display treatment paired with a highly readable sans-serif body face; no more than two type families
- Labels: small uppercase technical labels with generous letter spacing
- Composition: dark field-first surfaces, sharp dividers, restrained borders, no generic dashboard card mosaic

### Visual thesis

A field-built operating system: dark, precise, technical, and confident, with OAIL blue used as an active signal rather than decoration.

### Content plan

- Canvas: brand header, strategic introduction, nine-block canvas, export action
- Planner: working header, horizon selector, product editors, portfolio projection, milestone editor, export action

### Interaction thesis

- A short page entrance establishes hierarchy without delaying access
- Horizon changes use a restrained content transition so the planning context remains clear
- Sliders and editable fields respond immediately, while projection numbers animate briefly to show recalculation
- All motion respects `prefers-reduced-motion`

## Responsive and accessibility requirements

- Desktop Canvas preserves the familiar Business Model Canvas spatial arrangement
- Mobile Canvas becomes a logical single-column sequence with Value Proposition and Customer Segments near the top
- Desktop Planner uses wide tables and side-by-side controls where readable
- Mobile Planner uses stacked product sections with persistent horizon controls
- Keyboard users can reach and operate every control
- Inputs have visible labels, instructions, and focus styles
- Color is not the only status indicator
- Text and controls meet WCAG AA contrast targets
- Currency and projection updates use accessible live-region behavior without excessive announcements

## Technical architecture

- Next.js App Router application suitable for Vercel
- TypeScript
- Client-side Planner state with a reducer and versioned `localStorage` adapter
- Pure calculation functions for revenue projections
- CSS modules or a small global token system for OAIL styling and print rules
- No database, authentication, analytics, or third-party customer data in the first release
- Unit tests for calculations, reducer behavior, state migration/fallback, and formatting
- Browser tests for Canvas navigation, Planner editing/persistence/reset, responsive access, and both print views

## Repository and deployment

- Local project directory: `/Users/agentjohnson/Desktop/oailgoals`
- GitHub repository: `UOdrones/oailgoals`
- Default branch: `main`
- Public Vercel production deployment
- Vercel project should be linked to the GitHub repository so future pushes deploy automatically

## Acceptance criteria

- `/canvas` is public, read-only, branded, responsive, and independently printable as a one-page PDF
- `/planner` is public and configurable, but all edits remain in the visitor's browser
- Edge Operator, Operra, and FieldSafe each support calculated and manual revenue modes
- Product unit labels, prices, fees, ranges, targets, milestone copy, and statuses are editable
- The 3/6/12/24-month horizons retain independent values
- MRR and ARR never include one-time fees
- Portfolio totals equal the sum of product totals at the selected horizon
- Refreshing the Planner restores the last valid local state
- Reset confirmation restores zero numeric defaults and the documented qualitative roadmap
- Planner PDF reflects the saved configuration and separates recurring from one-time revenue
- No unsupported pricing, customer counts, revenue commitments, certifications, or performance claims appear by default
- The site matches the official OAIL Canva visual direction
- Automated checks and visual review show no clipping, overlap, unreadable text, broken controls, or print-layout defects
