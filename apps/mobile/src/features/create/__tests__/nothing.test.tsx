import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { Nothing, NothingStrip } from "../nothing";
import { useCreate } from "../store";

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), navigate: jest.fn() },
  useFocusEffect: jest.fn(),
}));

beforeEach(() => {
  jest.clearAllMocks();
  useCreate.setState({ read: undefined, open: false, startingHangout: false, subject: {} });
});

describe("an empty page of somebody who has just started", () => {
  it("says what will be here and opens where it is found, on this app's own screen", async () => {
    await render(<Nothing of="friends" />);
    expect(screen.getByTestId("nothing-friends")).toHaveTextContent(/ともだち/);
    await fireEvent.press(screen.getByTestId("fill-findFriends"));
    expect(router.push).toHaveBeenCalledWith("/add-friend?tab=find");
  });

  it("goes back to a tab, and stacks no second one", async () => {
    await render(<Nothing of="bookmarks" />);
    await fireEvent.press(screen.getByTestId("fill-readNotes"));
    expect(router.navigate).toHaveBeenCalledWith("/notes?tab=global");
    expect(router.push).not.toHaveBeenCalled();
  });

  it("starts what one makes with what the page is about", async () => {
    useCreate.setState({ read: () => ({ note: { channel: "c1" } }) });
    await render(<Nothing of="ownNotes" />);
    await fireEvent.press(screen.getByTestId("fill-note"));
    expect(router.push).toHaveBeenCalledWith("/notes/compose?channel=c1");
  });

  it("opens the page's own form, before any address", async () => {
    const open = jest.fn();
    await render(<Nothing of="notesHome" runs={{ note: open, readNotes: open }} />);
    await fireEvent.press(screen.getByTestId(/^fill-/));
    expect(open).toHaveBeenCalledTimes(1);
    expect(router.push).not.toHaveBeenCalled();
  });

  it("has no button where the page has no form for it, nor what it would be made in", async () => {
    await render(<Nothing of="circles" />);
    expect(screen.queryByTestId(/^fill-/)).toBeNull();
    await render(<Nothing of="threads" runs={{ thread: jest.fn() }} />);
    expect(screen.queryByTestId(/^fill-/)).toBeNull();
  });

  it("is the same on one line", async () => {
    await render(<NothingStrip of="mapFriends" />);
    await fireEvent.press(screen.getByTestId("fill-findFriends"));
    expect(router.push).toHaveBeenCalledWith("/add-friend?tab=find");
  });
});
