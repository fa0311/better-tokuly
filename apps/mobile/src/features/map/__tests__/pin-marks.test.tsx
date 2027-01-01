import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react-native";
import { create, fromDate, geo, social } from "@tokuly/api";
import type { FriendMark } from "@tokuly/core/map";
import type { ReactNode } from "react";
import { Text } from "react-native";
import { useSlotActions } from "#/features/engagement/action-tiles";
import { useRoomOnMap } from "#/features/engagement/show-on-map";
import { testQueryClient } from "#/testing/query";
import { FriendPin } from "../friend-pin";
import { useLocations } from "../locations-store";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

const NOW = Date.UTC(2026, 11, 24);
const AOI = create(social.FriendSchema, { user: { id: "aoi", displayName: "あおい" } });
const HERE = create(geo.FriendLocationSchema, {
  userId: "aoi",
  position: { lat: 35.66, lng: 139.7 },
  recordedAt: fromDate(new Date(NOW)),
});
const FREE: FriendMark = { id: "free", emoji: "🙌", text: "今ひま" };
const BIRTHDAY: FriendMark = { id: "birthday", emoji: "🎂", text: "今日は誕生日！" };

const pin = (marks: FriendMark[], sos = false) => (
  <FriendPin
    friend={AOI}
    location={HERE}
    online={false}
    now={NOW}
    marks={marks}
    sos={sos}
    named={false}
    onPress={jest.fn()}
  />
);

describe("what a pin wears", () => {
  it("is what its friend is up to, said with their name, and nothing beside an SOS", async () => {
    await render(pin([FREE, BIRTHDAY]));
    expect(screen.getByTestId("pin-marks")).toHaveTextContent("🙌🎂");
    expect(screen.getByLabelText(/あおい.*今ひま · 今日は誕生日！/)).toBeTruthy();

    await screen.rerender(pin([FREE, BIRTHDAY], true));
    expect(screen.queryByTestId("pin-marks")).toBeNull();
    await screen.rerender(pin([]));
    expect(screen.queryByTestId("pin-marks")).toBeNull();
  });
});

describe("「地図で見る」 of a room", () => {
  const queryClient = testQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  function Entry() {
    const [entry] = useSlotActions(useRoomOnMap({ id: "r" }, ["ren", "aoi"]), {});
    return <Text testID="entry">{entry?.refused ?? "open"}</Text>;
  }

  it("keeps its place, and opens once somebody in it is on the map", async () => {
    useLocations.setState({ friends: {} });
    const { rerender } = await render(<Entry />, { wrapper });
    expect(screen.getByTestId("entry")).toHaveTextContent("まだマップにいないよ。");
    useLocations.setState({ friends: { aoi: HERE } });
    await rerender(<Entry />);
    expect(screen.getByTestId("entry")).toHaveTextContent("open");
  });
});
