import { useState } from "react";
import { DEFAULT_CENTER, MapClick, MapFrame, Pin } from "#/features/map";

export interface LatLng {
  lat: number;
  lng: number;
}

/** The map of `PinField`: tap it or drag the pin. */
export default function PinMap({
  value,
  onChange,
  onDrawn,
}: {
  value: LatLng | undefined;
  onChange(value: LatLng | undefined): void;
  onDrawn(drawn: boolean): void;
}) {
  const [center] = useState<LatLng>(value ?? { lat: DEFAULT_CENTER[1], lng: DEFAULT_CENTER[0] });
  return (
    <MapFrame
      center={center}
      zoom={value ? 15 : 11}
      className="h-56 rounded-2xl border-2 border-line"
      onDrawn={onDrawn}
    >
      <MapClick onClick={onChange} />
      {value && (
        <Pin position={value} onDragEnd={onChange}>
          <span className="text-4xl drop-shadow" aria-hidden>
            📍
          </span>
        </Pin>
      )}
    </MapFrame>
  );
}
