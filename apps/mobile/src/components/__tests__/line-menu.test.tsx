import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { type LineAction, LineMenus, MessageLine } from "../message";

interface Said {
  id: string;
  pinned?: boolean;
  mayEdit?: boolean;
  reacted?: boolean;
}

const picked = jest.fn();

/** A room that draws its messages in lines of its own order, as a list that uses its rows again does. */
function Room({ said }: { said: readonly Said[] }) {
  const menuOf = (message: Said) => {
    const entry = (key: LineAction["key"]): LineAction => ({
      key,
      onPress: () => picked(`${key} ${message.id}`),
    });
    return {
      id: message.id,
      title: message.id,
      description: `words of ${message.id}`,
      actions: [
        entry("delete"),
        entry(message.pinned ? "unpin" : "pin"),
        ...(message.mayEdit ? [entry("edit")] : []),
        ...(message.reacted ? [entry("reactions")] : []),
        entry("reply"),
      ],
      quick: () => <Text>{message.reacted ? "reacted" : "not reacted"}</Text>,
    };
  };
  return (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <LineMenus holds={(id) => said.some((message) => message.id === id)}>
        {said.map((message, place) => (
          <MessageLine
            key={place}
            look="post"
            testID={`line-${message.id}`}
            menu={() => menuOf(message)}
          >
            <Text>{message.id}</Text>
          </MessageLine>
        ))}
      </LineMenus>
    </SafeAreaProvider>
  );
}

const entries = () =>
  screen.queryAllByTestId(/^sheet-(reply|edit|pin|unpin|reactions|delete)$/).map((entry) => {
    const off = entry.props.accessibilityState?.disabled ? " off" : "";
    return `${String(entry.props.testID).replace("sheet-", "")}${off}`;
  });

async function opened(said: readonly Said[]) {
  const view = await render(<Room said={said} />);
  await fireEvent(screen.getByTestId("line-a"), "longPress");
  return (next: readonly Said[]) => view.rerender(<Room said={next} />);
}

beforeEach(() => picked.mockClear());

test("the menu says what the message says, and that it is gone in the same line", async () => {
  const now = await opened([{ id: "a" }]);
  expect(screen.getByText("words of a")).toHaveProp("numberOfLines", 1);
  await now([]);
  expect(screen.queryByText("words of a")).toBeNull();
});

test("an entry says what it does now, and nothing changes its place", async () => {
  const now = await opened([{ id: "a", mayEdit: true }]);
  expect(entries()).toEqual(["reply", "edit", "pin", "delete"]);
  expect(screen.getByText("not reacted")).toBeOnTheScreen();

  await now([{ id: "a", pinned: true, reacted: true }]);
  expect(entries()).toEqual(["reply", "edit off", "unpin", "delete"]);
  expect(screen.getByText("reacted")).toBeOnTheScreen();

  await act(async () => fireEvent.press(screen.getByTestId("sheet-unpin")));
  expect(picked).toHaveBeenCalledWith("unpin a");
});

test("the menu stays with its message when the line draws another one", async () => {
  const now = await opened([{ id: "a" }]);
  await now([{ id: "b", pinned: true }, { id: "a" }]);
  expect(entries()).toEqual(["reply", "pin", "delete"]);
  await act(async () => fireEvent.press(screen.getByTestId("sheet-pin")));
  expect(picked).toHaveBeenCalledWith("pin a");
});

test("a message that is gone leaves its menu open, and says so", async () => {
  const now = await opened([{ id: "a" }, { id: "b" }]);
  expect(screen.queryByText("このメッセージはもうないよ")).toBeNull();
  await now([{ id: "b" }]);
  expect(entries()).toEqual(["reply off", "pin off", "delete off"]);
  expect(screen.getByText("このメッセージはもうないよ")).toBeOnTheScreen();
});
