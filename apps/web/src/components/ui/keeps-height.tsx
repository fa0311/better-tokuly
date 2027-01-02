import { type ReactNode, useLayoutEffect, useRef, useState } from "react";

/**
 * Around a part of the page that gets shorter when something in it is pressed: it keeps the height it had while it was
 * `tall`, until the page is left, so that neither the end of the page nor what stands under it moves up under the finger
 * (`docs/develop/ui.md`, "Nothing moves once it is shown"). The app's is `#/components/keeps-height`.
 */
export function KeepsHeight({
  tall,
  className,
  children,
}: {
  tall: boolean;
  className?: string;
  children: ReactNode;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useLayoutEffect(() => {
    const element = box.current;
    if (!tall || !element) return;
    // Followed while it is there: its lines break anew with the width, and with the typeface.
    const resized = new ResizeObserver(([entry]) =>
      setHeight(entry?.borderBoxSize[0]?.blockSize ?? element.offsetHeight),
    );
    resized.observe(element);
    return () => resized.disconnect();
  }, [tall]);
  return (
    <div ref={box} className={className} style={tall ? undefined : { minHeight: height }}>
      {children}
    </div>
  );
}
