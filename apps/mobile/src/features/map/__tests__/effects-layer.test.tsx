import { create } from "@bufbuild/protobuf";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react-native";
import { social } from "@tokuly/api";
import type { MapEffect } from "@tokuly/core/map";
import { StyleSheet } from "react-native";
import { testQueryClient } from "#/testing/query";
import { EffectsLayer } from "../effects-layer";

const reaction = create(social.MapReactionSchema, {
  id: "r",
  from: { id: "aoi" },
  toUserId: "me",
  kind: social.MapReactionKind.HEARTS,
  intensity: 1,
});
let mockHeard: (effect: MapEffect) => void = () => undefined;
let mockEnd = 200;
jest.mock("../heard", () => ({
  useHeard: (_viewer: string, _watched: boolean, heard: typeof mockHeard) => {
    mockHeard = heard;
  },
}));
jest.mock("../happenings/watched", () => ({ useWatched: () => true }));
jest.mock("../effects", () => ({ useMotion: () => 1 }));
jest.mock("#/components/toast", () => ({
  ...jest.requireActual<object>("#/components/toast"),
  useToastEnd: () => mockEnd,
}));

const layer = (client = testQueryClient()) => (
  <QueryClientProvider client={client}>
    <EffectsLayer
      view={{ center: [139.7, 35.6], zoom: 12, bearing: 0 } as never}
      size={{ width: 400, height: 800 }}
      foot={0}
      pinHeight={60}
      onShake={() => undefined}
    />
  </QueryClientProvider>
);

/** How high the first of what flies stands. */
const height = () => {
  const [glyph] = screen.getAllByTestId("flying", { includeHiddenElements: true });
  const { transform } = StyleSheet.flatten(glyph?.props.style) as {
    transform: { translateY?: number }[];
  };
  return transform.find((one) => one.translateY !== undefined)?.translateY ?? Number.NaN;
};

it("makes way for a toast that comes while it is in the air, and does not turn round when one goes", async () => {
  const client = testQueryClient();
  await render(layer(client));
  await act(async () => mockHeard({ kind: "reaction", direction: "incoming", reaction }));
  const thrown = height();
  const comes = async (end: number) => {
    mockEnd = end;
    await screen.rerender(layer(client));
  };
  await comes(260);
  expect(height()).toBeCloseTo(thrown + 60, 0);
  await comes(200);
  expect(height()).toBeCloseTo(thrown + 60, 0);
});
