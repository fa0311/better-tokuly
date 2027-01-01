import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { Linking } from "react-native";
import { testQueryClient } from "#/testing/query";
import { RemoteNoteCard } from "../remote-note-card";

const image = (name: string) => ({
  image: { url: `https://api.example/${name}.jpg`, width: 960, height: 640 },
  alt: name,
});

it("a picture of a post elsewhere opens full screen here, at the one tapped and with its description", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
  const note = create(notes.NoteSchema, {
    id: "n1",
    author: { displayName: "ボブ" },
    remote: {
      address: "@bob@m.example",
      url: "https://m.example/@bob/1",
      images: [image("うみ"), image("やま")],
    },
  });
  await render(
    <QueryClientProvider client={testQueryClient()}>
      <RemoteNoteCard note={note} />
    </QueryClientProvider>,
  );
  expect(screen.queryByTestId("media-viewer")).toBeNull();
  await fireEvent.press(screen.getByRole("imagebutton", { name: "やま" }));
  expect(screen.getByTestId("media-viewer-position")).toHaveTextContent("2 / 2");
  expect(screen.getByText("やま")).toBeTruthy();
  expect(open).not.toHaveBeenCalled();
});
