# tokuly-drag-area

A local Expo module (autolinked from `apps/mobile/modules`, Android only) with a view on which a drag is never the
system's back gesture. The JS side is `src/components/drag-area.android.tsx`.

With gesture navigation Android takes a drag that begins at the left or right edge of the screen and moves inwards: the
view under the finger hears that its touch was cancelled, and the screen is left when the finger lifts. A view may ask
to keep such drags (`setSystemGestureExclusionRects`), which React Native has no prop for. Android grants 200 dp of
each edge at most, and what is asked for is a place where the person cannot go back: only a control that is itself
dragged stands in one, no larger than it is.

iOS needs none of it: its back gesture begins at the left edge, where the app has no control to drag.
