import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { SUBJECT_ACTIONS } from "@tokuly/core/actions";
import { router } from "expo-router";
import { CreateHost } from "../create-sheet";
import { type PageSubject, useCreate } from "../store";

const mockToday = jest.fn();
const mockHangouts = jest.fn();
jest.mock("#/features/moments/data", () => ({ useMomentToday: () => ({ data: mockToday() }) }));
jest.mock("#/features/spaces/data", () => ({
  useHangouts: () => ({ data: mockHangouts() }),
  useSpacesConfig: () => ({ data: { maxHangouts: 1 } }),
}));
jest.mock("#/features/settings/preferences", () => ({
  useFormatDistance: () => (meters: number) => `${meters} m`,
}));
const mockForm = jest.fn();
jest.mock("../start-together", () => ({
  StartTogether: ({ starting }: { starting: unknown }) => {
    mockForm(starting);
    return null;
  },
}));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, useFocusEffect: jest.fn() }));

const open = async (subject: PageSubject = {}) => {
  await render(<CreateHost />);
  expect(mockToday).not.toHaveBeenCalled();
  await act(async () => useCreate.setState({ open: true, subject }));
};
const choose = async (id: string) => {
  await fireEvent.press(await screen.findByTestId(`sheet-${id}`));
};

beforeEach(() => {
  jest.clearAllMocks();
  useCreate.setState({ open: false, starting: undefined, subject: {} });
  mockToday.mockReturnValue(undefined);
  mockHangouts.mockReturnValue(undefined);
});

describe("the create sheet", () => {
  it("offers everything one can make, in the model's order", async () => {
    await open();
    const ids = screen.getAllByTestId(/^sheet-(?!outside)/).map((entry) => entry.props.testID);
    // A drop is left at a spot of the map, and this page is not about one.
    const every = SUBJECT_ACTIONS.me.filter(({ id }) => id !== "drop");
    expect(ids).toEqual(every.map(({ id }) => `sheet-${id}`));
  });

  it.each(["drop", "note"])("starts a %s at the spot the map looks at", async (kind) => {
    await open({ here: { lat: 35.66, lng: 139.7 } });
    await choose(kind);
    expect(router.push).toHaveBeenCalledWith(`/here?kind=${kind}&at=35.66%2C139.7`);
  });

  it("checks in where the phone is, whatever the map looks at", async () => {
    await open({ here: { lat: 35.66, lng: 139.7 } });
    await choose("checkIn");
    expect(router.push).toHaveBeenCalledWith("/here?kind=checkIn");
  });

  it("starts a plan and a hangout with the friend whose card is open", async () => {
    const friend = { id: "u1", handle: "aoi" } as never;
    await open({ friend });
    await choose("plan");
    expect(router.push).toHaveBeenCalledWith(expect.stringContaining("invite=u1"));
    await act(async () => useCreate.setState({ open: true }));
    await choose("hangout");
    expect(mockForm).toHaveBeenLastCalledWith({ kind: "hangout", invited: [friend] });
  });

  it("says why not, instead of opening what is refused now", async () => {
    mockToday.mockReturnValue({ posted: false });
    mockHangouts.mockReturnValue({ hangouts: [{ viewer: { owner: true } }] });
    await open();
    expect((await screen.findByTestId("sheet-hangout")).props.accessibilityHint).toBeTruthy();
    await choose("moment");
    expect(router.push).not.toHaveBeenCalled();
  });
});
