import { act } from "@testing-library/react-native";

/** An answer that comes when the test says so, a minute later by the clock. */
export function lateAnswer<Answer>(answer: () => Promise<Answer>) {
  let give: () => void = () => {};
  const given = new Promise<void>((resolve) => {
    give = resolve;
  });
  return {
    read: () => given.then(answer),
    async comes() {
      const now = Date.now.bind(Date);
      const clock = jest.spyOn(Date, "now").mockImplementation(() => now() + 60_000);
      await act(async () => give());
      clock.mockRestore();
    },
  };
}
