import Bell from "lucide/dist/esm/icons/bell.mjs";
import Bluetooth from "lucide/dist/esm/icons/bluetooth.mjs";
import Camera from "lucide/dist/esm/icons/camera.mjs";
import Contact from "lucide/dist/esm/icons/contact.mjs";
import Download from "lucide/dist/esm/icons/download.mjs";
import Images from "lucide/dist/esm/icons/images.mjs";
import MapPin from "lucide/dist/esm/icons/map-pin.mjs";
import Mic from "lucide/dist/esm/icons/mic.mjs";
import Navigation from "lucide/dist/esm/icons/navigation.mjs";
import Smartphone from "lucide/dist/esm/icons/smartphone.mjs";
import type { IconShape } from "./index";

/** The icon of each thing a client asks leave for; the kinds of both clients, of which each has its own. */
export const PERMISSION_ICON_SHAPES = {
  location: MapPin,
  backgroundLocation: Navigation,
  camera: Camera,
  microphone: Mic,
  notifications: Bell,
  motion: Smartphone,
  photos: Images,
  savePhotos: Download,
  bluetooth: Bluetooth,
  contacts: Contact,
} satisfies Record<string, IconShape>;
