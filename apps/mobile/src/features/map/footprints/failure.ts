import { type LayerFailure, layerFailure, NO_FAILURE } from "@tokuly/core/footprints";
import { useState } from "react";

/** What the layer could not read, of the part of the map on screen (`layerFailure`). */
export function useLayerFailure(read: Parameters<typeof layerFailure>[1], of: string): unknown {
  const [before, setBefore] = useState<LayerFailure>(NO_FAILURE);
  const now = layerFailure(before, read, of);
  if (now !== before) setBefore(now);
  return now.error;
}
