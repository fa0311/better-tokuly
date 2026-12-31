import { render, screen } from "@testing-library/react-native";
import type { ScrollViewInstance } from "react-native";
import { KeepsFoot } from "../keeps-foot.android";

jest.mock("expo", () => ({
  ...jest.requireActual("expo"),
  requireOptionalNativeModule: () => ({}),
  requireNativeView: () => "KeepsFootView",
}));
jest
  .spyOn(jest.requireActual("react-native"), "findNodeHandle", "get")
  .mockReturnValue((view: unknown) => (view as { tag: number } | null)?.tag);

const list = (tag: number) => ({ tag }) as unknown as ScrollViewInstance;

it("tells the platform which list it is, and when it is another one", async () => {
  const scroller = { current: list(7) as ScrollViewInstance | null };
  const part = () => <KeepsFoot scroller={scroller}>{() => null}</KeepsFoot>;
  await render(part());
  const told = () =>
    (screen.toJSON() as unknown as { props: { scroller: unknown } }).props.scroller;
  expect(told()).toBe(7);
  scroller.current = list(8);
  await screen.rerender(part());
  expect(told()).toBe(8);
  scroller.current = null;
  await screen.rerender(part());
  expect(told()).toBeNull();
});
