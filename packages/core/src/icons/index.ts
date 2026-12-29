/// <reference path="./lucide.d.ts" />

/**
 * Icons as data. A table that names a picture for each of its entries holds the picture's shape, and
 * each app draws the shapes with its own Lucide library (`lucide-react`, `lucide-react-native`).
 */

/** The SVG elements of an icon on a 24 by 24 field: the tag and its attributes. */
export type IconShape = [tag: string, attributes: Record<string, string>][];

interface IconData {
  size: number;
  node: IconShape;
}

/**
 * The icons of a table as components, drawn by the app's `createLucideIcon`.
 * @__NO_SIDE_EFFECTS__
 */
export function drawn<Name extends string, Icon>(
  createIcon: (icon: IconData) => Icon,
  shapes: Record<Name, IconShape>,
): Record<Name, Icon> {
  const icons = Object.entries<IconShape>(shapes).map(([name, shape]) => [
    name,
    // Lucide hands the elements to React as a list, which asks each for a key.
    createIcon({
      size: 24,
      node: shape.map(([tag, attributes], index) => [tag, { ...attributes, key: `${index}` }]),
    }),
  ]);
  return Object.fromEntries(icons);
}
