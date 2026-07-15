import type { Product } from "./types";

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
  const maximumStepRatio = (max - min) / step;
  const ratioTolerance = Number.EPSILON * Math.max(1, Math.abs(maximumStepRatio)) * 4;
  const greatestStepIndex = Math.floor(maximumStepRatio + ratioTolerance);
  const nearestStepIndex = Math.round((clamped - min) / step);
  const stepIndex = Math.min(greatestStepIndex, Math.max(0, nearestStepIndex));

  return Number((min + stepIndex * step).toFixed(12));
}
