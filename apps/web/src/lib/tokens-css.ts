import { colors, overlay, palettes, popDepth, radius, WORD_COLORS } from "@tokuly/core/tokens";

/** `#rrggbb` and an opacity → `rgb(r g b / a)`. */
function see(hex: string, opacity: number): string {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(value >> 16) & 255} ${(value >> 8) & 255} ${value & 255} / ${opacity})`;
}

const rem = (pixels: number) => `${pixels / 16}rem`;

/**
 * `src/tokens.css`, from `@tokuly/core/tokens`: the colours of both themes
 * as variables on the root, and their Tailwind names (`bg-surface`,
 * `text-ink-soft`, `rounded-card`, `shadow-pop`). A colour's `text-` name
 * is its shade as a word; under `on-media`, over a picture or a dark
 * stage, it is the colour itself. `pnpm --filter @tokuly/web
 * tokens` writes it; a test fails while it is out of date.
 */
export function tokensCss(): string {
  const names = Object.keys(colors.light) as (keyof typeof colors.light)[];
  const all = Object.keys(palettes.light) as (keyof typeof palettes.light)[];
  const changedInDark = all.filter((name) => palettes.dark[name] !== palettes.light[name]);
  const lines = [
    "/* Generated from @tokuly/core/tokens by `pnpm --filter @tokuly/web tokens`: do not edit. */",
    "",
    ":root {",
    ...all.map((name) => `  --${name}: ${palettes.light[name]};`),
    `  --overlay: ${see(overlay.light.color, overlay.light.opacity)};`,
    "}",
    "",
    ':root[data-theme="dark"] {',
    ...changedInDark.map((name) => `  --${name}: ${palettes.dark[name]};`),
    `  --overlay: ${see(overlay.dark.color, overlay.dark.opacity)};`,
    "}",
    "",
    "@theme inline {",
    // The shadow colour is used through `shadow-pop` only.
    ...[...names.filter((name) => name !== "shadow"), "overlay"].map(
      (name) => `  --color-${name}: var(--${name});`,
    ),
    ...WORD_COLORS.map((name) => `  --text-color-${name}: var(--word-${name});`),
    "",
    ...Object.entries(radius).map(([name, pixels]) => `  --radius-${name}: ${rem(pixels)};`),
    "",
    ...Object.entries(popDepth).map(
      ([size, pixels]) =>
        `  --shadow-pop${size === "md" ? "" : `-${size}`}: 0 ${pixels}px 0 0 var(--shadow);`,
    ),
    "}",
    "",
    "@utility on-media {",
    ...WORD_COLORS.map((name) => `  --word-${name}: var(--${name});`),
    "}",
    "",
  ];
  return lines.join("\n");
}
