/** Somewhere to go: a place, a point of the map, or what a plan calls where it is. */
export interface Destination {
  name?: string;
  address?: string;
  location?: { lat: number; lng: number };
}

/**
 * The way there in Google Maps, beside this page: to its point when it has one, else to what its
 * name and address say. The app's `openInMaps` opens the phone's own map app.
 */
export function openInMaps({ name, address, location }: Destination): void {
  const to = location
    ? `${location.lat},${location.lng}`
    : [name, address].filter(Boolean).join(" ");
  window.open(
    `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(to)}`,
    "_blank",
    "noopener,noreferrer",
  );
}
