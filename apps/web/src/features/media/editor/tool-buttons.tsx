import { Button } from "#/components/ui/button";

/**
 * The end of a tool: apply it, or leave it. Where leaving uses the file as it is (`cancelKeeps`),
 * the two would do the same as long as nothing was changed: until then there is one button.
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
  const only = cancelKeeps && !changed;
  return (
    <div className="flex justify-end gap-2">
      {!only && (
        <Button variant="ghost" onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </Button>
      )}
      {only ? (
        <Button onClick={onCancel}>{cancelLabel}</Button>
      ) : (
        <Button onClick={onApply} loading={busy} disabled={!ready}>
          {applyLabel}
        </Button>
      )}
    </div>
  );
}
