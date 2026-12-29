import { expect, it } from "vitest";
import { safeHref, safeImageSrc } from "./safe";

it("follows the web, mail and pages of this server, and nothing else", () => {
  for (const url of ["https://example.com/a", "HTTP://example.com", "mailto:hi@example.com", "/a"])
    expect(safeHref(` ${url} `)).toBe(url);
  for (const url of ["//evil.example", "javascript:alert(1)", "tokuly://x", "data:text/html,a", ""])
    expect(safeHref(url), url).toBeUndefined();
});

it("loads pictures from the web and this server alone", () => {
  expect(safeImageSrc("https://example.com/a.png")).toBe("https://example.com/a.png");
  expect(safeImageSrc("/media/a.png")).toBe("/media/a.png");
  for (const url of ["//evil.example/a.png", "data:image/png;base64,AAAA", "mailto:a@example.com"])
    expect(safeImageSrc(url), url).toBeUndefined();
});
