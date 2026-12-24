/**
 * The mark other products read on a page for adults only: the RTA label ("Restricted To Adults",
 * https://www.rtalabel.org) in the `rating` tag. Parental controls and search engines know it.
 * React puts the tag into the page's `<head>`, and takes it away with the component.
 */
export function AdultsRating({ on }: { on: boolean | undefined }) {
  return on ? <meta name="rating" content="RTA-5042-1996-1400-1577-RTA" /> : null;
}
