"use client";

import { useEffect, useReducer, useRef, useState } from "react";

import { OailLogo } from "@/components/oail-logo";
import { SiteHeader } from "@/components/site-header";
import { formatCurrency } from "@/lib/format";
import { projectPortfolio, projectProduct } from "@/lib/planner/calculations";
import { DEFAULT_STATE } from "@/lib/planner/defaults";
import { plannerReducer } from "@/lib/planner/reducer";
import { formatReportDate, type ReportDate } from "@/lib/planner/report-date";
import { loadPlannerState, savePlannerState } from "@/lib/planner/storage";
import { HORIZONS, type MilestoneStatus, type PlannerState } from "@/lib/planner/types";

import styles from "./planner.module.css";
import { ProductEditor } from "./product-editor";
import { ProjectionSummary } from "./projection-summary";
import { RoadmapEditor } from "./roadmap-editor";

const ASSUMPTIONS_DISCLAIMER =
  "Figures are user-configured planning inputs and are not audited forecasts.";

const statusLabel: Record<MilestoneStatus, string> = {
  "not-started": "Not started",
  "in-progress": "In progress",
  achieved: "Achieved",
  "at-risk": "At risk",
};

function PlannerPrintReport({ state }: { state: PlannerState }) {
  const [reportDate, setReportDate] = useState<ReportDate | null>(null);
  const selectedPortfolio = projectPortfolio(state.products, state.selectedHorizon);
  const selectedCompany = state.companyMilestones[state.selectedHorizon];
  const horizonProjections = HORIZONS.map((horizon) => ({
    horizon,
    products: state.products.map((product) => ({
      product,
      projection: projectProduct(product, horizon),
    })),
    portfolio: projectPortfolio(state.products, horizon),
  }));

  useEffect(() => {
    const currentDate = new Date();
    let timeZone = "UTC";
    try {
      timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      // UTC keeps the report available if timezone discovery is unavailable.
    }
    const mountedDate = formatReportDate(currentDate, timeZone);
    let active = true;
    queueMicrotask(() => {
      if (active) setReportDate(mountedDate);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className={styles.printReport} aria-label="OAIL plan print report">
      <header className={styles.printHeader}>
        <div>
          <div aria-hidden="true" data-testid="planner-print-logo">
            <OailLogo className={styles.printLogo} decorative variant="blue" />
          </div>
          <h1>OAIL operating plan</h1>
        </div>
        {reportDate ? (
          <time dateTime={reportDate.dateTime}>{reportDate.label}</time>
        ) : (
          <time>Report date pending</time>
        )}
      </header>
      <div
        aria-hidden="true"
        className={styles.printWatermark}
        data-testid="planner-print-watermark"
      >
        <OailLogo className={styles.watermarkLogo} decorative variant="blue" />
      </div>

      <section className={styles.printSummary} aria-labelledby="print-summary-heading">
        <h2 id="print-summary-heading">Executive summary</h2>
        <p>
          <strong>{state.selectedHorizon}-month focus:</strong>{" "}
          {selectedCompany.milestone || "No company milestone entered."}
          {" "}<span>Status: {statusLabel[selectedCompany.status]}.</span>
        </p>
        <dl>
          <div><dt>Portfolio MRR</dt><dd>{formatCurrency(selectedPortfolio.mrr)}</dd></div>
          <div><dt>Portfolio ARR</dt><dd>{formatCurrency(selectedPortfolio.arr)}</dd></div>
          <div><dt>One-time revenue</dt><dd>{formatCurrency(selectedPortfolio.oneTimeRevenue)}</dd></div>
        </dl>
      </section>

      <section className={styles.printSection}>
        <h2>Company milestones</h2>
        <table aria-label="Company milestones">
          <thead><tr><th>Horizon</th><th>Milestone</th><th>Status</th></tr></thead>
          <tbody>
            {HORIZONS.map((horizon) => (
              <tr key={horizon}>
                <th scope="row">{horizon} months</th>
                <td>{state.companyMilestones[horizon].milestone || "—"}</td>
                <td>{statusLabel[state.companyMilestones[horizon].status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={styles.printSection}>
        <h2>Product milestones and statuses</h2>
        <table aria-label="Product milestones and statuses">
          <thead><tr><th>Horizon</th><th>Product</th><th>Milestone</th><th>Status</th></tr></thead>
          <tbody>
            {HORIZONS.flatMap((horizon) => state.products.map((product) => (
              <tr key={`${horizon}-${product.id}`}>
                <th scope="row">{horizon} months</th>
                <td>{product.name || "Untitled product"}</td>
                <td>{product.goals[horizon].milestone || "—"}</td>
                <td>{statusLabel[product.goals[horizon].status]}</td>
              </tr>
            )))}
          </tbody>
        </table>
      </section>

      <section className={styles.printSection}>
        <h2>Product assumptions</h2>
        <div className={styles.printAssumptions}>
          {state.products.map((product) => (
            <section className={styles.printProduct} key={product.id}>
              <h3>{product.name || "Untitled product"} assumptions</h3>
              <p>{product.description || "No description entered."}</p>
              <dl>
                <div><dt>Mode</dt><dd>{product.revenueMode === "calculated" ? "Calculated from units" : "Manual MRR"}</dd></div>
                <div><dt>Unit</dt><dd>{product.unitLabel || "Unspecified"}</dd></div>
                <div><dt>Monthly price</dt><dd>{formatCurrency(product.monthlyPrice)}</dd></div>
                <div><dt>One-time fee</dt><dd>{formatCurrency(product.oneTimeFee)}</dd></div>
                <div><dt>Range</dt><dd>{product.slider.min}–{product.slider.max}, step {product.slider.step}</dd></div>
              </dl>
            </section>
          ))}
        </div>
      </section>

      <section className={styles.printSection}>
        <h2>All-horizon revenue projections</h2>
        <table aria-label="All-horizon revenue projections">
          <thead>
            <tr><th>Horizon</th><th>Product</th><th>Units</th><th>MRR</th><th>ARR</th><th>One-time</th></tr>
          </thead>
          {horizonProjections.map(({ horizon, products, portfolio }) => (
            <tbody className={styles.printHorizonGroup} key={horizon}>
              {products.map(({ product, projection }) => (
                <tr key={product.id}>
                  <th scope="row">{horizon} months</th>
                  <td>{product.name || "Untitled product"}</td>
                  <td>{product.goals[horizon].units} {product.unitLabel}</td>
                  <td>{formatCurrency(projection.mrr)}</td>
                  <td>{formatCurrency(projection.arr)}</td>
                  <td>{formatCurrency(projection.oneTimeRevenue)}</td>
                </tr>
              ))}
              <tr className={styles.printPortfolioRow}>
                <th scope="row">{horizon} months</th>
                <td>Portfolio total</td>
                <td>—</td>
                <td>{formatCurrency(portfolio.mrr)}</td>
                <td>{formatCurrency(portfolio.arr)}</td>
                <td>{formatCurrency(portfolio.oneTimeRevenue)}</td>
              </tr>
            </tbody>
          ))}
        </table>
      </section>

      <footer className={styles.printDisclaimer}>{ASSUMPTIONS_DISCLAIMER}</footer>
    </section>
  );
}

export function Planner() {
  const [state, dispatch] = useReducer(plannerReducer, DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Loading local plan");
  const resetPending = useRef(false);

  useEffect(() => {
    const storedState = loadPlannerState(window.localStorage);
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      dispatch({ type: "hydrate", state: storedState });
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;

    const isReset = resetPending.current;
    if (isReset) resetPending.current = false;
    setSaveStatus(isReset ? "Plan reset" : "Saving locally");
    try {
      savePlannerState(window.localStorage, state);
      const saveTimer = window.setTimeout(() => {
        setSaveStatus(isReset ? "Plan reset" : "Saved locally");
      }, 75);

      return () => window.clearTimeout(saveTimer);
    } catch {
      setSaveStatus("Unable to save locally");
    }
  }, [hydrated, state]);

  const resetPlan = () => {
    if (!window.confirm("Reset this plan to the current OAIL defaults?")) return;
    resetPending.current = true;
    dispatch({ type: "reset" });
  };

  return (
    <main className={styles.page}>
      <SiteHeader
        active="planner"
        action={<button className={styles.headerAction} type="button" onClick={() => window.print()}>Export plan PDF</button>}
      />

      <header className={styles.intro}>
        <div>
          <p className={styles.eyebrow}>OAIL OPERATING PLAN / BROWSER-LOCAL</p>
          <h1>Turn assumptions into <span>execution targets.</span></h1>
        </div>
        <div className={styles.introUtility}>
          <p>Adjust product economics, adoption targets, and proof points. Revenue updates instantly and stays in this browser.</p>
          <div className={styles.saveLine}>
            <span role="status">{saveStatus}</span>
            <button type="button" onClick={resetPlan}>Reset plan</button>
          </div>
        </div>
      </header>

      <nav className={styles.horizons} aria-label="Planning horizon">
        <span>Planning horizon</span>
        <div>
          {HORIZONS.map((horizon) => (
            <button
              type="button"
              key={horizon}
              aria-pressed={state.selectedHorizon === horizon}
              onClick={() => dispatch({ type: "set-horizon", horizon })}
            >
              {horizon} months
            </button>
          ))}
        </div>
      </nav>

      <div className={styles.workspace}>
        <ProjectionSummary products={state.products} horizon={state.selectedHorizon} />
        <section className={styles.products} aria-labelledby="products-heading">
          <div className={styles.sectionHeading}>
            <p className={styles.sequence}>ASSUMPTIONS / PRODUCT ECONOMICS</p>
            <h2 id="products-heading">Product inputs</h2>
            <p>Set the unit model once, then tune the selected horizon target.</p>
          </div>
          {state.products.map((product) => (
            <ProductEditor
              key={product.id}
              product={product}
              horizon={state.selectedHorizon}
              dispatch={dispatch}
            />
          ))}
        </section>
        <RoadmapEditor state={state} horizon={state.selectedHorizon} dispatch={dispatch} />
      </div>
      <p className={styles.disclaimer}>User-configured planning inputs. Figures are not audited forecasts.</p>
      <PlannerPrintReport state={state} />
    </main>
  );
}
