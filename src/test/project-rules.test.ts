import { describe, expect, it } from "vitest";

import { isDueWithinWeek, isOverdue, toggledStatus } from "@/lib/project-rules";

const today = "2026-12-22";

describe("overdue projects", () => {
  it("is overdue when the deadline passed and the status is In progress", () => {
    expect(isOverdue({ deadline: "2026-12-21", status: "In progress" }, today)).toBe(true);
  });
  it("is not overdue once delivered, or when due today or later", () => {
    expect(isOverdue({ deadline: "2026-12-21", status: "Delivered" }, today)).toBe(false);
    expect(isOverdue({ deadline: "2026-12-22", status: "In progress" }, today)).toBe(false);
  });
});

describe("deadlines in the next 7 days", () => {
  it("includes today through 7 days ahead and nothing else", () => {
    expect(isDueWithinWeek("2026-12-22", today)).toBe(true);
    expect(isDueWithinWeek("2026-12-29", today)).toBe(true);
    expect(isDueWithinWeek("2026-12-30", today)).toBe(false);
    expect(isDueWithinWeek("2026-12-21", today)).toBe(false);
  });
});

describe("status toggle", () => {
  it("switches between In progress and Delivered", () => {
    expect(toggledStatus("In progress")).toBe("Delivered");
    expect(toggledStatus("Delivered")).toBe("In progress");
  });
});
