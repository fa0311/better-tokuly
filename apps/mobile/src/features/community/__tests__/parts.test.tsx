import { render, screen } from "@testing-library/react-native";
import { community, create } from "@tokuly/api";
import { CommunityRow } from "../parts";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

it("says how many are in a community in words", async () => {
  for (const memberCount of [1, 1234]) {
    const neko = create(community.CommunitySchema, { id: "c1", handle: "neko", memberCount });
    const view = await render(<CommunityRow community={neko} />);
    expect(screen.getByText(new RegExp(`${memberCount.toLocaleString("ja-JP")}人`))).toBeTruthy();
    await view.unmount();
  }
});

it("says what one is in one's own community, beside its category", async () => {
  const neko = create(community.CommunitySchema, {
    id: "c1",
    handle: "neko",
    category: community.CommunityCategory.GAME,
    viewer: { role: community.MemberRole.OWNER, status: community.MembershipStatus.MEMBER },
  });
  const view = await render(<CommunityRow own community={neko} />);
  expect(screen.getByText("オーナー")).toBeTruthy();
  expect(screen.getByText(/ゲーム/)).toBeTruthy();
  await view.unmount();
  await render(<CommunityRow community={neko} />);
  expect(screen.queryByText("オーナー")).toBeNull();
});
