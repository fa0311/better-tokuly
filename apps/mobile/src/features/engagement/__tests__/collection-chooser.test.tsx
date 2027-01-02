import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react-native";
import { Code, ConnectError, common, create, engagement } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { CollectionChooser } from "../collection-chooser";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

/** The chooser of a note, whose collections come when the test says. */
async function open() {
  const collections = Promise.withResolvers<{ collections: engagement.Collection[] }>();
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listCollections: () => collections.promise,
      batchGetEngagement: async () => ({ engagements: [] }),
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
        <CollectionChooser
          subject={{ type: common.SubjectType.NOTE, id: "n1" }}
          visible
          onClose={() => {}}
        />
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

it("offers a new collection also where the ones there are could not be read", async () => {
  const collections = await open();
  await act(async () => collections.reject(new ConnectError("down", Code.InvalidArgument)));
  expect(await screen.findByText("もう一度")).toBeVisible();
  expect(newOne()).toBeVisible();
});
