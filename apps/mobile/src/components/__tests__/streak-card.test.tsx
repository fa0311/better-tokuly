import { render, screen } from "@testing-library/react-native";
import { StreakCard } from "../streak-card";

it.each([
  [0, "none", "grayscale(1)"],
  [1, "running", undefined],
] as const)("draws the flame of %d days as one that burns or not", async (days, look, filter) => {
  await render(
    <StreakCard label="" look={look} title="れんぞく" keep="" tone="todo" days={days} best={3} />,
  );
  const flame = screen.getByText("🔥");
  if (filter) expect(flame).toHaveStyle({ filter });
  else expect(flame).not.toHaveStyle({ filter: "grayscale(1)" });
});
