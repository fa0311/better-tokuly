import { render, screen } from "@testing-library/react-native";
import { create, notify } from "@tokuly/api";
import { Text } from "react-native";
import { EntryText } from "../entry-text";

/** This server's own `:cat:`. */
jest.mock("#/features/emoji/catalog", () => ({
  useCatalog: () => ({
    byName: new Map([
      ["cat", { name: "cat", sensitive: false, url: "https://here/cat", stills: [] }],
    ]),
  }),
}));

const pictures = async (kind: string, emojis: { name: string; image: { url: string } }[] = []) => {
  const entry = create(notify.NotificationSchema, { kind, title: "ボブ :cat:さん", emojis });
  await render(
    <Text>
      <EntryText entry={entry} text={entry.title} size={16} />
    </Text>,
  );
  return screen.queryAllByLabelText(":cat:");
};

describe("the emoji in an entry", () => {
  it("are those that came with it when it is from another server", async () => {
    const [picture] = await pictures("note.remote_like", [
      { name: "cat", image: { url: "https://here/media/remote/cat" } },
    ]);
    expect(picture?.props.source).toEqual({ uri: "https://here/media/remote/cat" });
  });

  it("are never this server's for a name from elsewhere", async () => {
    expect(await pictures("note.remote_like")).toHaveLength(0);
    expect(screen.getByText("ボブ :cat:さん")).toBeOnTheScreen();
  });

  it("are this server's for an entry from here", async () => {
    expect(await pictures("social.followed")).toHaveLength(1);
  });
});
