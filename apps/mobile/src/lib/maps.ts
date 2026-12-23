import { Linking, Platform } from "react-native";

/** Somewhere to go: a plan's place, an event's, a place of the directory. */
export interface Destination {
  name: string;
  address?: string;
  location?: { lat: number; lng: number };
}

/**
 * Where it is in the device's own map app, for the way there: its point when it has one, else what
 * its name and address say.
 */
export function mapsUrl({ name, address, location }: Destination): string {
  const query = encodeURIComponent([name, address].filter(Boolean).join(" "));
  const at = location && `${location.lat},${location.lng}`;
  if (Platform.OS === "ios") return at ? `maps:?ll=${at}&q=${query}` : `maps:?q=${query}`;
  return at ? `geo:${at}?q=${at}(${query})` : `geo:0,0?q=${query}`;
}

export function openInMaps(to: Destination): void {
  void Linking.openURL(mapsUrl(to));
}
