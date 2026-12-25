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
