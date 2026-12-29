import { AUDIENCE_ICON_SHAPES } from "@tokuly/core/audience/icons";
import { drawn } from "@tokuly/core/icons";
import { createLucideIcon } from "lucide-react";

/** Apart from the field, which a card that says who a thing is for does not load. */
export const AUDIENCE_ICONS = drawn(createLucideIcon, AUDIENCE_ICON_SHAPES);
