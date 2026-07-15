import type { HorizonGoal, PlannerState } from "./types";

const goal = (milestone: string): HorizonGoal => ({
  units: 0,
  manualMrr: 0,
  milestone,
  status: "not-started",
});

export const DEFAULT_STATE: PlannerState = {
  version: 1,
  selectedHorizon: 3,
  companyMilestones: {
    3: { milestone: "Confirm packaging, pilot success criteria, security baseline, and design-partner cadence.", status: "not-started" },
    6: { milestone: "Convert successful pilots into recurring agreements and publish approved proof-of-value evidence.", status: "not-started" },
    12: { milestone: "Establish repeatable enterprise onboarding, customer success, and cross-product expansion across multiple basins.", status: "not-started" },
    24: { milestone: "Establish OAIL as the operating intelligence layer connecting field, office, and edge.", status: "not-started" },
  },
  products: [
    {
      id: "edge-operator",
      name: "Edge Operator",
      description: "Edge-ready monitoring for leaks and operational anomalies.",
      unitLabel: "sites",
      revenueMode: "calculated",
      monthlyPrice: 0,
      oneTimeFee: 0,
      slider: { min: 0, max: 250, step: 1 },
      goals: {
        3: goal("Validate monitoring and alert workflows in representative field conditions and establish an accuracy/false-alert baseline."),
        6: goal("Standardize deployment, commissioning, alert escalation, and support."),
        12: goal("Support multi-site fleet management and enterprise reporting."),
        24: goal("Scale remote monitoring across large asset portfolios."),
      },
    },
    {
      id: "operra",
      name: "Operra",
      description: "Rapid surface and frac-site planning from field imagery and maps.",
      unitLabel: "projects",
      revenueMode: "calculated",
      monthlyPrice: 0,
      oneTimeFee: 0,
      slider: { min: 0, max: 500, step: 1 },
      goals: {
        3: goal("Complete the field-ready site-planning workflow and validate time-to-plan with design partners."),
        6: goal("Make repeatable planning templates and data-ingestion workflows available to multiple customers."),
        12: goal("Expand planning coverage across additional operational use cases and partner channels."),
        24: goal("Become the shared planning and operational-context layer for field execution."),
      },
    },
    {
      id: "fieldsafe",
      name: "FieldSafe",
      description: "Voice-first safety intelligence and audit-ready documentation.",
      unitLabel: "users",
      revenueMode: "calculated",
      monthlyPrice: 0,
      oneTimeFee: 0,
      slider: { min: 0, max: 10000, step: 10 },
      goals: {
        3: goal("Deploy voice-first JSA workflows with pilot crews and verify adoption, completeness, and document quality."),
        6: goal("Integrate safety packets into customer review and recordkeeping routines."),
        12: goal("Support organization-wide rollout, analytics, and configurable safety workflows."),
        24: goal("Become the conversational safety system of record across customer and contractor workflows."),
      },
    },
  ],
};
