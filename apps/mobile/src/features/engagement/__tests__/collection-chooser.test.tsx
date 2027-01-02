import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, engagement } from "@tokuly/api";
import { Dimensions, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { CollectionChooser } from "../collection-chooser";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/as-account", () => ({ asAccount: (send: () => unknown) => send() }));

const subject = { type: common.SubjectType.NOTE, id: "n1" };

/** The chooser of a note not saved yet, whose collections come when the test says. */
async function open({ addBookmark = jest.fn() } = {}) {
  const collections = Promise.withResolvers<{ collections: engagement.Collection[] }>();
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listCollections: () => collections.promise,
      batchGetEngagement: async () => ({
        engagements: [create(engagement.SubjectEngagementSchema, { subject })],
      }),
      addBookmark,
    }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 400, height: 800 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <CollectionChooser subject={subject} visible onClose={() => {}} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  return collections;
}
const newOne = () => screen.getByTestId("collection-new", { includeHiddenElements: true });

it("has the field for a new collection out of sight until the ones there are stand over it", async () => {
  const collections = await open();
  expect(screen.getByTestId("collection-done")).toBeVisible();
  expect(newOne()).not.toBeVisible();
  await act(async () =>
    collections.resolve({
      collections: [create(engagement.CollectionSchema, { id: "c1", name: "あとで読む" })],
    }),
  );
  expect(await screen.findByTestId("collection-c1")).toBeVisible();
  expect(newOne()).toBeVisible();
});

/** The height the sheet gives what is in it, and whether what is at its foot takes the room over it. */
function room() {
  const styles = [];
  for (let at = screen.getByTestId("collection-done").parent; at; at = at.parent)
    styles.push(StyleSheet.flatten(at.props.style) ?? {});
  return {
    height: styles.find(({ height }) => typeof height === "number")?.height,
    fills: styles.some(({ flexGrow, minHeight }) => flexGrow === 1 && minHeight === 1),
  };
}

it("is as tall before the collections are there as after, so that they move nothing", async () => {
  const collections = await open();
  const tall = { height: Math.round(Dimensions.get("window").height * 0.6), fills: true };
  expect(room()).toEqual(tall);
  await act(async () => collections.resolve({ collections: [] }));
  await waitFor(() => expect(newOne()).toBeVisible());
  expect(room()).toEqual(tall);
});

it("offers a new collection also where the ones there are could not be read", async () => {
  const collections = await open();
  await act(async () => collections.reject(new ConnectError("down", Code.InvalidArgument)));
  expect(await screen.findByText("もう一度")).toBeVisible();
  expect(newOne()).toBeVisible();
});

it("has the room of the way to stop saving from the start, so that it moves nothing once there is something saved", async () => {
  const collections = await open({ addBookmark: jest.fn(async () => ({ bookmarkCount: 1n })) });
  await act(async () =>
    collections.resolve({
      collections: [create(engagement.CollectionSchema, { id: "c1", name: "あとで読む" })],
    }),
  );
  const collection = await screen.findByTestId("collection-c1");
  // Laid out, and nobody's to see, to press or to hear of.
  const way = screen.getByText("保存をやめる", { includeHiddenElements: true });
  expect(way).not.toBeVisible();
  expect(screen.queryByText("保存をやめる")).toBeNull();

  await fireEvent(collection, "valueChange", true);
  expect(await screen.findByText("保存をやめる")).toBeVisible();
  expect(screen.getByText("保存をやめる")).toBe(way);
});
