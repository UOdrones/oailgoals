import type { Dispatch } from "react";

import type { PlannerAction } from "@/lib/planner/reducer";
import type { Horizon, Product } from "@/lib/planner/types";

import styles from "./planner.module.css";

type ProductEditorProps = {
  product: Product;
  horizon: Horizon;
  dispatch: Dispatch<PlannerAction>;
};

export const nonNegative = (raw: string) => {
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : 0;
};

export function normalizeUnits(
  raw: string | number,
  slider: Product["slider"],
) {
  const min = Math.max(0, slider.min);
  const max = Math.max(min, slider.max);
  const step = slider.step > 0 ? slider.step : 1;
  const parsed = typeof raw === "number" ? raw : Number(raw);
  const value = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  const clamped = Math.min(max, Math.max(min, value));
  const snapped = min + Math.round((clamped - min) / step) * step;

  return Math.min(max, Math.max(min, Number(snapped.toFixed(12))));
}

export function ProductEditor({ product, horizon, dispatch }: ProductEditorProps) {
  const goal = product.goals[horizon];
  const label = {
    "edge-operator": "Edge Operator",
    operra: "Operra",
    fieldsafe: "FieldSafe",
  }[product.id];
  const horizonLabel = `${horizon} month`;
  const targetLabel = `${label} ${horizonLabel} ${product.unitLabel} target`;

  const updateProduct = (patch: Partial<Omit<Product, "id" | "goals">>) => {
    dispatch({ type: "update-product", productId: product.id, patch });
  };

  const updateNumber = (
    field: "monthlyPrice" | "oneTimeFee",
    raw: string,
  ) => updateProduct({ [field]: nonNegative(raw) });

  const updateSlider = (
    field: keyof Product["slider"],
    raw: string,
  ) => {
    const slider = { ...product.slider, [field]: nonNegative(raw) };
    updateProduct({ slider });
    dispatch({
      type: "update-goal",
      productId: product.id,
      horizon,
      patch: { units: normalizeUnits(goal.units, slider) },
    });
  };

  const updateUnits = (raw: string) => dispatch({
    type: "update-goal",
    productId: product.id,
    horizon,
    patch: { units: normalizeUnits(raw, product.slider) },
  });

  const targetMax = Math.max(product.slider.min, product.slider.max);
  const rangeStep = product.slider.step > 0 ? product.slider.step : 1;

  return (
    <section className={styles.product} aria-labelledby={`${product.id}-heading`}>
      <div className={styles.productHeading}>
        <p className={styles.sequence}>PRODUCT / {product.id.replace("-", " ")}</p>
        <h2 id={`${product.id}-heading`}>{label || "Untitled product"}</h2>
      </div>

      <div className={styles.identityGrid}>
        <label>
          <span>{label} product name</span>
          <input
            value={product.name}
            onChange={(event) => updateProduct({ name: event.target.value })}
            aria-label={`${label} product name`}
          />
        </label>
        <label className={styles.wideField}>
          <span>{label} product description</span>
          <textarea
            rows={2}
            value={product.description}
            onChange={(event) => updateProduct({ description: event.target.value })}
            aria-label={`${label} product description`}
          />
        </label>
      </div>

      <fieldset className={styles.assumptions}>
        <legend>Revenue assumptions</legend>
        <label>
          <span>Revenue mode</span>
          <select
            value={product.revenueMode}
            onChange={(event) => updateProduct({
              revenueMode: event.target.value as Product["revenueMode"],
            })}
            aria-label={`${label} revenue mode`}
          >
            <option value="calculated">Calculated from units</option>
            <option value="manual">Manual MRR</option>
          </select>
        </label>
        <label>
          <span>Unit label</span>
          <input
            value={product.unitLabel}
            onChange={(event) => updateProduct({ unitLabel: event.target.value })}
            aria-label={`${label} unit label`}
          />
        </label>
        <label>
          <span>Monthly price / unit</span>
          <input
            type="number"
            min="0"
            value={product.monthlyPrice}
            onChange={(event) => updateNumber("monthlyPrice", event.target.value)}
            aria-label={`${label} monthly price`}
          />
        </label>
        <label>
          <span>One-time fee / unit</span>
          <input
            type="number"
            min="0"
            value={product.oneTimeFee}
            onChange={(event) => updateNumber("oneTimeFee", event.target.value)}
            aria-label={`${label} one-time fee`}
          />
        </label>
      </fieldset>

      <fieldset className={styles.targetEditor}>
        <legend>{horizonLabel} adoption target</legend>
        <div className={styles.sliderSettings}>
          <label>
            <span>Slider minimum</span>
            <input
              type="number"
              min="0"
              value={product.slider.min}
              onChange={(event) => updateSlider("min", event.target.value)}
              aria-label={`${label} slider minimum`}
            />
          </label>
          <label>
            <span>Slider maximum</span>
            <input
              type="number"
              min="0"
              value={product.slider.max}
              onChange={(event) => updateSlider("max", event.target.value)}
              aria-label={`${label} slider maximum`}
            />
          </label>
          <label>
            <span>Slider step</span>
            <input
              type="number"
              min="0"
              value={product.slider.step}
              onChange={(event) => updateSlider("step", event.target.value)}
              aria-label={`${label} slider step`}
            />
          </label>
        </div>
        <div className={styles.targetControl}>
          <input
            className={styles.range}
            type="range"
            min={product.slider.min}
            max={targetMax}
            step={rangeStep}
            value={goal.units}
            onChange={(event) => updateUnits(event.target.value)}
            aria-label={`${targetLabel} slider`}
          />
          <label>
            <span>{product.unitLabel} target</span>
            <input
              type="number"
              min={product.slider.min}
              max={targetMax}
              step={rangeStep}
              value={goal.units}
              onChange={(event) => updateUnits(event.target.value)}
              aria-label={targetLabel}
            />
          </label>
        </div>
        {product.revenueMode === "manual" ? (
          <label className={styles.manualMrr}>
            <span>Manual monthly recurring revenue</span>
            <input
              type="number"
              min="0"
              value={goal.manualMrr}
              onChange={(event) => dispatch({
                type: "update-goal",
                productId: product.id,
                horizon,
                patch: { manualMrr: nonNegative(event.target.value) },
              })}
              aria-label={`${label} ${horizonLabel} manual MRR`}
            />
          </label>
        ) : null}
      </fieldset>
    </section>
  );
}
