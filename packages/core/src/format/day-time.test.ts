import { expect, it } from "vitest";
import { formatDate } from "./dates";
import { dayWithTime } from "./day-time";

it("joins a day and a time as the one shape with both does", () => {
  const at = Date.UTC(2026, 11, 26, 15, 30);
  for (const language of ["ja", "en"])
    expect(
      dayWithTime(
        language,
        formatDate(language, at, "dayWeekday", "UTC"),
        formatDate(language, at, "time", "UTC"),
      ),
    ).toBe(formatDate(language, at, "dayWeekdayTime", "UTC"));
});
