/** The way to a point in Google Maps, beside this page; the app's `openInMaps` opens the phone's own map app. */
export function openInMaps({ lat, lng }: { lat: number; lng: number }): void {
  window.open(
    `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
    "_blank",
    "noopener,noreferrer",
  );
}
