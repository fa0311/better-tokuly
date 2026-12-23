import { Button } from "#/components/ui/button";

/**
 * The end of a tool: leave it, or apply it. Where leaving uses the file as it is (`cancelKeeps`),
 * applying waits for a change: before one, the two would do the same. Both keep their place.
 */
export function ToolButtons({
  changed,
  cancelKeeps,
  cancelLabel,
  onCancel,
  applyLabel,
  onApply,
  ready,
  busy,
}: {
  changed: boolean;
  cancelKeeps: boolean;
  cancelLabel: string;
  onCancel(): void;
  applyLabel: string;
  onApply(): void;
  /** The tool can be applied as it stands. */
  ready: boolean;
  busy: boolean;
}) {
  return (
    <div className="flex justify-end gap-2">
      <Button variant={cancelKeeps ? "secondary" : "ghost"} onClick={onCancel} disabled={busy}>
        {cancelLabel}
      </Button>
      <Button onClick={onApply} loading={busy} disabled={!ready || (cancelKeeps && !changed)}>
        {applyLabel}
      </Button>
    </div>
  );
}
