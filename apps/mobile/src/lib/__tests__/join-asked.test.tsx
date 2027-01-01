import { renderHook } from "@testing-library/react-native";
import { askToJoin, pageOpens } from "@tokuly/core/spaces/joining";
import { useJoinAsked } from "../join-asked";

const join = jest.fn();
beforeEach(() => jest.clearAllMocks());

/** The screen of the place "a", and what it knows of whether the person can be let in. */
const screenOf = (can: boolean | undefined) =>
  renderHook(({ can }: { can: boolean | undefined }) => useJoinAsked("a", can, join), {
    initialProps: { can },
  });

it("waits for what the screen does not know yet, and joins once", async () => {
  askToJoin("a", "/spaces/a");
  const { rerender } = await screenOf(undefined);
  expect(join).not.toHaveBeenCalled();
  await rerender({ can: true });
  await rerender({ can: false });
  await rerender({ can: true });
  expect(join).toHaveBeenCalledTimes(1);
});

it("lets nobody in who pressed before the place said no", async () => {
  askToJoin("a", "/spaces/a");
  const { rerender } = await screenOf(false);
  await rerender({ can: true });
  expect(join).not.toHaveBeenCalled();
});

it("lets nobody in who went to another screen before this one knew", async () => {
  askToJoin("a", "/spaces/a");
  const { rerender } = await screenOf(undefined);
  pageOpens("/spaces");
  await rerender({ can: true });
  expect(join).not.toHaveBeenCalled();
});
