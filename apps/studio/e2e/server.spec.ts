import { expect, test } from "@playwright/test";

const NAME = "とくりー.ゆき.example";
/** The same name as the network has it. */
const WIRE = new URL(`https://${NAME}`).host;

test("a server's name typed in Japanese, or in Punycode, is taken and shown in its own letters", async ({
  page,
}) => {
  const asked: string[] = [];
  // The server of that name is the one of these tests.
  await page.route(`https://${WIRE}/**`, async (route) => {
    const url = new URL(route.request().url());
    asked.push(url.host);
    const answer = await route.fetch({
      url: `${process.env.VITE_TOKULY_URL ?? "http://localhost:3000"}${url.pathname}${url.search}`,
    });
    await route.fulfill({ response: answer });
  });
  await page.goto("/");
  const change = page.getByRole("button", { name: "サーバーを変える" });
  const address = page.getByTestId("server-input");
  await change.click();

  // What is no address says so under its field, and what was typed stays.
  await address.fill("わたし@とくりー.example");
  await page.getByRole("button", { name: "このサーバーにつなぐ" }).click();
  await expect(address).toHaveAccessibleDescription(/アドレスの形がちがうみたい/);
  await expect(address).toHaveValue("わたし@とくりー.example");

  // As a Japanese keyboard types it, with the dots in full width: it stands so while it is written.
  await address.fill("とくりー．ゆき．ｅｘａｍｐｌｅ");
  await expect(address).toHaveValue("とくりー．ゆき．ｅｘａｍｐｌｅ");
  await address.press("Enter");
  // The studio starts over on it.
  await expect(address).toHaveCount(0);
  expect(new Set(asked)).toEqual(new Set([WIRE]));
  await change.click();
  await expect(address).toHaveValue(new RegExp(NAME));

  // The same server in Punycode is the one it has: back to where they were.
  await address.fill(WIRE);
  await page.getByRole("button", { name: "このサーバーにつなぐ" }).click();
  await expect(address).toHaveCount(0);
});
