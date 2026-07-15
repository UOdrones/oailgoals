import type { Dispatch } from "react";

import type { PlannerAction } from "@/lib/planner/reducer";
import type { Horizon, PlannerState } from "@/lib/planner/types";

import styles from "./planner.module.css";

type RoadmapEditorProps = {
  state: PlannerState;
  horizon: Horizon;
  dispatch: Dispatch<PlannerAction>;
};

const statusOptions = [
  ["not-started", "Not started"],
  ["in-progress", "In progress"],
  ["achieved", "Achieved"],
  ["at-risk", "At risk"],
] as const;

export function RoadmapEditor({ state, horizon, dispatch }: RoadmapEditorProps) {
  const horizonLabel = `${horizon} month`;
  const company = state.companyMilestones[horizon];

  return (
    <section className={styles.roadmap} aria-labelledby="roadmap-heading">
      <div className={styles.sectionHeading}>
        <p className={styles.sequence}>ROADMAP / {horizonLabel}</p>
        <h2 id="roadmap-heading">Execution milestones</h2>
        <p>Record the proof point and its current operating status for this horizon.</p>
      </div>

      <div className={styles.milestoneRow}>
        <div className={styles.milestoneName}>Company</div>
        <label>
          <span>Company milestone</span>
          <textarea
            rows={3}
            value={company.milestone}
            onChange={(event) => dispatch({
              type: "update-company-milestone",
              horizon,
              patch: { milestone: event.target.value },
            })}
            aria-label={`Company ${horizonLabel} milestone`}
          />
        </label>
        <label>
          <span>Status</span>
          <select
            value={company.status}
            onChange={(event) => dispatch({
              type: "update-company-milestone",
              horizon,
              patch: { status: event.target.value as typeof company.status },
            })}
            aria-label={`Company ${horizonLabel} status`}
          >
            {statusOptions.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
          </select>
        </label>
      </div>

      {state.products.map((product) => {
        const goal = product.goals[horizon];
        const label = {
          "edge-operator": "Edge Operator",
          operra: "Operra",
          fieldsafe: "FieldSafe",
        }[product.id];
        return (
          <div className={styles.milestoneRow} key={product.id}>
            <div className={styles.milestoneName}>{product.name || "Untitled product"}</div>
            <label>
              <span>{product.name} milestone</span>
              <textarea
                rows={3}
                value={goal.milestone}
                onChange={(event) => dispatch({
                  type: "update-goal",
                  productId: product.id,
                  horizon,
                  patch: { milestone: event.target.value },
                })}
                aria-label={`${label} ${horizonLabel} milestone`}
              />
            </label>
            <label>
              <span>Status</span>
              <select
                value={goal.status}
                onChange={(event) => dispatch({
                  type: "update-goal",
                  productId: product.id,
                  horizon,
                  patch: { status: event.target.value as typeof goal.status },
                })}
                aria-label={`${label} ${horizonLabel} status`}
              >
                {statusOptions.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            </label>
          </div>
        );
      })}
    </section>
  );
}
