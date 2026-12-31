# tokuly-keeps-foot

A local Expo module (autolinked from `apps/mobile/modules`, Android only) that keeps what stands at the foot of a
list there while the list gets shorter and longer: the keyboard under it comes and goes, a composer grows. The JS side
is `src/components/keeps-foot.android.tsx`, used by the kit's `KeyboardAvoidingView` (`keepsFootOf`).

The list is scrolled in the layout pass that changes its height, before anything of it is drawn. From JavaScript or a
worklet that moment cannot be met: React Native runs a frame's commands before it lays its views out, so a scroll
that is asked for as the keyboard moves comes before or after the new height, whichever thread was quicker. Too
early, the platform stops it at the end of a list that is still tall; a list that got taller at its end was moved by the
platform already, and is then moved again.

iOS has the way over the keyboard's own events (`src/components/keeps-foot.tsx`).
