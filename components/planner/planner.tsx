"use client";

import { useEffect, useReducer, useRef, useState } from "react";

import { SiteHeader } from "@/components/site-header";
import { DEFAULT_STATE } from "@/lib/planner/defaults";
import { plannerReducer } from "@/lib/planner/reducer";
import { loadPlannerState, savePlannerState } from "@/lib/planner/storage";
import { HORIZONS } from "@/lib/planner/types";

import styles from "./planner.module.css";
import { ProductEditor } from "./product-editor";
import { ProjectionSummary } from "./projection-summary";
import { RoadmapEditor } from "./roadmap-editor";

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

    try {
      savePlannerState(window.localStorage, state);
      const nextStatus = resetPending.current ? "Plan reset" : "Saved locally";
      resetPending.current = false;
      queueMicrotask(() => setSaveStatus(nextStatus));
    } catch {
      queueMicrotask(() => setSaveStatus("Unable to save locally"));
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
    </main>
  );
}
