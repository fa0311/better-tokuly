import { expect, rpc, test } from "./support";

test("the video, shorts and live studios keep the selected channel across navigation", async ({
  page,
  request,
  me,
}) => {
  const prefix = me.userId.replaceAll("-", "").slice(0, 10);
  for (const [index, name] of ["制作チャンネル", "配信チャンネル"].entries()) {
    await rpc(
      request,
      "tokuly.video.v1.ChannelService/CreateChannel",
      { handle: `studio_${prefix}_${index}`, name },
      me,
    );
  }

  await page.goto("/studio");
  const channel = page.getByRole("radio", { name: "配信チャンネル" });
  await channel.click();
  await expect(channel).toHaveAttribute("aria-checked", "true");

  const formats = page.getByRole("navigation", { name: "つくるのメニュー" });
  await expect(formats.getByRole("link", { name: "概要", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  // The way to the numbers stands in the same place over each list, and leads to that kind's.
  const numbers = page
    .getByRole("navigation", { name: "スタジオのショートカット" })
    .getByRole("link", { name: "アナリティクス" });
  await formats.getByRole("link", { name: "動画", exact: true }).click();
  await expect(page).toHaveURL(/\/studio\/videos$/);
  await expect(numbers).toHaveAttribute("href", "/studio/analytics");
  const place = await numbers.boundingBox();
  await expect(channel).toHaveAttribute("aria-checked", "true");
  await formats.getByRole("link", { name: "ショート", exact: true }).click();
  await expect(page).toHaveURL(/\/shorts\/studio$/);
  await expect(numbers).toHaveAttribute("href", "/studio/analytics?kind=shorts");
  expect(await numbers.boundingBox()).toEqual(place);
  await expect(channel).toHaveAttribute("aria-checked", "true");

  const all = page.getByRole("radio", { name: "すべてのチャンネル" });
  await all.click();
  await expect(all).toHaveAttribute("aria-checked", "true");

  await formats.getByRole("link", { name: "ライブ", exact: true }).click();
  await expect(page).toHaveURL(/\/studio\/live$/);
  await expect(numbers).toHaveAttribute("href", "/studio/analytics?kind=streams");
  expect(await numbers.boundingBox()).toEqual(place);
  await expect(channel).toHaveAttribute("aria-checked", "true");
  await page.reload();
  await expect(channel).toHaveAttribute("aria-checked", "true");
  await expect(formats.getByRole("link", { name: "ライブ", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
});
