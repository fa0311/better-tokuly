import { expect, it } from "vitest";
import { REPORT_TEXT_MAX, reportRoom, reportText } from "./rules";

it("sends what was written, and what is attached after it, within what a report holds", () => {
  expect(reportText(" spam ")).toBe("spam");
  expect(reportText("spam", "Aoi: hi")).toBe("spam\n\n---\nAoi: hi");
  expect(reportRoom()).toBe(REPORT_TEXT_MAX);
  const long = "あ".repeat(5000);
  expect(reportText("b".repeat(reportRoom(long)), long)).toHaveLength(REPORT_TEXT_MAX);
});
