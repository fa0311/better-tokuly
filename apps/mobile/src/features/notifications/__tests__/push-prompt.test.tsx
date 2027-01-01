import { fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { enablePush } from "../push";
import { PushPrompt, useOffersPush } from "../push-prompt";
import { usePushRest } from "../push-rest";

const mockStored = new Map<string, string>();
let mockStatus = "off";
jest.mock("#/platform/secure-storage", () => ({
  ...jest.requireActual("#/platform/secure-storage"),
  readJson: async (key: string, _schema: unknown, fallback: unknown) =>
    mockStored.has(key) ? JSON.parse(mockStored.get(key) ?? "") : fallback,
  writeJson: async (key: string, value: unknown) => void mockStored.set(key, JSON.stringify(value)),
}));
jest.mock("../push", () => ({
  enablePush: jest.fn(async () => undefined),
  usePushStatus: () => mockStatus,
  usePush: { getState: () => ({ choice: "on", permission: "granted" }) },
}));

function Inbox() {
  const offers = useOffersPush();
  if (offers === undefined) return <Text>…</Text>;
  return offers ? <PushPrompt of={offers} /> : <Text>none</Text>;
}

beforeEach(() => {
  mockStored.clear();
  mockStatus = "off";
  usePushRest.setState({ record: null, moment: null, answered: false });
});

it("offers to turn push on, and rests after later", async () => {
  await render(<Inbox />);
  await fireEvent.press(await screen.findByTestId("push-prompt-enable"));
  expect(enablePush).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByTestId("push-prompt-later"));
  expect(screen.getByText("none")).toBeOnTheScreen();
  // The floating offer rests too: one answer for both.
  expect(mockStored.has("tokuly.nudge.push")).toBe(true);
});

it("says how to allow it where the phone says no", async () => {
  mockStatus = "denied";
  await render(<Inbox />);
  expect(await screen.findByTestId("push-prompt-settings")).toBeOnTheScreen();
});

it("is not decided before it is known whether push is on", async () => {
  mockStatus = "loading";
  await render(<Inbox />);
  expect(screen.getByText("…")).toBeOnTheScreen();
});
