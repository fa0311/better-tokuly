import { pressedPoint } from "@tokuly/core/map";
import type { MapMouseEvent } from "maplibre-gl";
import { useEffect } from "react";
import { useMap } from "./map-view";
import { useMapUi } from "./ui-store";

/** A finger that rests this long is a press, not a tap. */
const PRESS_MS = 500;
/** And has not moved further than this. */
const STILL_PX = 10;

/**
 * Pressing a point of the map (a long press, or the other button of a mouse) opens its sheet. The
 * map stays where it is: what was pressed is under the finger.
 */
export function PressedPoint() {
  const map = useMap();
  useEffect(() => {
    const canvas = map.getCanvasContainer();
    const open = (x: number, y: number) => {
      const { lng, lat } = map.unproject([x, y]);
      useMapUi.getState().open({ kind: "point", point: pressedPoint(lng, lat) });
    };

    // A finger is timed here: not every browser says a long press, and those that do say it as a
    // click of the other button, which must not count twice.
    let press: { timer: ReturnType<typeof setTimeout>; x: number; y: number } | undefined;
    let touching = false;
    let pressed = false;
    const cancel = () => {
      clearTimeout(press?.timer);
      press = undefined;
    };
    const start = (event: TouchEvent) => {
      cancel();
      touching = true;
      pressed = false;
      const [finger] = event.touches;
      // On the map itself, not on a pin or a bubble of it, and with one finger.
      if (!finger || event.touches.length > 1 || event.target !== map.getCanvas()) return;
      const box = canvas.getBoundingClientRect();
      const [x, y] = [finger.clientX, finger.clientY];
      press = {
        x,
        y,
        timer: setTimeout(() => {
          press = undefined;
          pressed = true;
          open(x - box.left, y - box.top);
        }, PRESS_MS),
      };
    };
    const move = (event: TouchEvent) => {
      const [finger] = event.touches;
      if (
        press &&
        finger &&
        Math.hypot(finger.clientX - press.x, finger.clientY - press.y) > STILL_PX
      )
        cancel();
    };
    const end = (event: TouchEvent) => {
      cancel();
      touching = event.touches.length > 0;
      // The finger that opened the sheet does not also tap the map, which would close it.
      if (pressed && event.cancelable) event.preventDefault();
    };
    const other = (event: MapMouseEvent) => {
      event.preventDefault();
      if (!touching && !pressed && event.originalEvent.target === map.getCanvas())
        open(event.point.x, event.point.y);
    };
    const mouse = () => {
      pressed = false;
    };

    canvas.addEventListener("touchstart", start, { passive: true });
    canvas.addEventListener("touchmove", move, { passive: true });
    canvas.addEventListener("touchend", end);
    canvas.addEventListener("touchcancel", end);
    canvas.addEventListener("mousedown", mouse);
    map.on("contextmenu", other);
    return () => {
      cancel();
      canvas.removeEventListener("touchstart", start);
      canvas.removeEventListener("touchmove", move);
      canvas.removeEventListener("touchend", end);
      canvas.removeEventListener("touchcancel", end);
      canvas.removeEventListener("mousedown", mouse);
      map.off("contextmenu", other);
    };
  }, [map]);
  return null;
}
