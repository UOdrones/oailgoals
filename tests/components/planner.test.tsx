import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Planner } from "@/components/planner/planner";
import { DEFAULT_STATE } from "@/lib/planner/defaults";
import { STORAGE_KEY } from "@/lib/planner/storage";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Planner", () => {
  it("calculates portfolio revenue from product assumptions and changes horizons", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    await user.selectOptions(
      screen.getByLabelText("Edge Operator revenue mode"),
      "calculated",
    );
    await user.clear(screen.getByLabelText("Edge Operator monthly price"));
    await user.type(screen.getByLabelText("Edge Operator monthly price"), "2500");
    await user.clear(screen.getByLabelText("Edge Operator 3 month sites target"));
    await user.type(screen.getByLabelText("Edge Operator 3 month sites target"), "5");

    expect(screen.getByText("$12,500", { selector: "[data-total='mrr']" })).toBeInTheDocument();
    expect(screen.getByText("$150,000", { selector: "[data-total='arr']" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "6 months" }));
    expect(screen.getByRole("button", { name: "6 months" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("heading", { name: /6 month projection/i })).toBeInTheDocument();
  });

  it("uses the selected horizon manual MRR while retaining unit-based one-time revenue", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    await user.selectOptions(screen.getByLabelText("Operra revenue mode"), "manual");
    await user.clear(screen.getByLabelText("Operra 3 month manual MRR"));
    await user.type(screen.getByLabelText("Operra 3 month manual MRR"), "9000");
    await user.clear(screen.getByLabelText("Operra one-time fee"));
    await user.type(screen.getByLabelText("Operra one-time fee"), "400");
    await user.clear(screen.getByLabelText("Operra 3 month projects target"));
    await user.type(screen.getByLabelText("Operra 3 month projects target"), "3");

    const summary = screen.getByRole("region", { name: "Portfolio projection" });
    expect(within(summary).getByText("$9,000", { selector: "[data-total='mrr']" })).toBeInTheDocument();
    expect(within(summary).getByText("$1,200", { selector: "[data-total='one-time']" })).toBeInTheDocument();
  });

  it("accepts cents and preserves decimal projections in calculated and manual modes", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    const monthlyPrice = screen.getByLabelText("Edge Operator monthly price");
    const oneTimeFee = screen.getByLabelText("Edge Operator one-time fee");
    expect(monthlyPrice).toHaveAttribute("step", "0.01");
    expect(oneTimeFee).toHaveAttribute("step", "0.01");

    fireEvent.change(monthlyPrice, { target: { value: "0.50" } });
    fireEvent.change(oneTimeFee, { target: { value: "12.34" } });
    fireEvent.change(screen.getByLabelText("Edge Operator 3 month sites target"), {
      target: { value: "1" },
    });
    expect(screen.getByText("$0.50", { selector: "[data-total='mrr']" })).toBeInTheDocument();
    expect(screen.getByText("$12.34", { selector: "[data-total='one-time']" })).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Edge Operator revenue mode"), "manual");
    const manualMrr = screen.getByLabelText("Edge Operator 3 month manual MRR");
    expect(manualMrr).toHaveAttribute("step", "0.01");
    fireEvent.change(manualMrr, { target: { value: "12.34" } });
    expect(screen.getByText("$12.34", { selector: "[data-total='mrr']" })).toBeInTheDocument();
    expect(screen.getByText("$148.08", { selector: "[data-total='arr']" })).toBeInTheDocument();
    expect(screen.getByLabelText("OAIL plan print report")).toHaveTextContent("$12.34");
    expect(screen.getByLabelText("OAIL plan print report")).toHaveTextContent("$148.08");
  });

  it("edits product identity, custom unit labels, and slider settings accessibly", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    const nameInput = screen.getByLabelText("FieldSafe product name");
    await user.clear(nameInput);
    await user.type(nameInput, "Safe Voice");
    await user.clear(screen.getByLabelText("FieldSafe product description"));
    await user.type(screen.getByLabelText("FieldSafe product description"), "Crew safety planning");
    await user.clear(screen.getByLabelText("FieldSafe unit label"));
    await user.type(screen.getByLabelText("FieldSafe unit label"), "crews");
    await user.clear(screen.getByLabelText("FieldSafe slider minimum"));
    await user.type(screen.getByLabelText("FieldSafe slider minimum"), "10");
    await user.clear(screen.getByLabelText("FieldSafe slider maximum"));
    await user.type(screen.getByLabelText("FieldSafe slider maximum"), "5");
    await user.clear(screen.getByLabelText("FieldSafe slider step"));
    await user.type(screen.getByLabelText("FieldSafe slider step"), "2");

    const range = screen.getByLabelText("FieldSafe 3 month crews target slider");
    expect(range).toHaveAttribute("min", "10");
    expect(range).toHaveAttribute("max", "10");
    expect(range).toHaveAttribute("step", "2");
    expect(screen.getByLabelText("FieldSafe 3 month crews target")).toBeInTheDocument();
  });

  it("raises both target controls to the effective minimum when maximum is lower", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    await user.clear(screen.getByLabelText("FieldSafe slider minimum"));
    await user.type(screen.getByLabelText("FieldSafe slider minimum"), "10");
    await user.clear(screen.getByLabelText("FieldSafe slider maximum"));
    await user.type(screen.getByLabelText("FieldSafe slider maximum"), "5");

    const range = screen.getByLabelText("FieldSafe 3 month users target slider");
    const numeric = screen.getByLabelText("FieldSafe 3 month users target");
    expect(range).toHaveValue("10");
    expect(numeric).toHaveValue(10);
    expect(numeric).toHaveAttribute("min", "10");
    expect(numeric).toHaveAttribute("max", "10");
    expect(numeric).toHaveAttribute("step", "10");
  });

  it("clamps a numeric target above the effective maximum for both controls", () => {
    render(<Planner />);

    const numeric = screen.getByLabelText("Edge Operator 3 month sites target");
    fireEvent.change(numeric, { target: { value: "999" } });

    expect(numeric).toHaveValue(250);
    expect(screen.getByLabelText("Edge Operator 3 month sites target slider")).toHaveValue("250");
  });

  it("normalizes off-step target changes consistently across numeric and range controls", () => {
    render(<Planner />);

    const numeric = screen.getByLabelText("Operra 3 month projects target");
    const range = screen.getByLabelText("Operra 3 month projects target slider");
    fireEvent.change(screen.getByLabelText("Operra slider step"), { target: { value: "10" } });

    fireEvent.change(numeric, { target: { value: "14" } });
    expect(numeric).toHaveValue(10);
    expect(range).toHaveValue("10");

    fireEvent.change(range, { target: { value: "26" } });
    expect(range).toHaveValue("30");
    expect(numeric).toHaveValue(30);
  });

  it("normalizes an above-max target to the greatest valid step below an unaligned maximum", () => {
    render(<Planner />);

    fireEvent.change(screen.getByLabelText("Edge Operator slider maximum"), {
      target: { value: "25" },
    });
    fireEvent.change(screen.getByLabelText("Edge Operator slider step"), {
      target: { value: "10" },
    });
    const numeric = screen.getByLabelText("Edge Operator 3 month sites target");
    const range = screen.getByLabelText("Edge Operator 3 month sites target slider");
    fireEvent.change(numeric, { target: { value: "999" } });

    expect(numeric).toHaveValue(20);
    expect(range).toHaveValue("20");
    expect(numeric).not.toHaveValue(25);
  });

  it("normalizes every horizon when shared slider constraints change", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    await user.click(screen.getByRole("button", { name: "6 months" }));
    fireEvent.change(screen.getByLabelText("Operra 6 month projects target"), {
      target: { value: "49" },
    });
    await user.click(screen.getByRole("button", { name: "3 months" }));
    fireEvent.change(screen.getByLabelText("Operra 3 month projects target"), {
      target: { value: "24" },
    });
    fireEvent.change(screen.getByLabelText("Operra slider maximum"), {
      target: { value: "25" },
    });
    fireEvent.change(screen.getByLabelText("Operra slider step"), {
      target: { value: "10" },
    });

    expect(screen.getByLabelText("Operra 3 month projects target")).toHaveValue(20);
    expect(screen.getByLabelText("Operra 3 month projects target slider")).toHaveValue("20");

    await user.click(screen.getByRole("button", { name: "6 months" }));
    expect(screen.getByLabelText("Operra 6 month projects target")).toHaveValue(20);
    expect(screen.getByLabelText("Operra 6 month projects target slider")).toHaveValue("20");
  });

  it("retains exact slider configuration while normalizing targets", async () => {
    render(<Planner />);
    await screen.findByText("Saved locally");

    fireEvent.change(screen.getByLabelText("FieldSafe slider minimum"), {
      target: { value: "3" },
    });
    fireEvent.change(screen.getByLabelText("FieldSafe slider maximum"), {
      target: { value: "25" },
    });
    fireEvent.change(screen.getByLabelText("FieldSafe slider step"), {
      target: { value: "10" },
    });

    expect(screen.getByLabelText("FieldSafe slider minimum")).toHaveValue(3);
    expect(screen.getByLabelText("FieldSafe slider maximum")).toHaveValue(25);
    expect(screen.getByLabelText("FieldSafe slider step")).toHaveValue(10);
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}");
      expect(stored.products[2].slider).toEqual({ min: 3, max: 25, step: 10 });
    });
  });

  it("edits product and company roadmap milestones and statuses for the selected horizon", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    await user.clear(screen.getByLabelText("Company 3 month milestone"));
    await user.type(screen.getByLabelText("Company 3 month milestone"), "Close design partners");
    await user.selectOptions(screen.getByLabelText("Company 3 month status"), "in-progress");
    await user.clear(screen.getByLabelText("Edge Operator 3 month milestone"));
    await user.type(screen.getByLabelText("Edge Operator 3 month milestone"), "Validate alerts");
    await user.selectOptions(screen.getByLabelText("Edge Operator 3 month status"), "at-risk");

    expect(screen.getByLabelText("Company 3 month status")).toHaveValue("in-progress");
    expect(screen.getByLabelText("Edge Operator 3 month status")).toHaveValue("at-risk");
  });

  it("hydrates stored state before autosaving and preserves its selected horizon", async () => {
    const stored = structuredClone(DEFAULT_STATE);
    stored.selectedHorizon = 12;
    stored.products[0].monthlyPrice = 1750;
    stored.products[0].goals[12].units = 4;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    render(<Planner />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "12 months" })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    });
    expect(screen.getByLabelText("Edge Operator monthly price")).toHaveValue(1750);
    expect(screen.getByText("$7,000", { selector: "[data-total='mrr']" })).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}").selectedHorizon).toBe(12);
  });

  it("autosaves edits and reports successful local persistence", async () => {
    const user = userEvent.setup();
    render(<Planner />);

    await user.clear(screen.getByLabelText("Edge Operator monthly price"));
    await user.type(screen.getByLabelText("Edge Operator monthly price"), "99");

    await waitFor(() => {
      expect(screen.getByText("Saved locally")).toBeInTheDocument();
      expect(
        JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}").products[0].monthlyPrice,
      ).toBe(99);
    });
  });

  it("shows Saving locally before the latest edit becomes Saved locally", async () => {
    render(<Planner />);
    await screen.findByText("Saved locally");

    fireEvent.change(screen.getByLabelText("Edge Operator monthly price"), {
      target: { value: "12.34" },
    });

    expect(screen.getByRole("status")).toHaveTextContent("Saving locally");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Saved locally"));
    expect(
      JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}").products[0].monthlyPrice,
    ).toBe(12.34);
  });

  it("does not let a reset status mask an edit made during the save debounce", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<Planner />);
    await screen.findByText("Saved locally");

    fireEvent.click(screen.getByRole("button", { name: "Reset plan" }));
    fireEvent.change(screen.getByLabelText("Edge Operator monthly price"), {
      target: { value: "0.50" },
    });

    expect(screen.getByRole("status")).toHaveTextContent("Saving locally");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Saved locally"));
    expect(
      JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "{}").products[0].monthlyPrice,
    ).toBe(0.5);
  });

  it("requires confirmation before resetting the current release defaults", async () => {
    const user = userEvent.setup();
    const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    render(<Planner />);

    await user.clear(screen.getByLabelText("Edge Operator monthly price"));
    await user.type(screen.getByLabelText("Edge Operator monthly price"), "500");
    await user.click(screen.getByRole("button", { name: "Reset plan" }));
    expect(screen.getByLabelText("Edge Operator monthly price")).toHaveValue(500);

    await user.click(screen.getByRole("button", { name: "Reset plan" }));
    expect(screen.getByLabelText("Edge Operator monthly price")).toHaveValue(0);
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Plan reset")).toBeInTheDocument();
  });

  it("exposes every fixed product field with deterministic labels", () => {
    render(<Planner />);

    for (const name of ["Edge Operator", "Operra", "FieldSafe"]) {
      expect(screen.getByLabelText(`${name} product name`)).toBeInTheDocument();
      expect(screen.getByLabelText(`${name} product description`)).toBeInTheDocument();
      expect(screen.getByLabelText(`${name} revenue mode`)).toBeInTheDocument();
      expect(screen.getByLabelText(`${name} unit label`)).toBeInTheDocument();
      expect(screen.getByLabelText(`${name} monthly price`)).toBeInTheDocument();
      expect(screen.getByLabelText(`${name} one-time fee`)).toBeInTheDocument();
      expect(screen.getByLabelText(`${name} slider minimum`)).toBeInTheDocument();
      expect(screen.getByLabelText(`${name} slider maximum`)).toBeInTheDocument();
      expect(screen.getByLabelText(`${name} slider step`)).toBeInTheDocument();
    }
  });
});
