import { type ReactNode, useRef } from "react";

/**
 * The browser's file chooser, for what is not added through `useAddMedia`: the fallbacks of the
 * capture screens of their own (いまの瞬間, the POV camera) and files that are not media (a
 * subtitle, a theme, a location history). The one place a file input is written
 * (`lint/no-file-input.grit`).
 */
export function useFilePicker({
  accept,
  capture,
  multiple = false,
  onPick,
  testId,
  label,
}: {
  accept?: string;
  /** Opens the device's camera instead of the chooser, where the device has one. */
  capture?: "user" | "environment";
  multiple?: boolean;
  onPick(files: File[]): void;
  testId?: string;
  /** The input's accessible name (for tests that find it by label). */
  label?: string;
}): { open(): void; node: ReactNode } {
  const input = useRef<HTMLInputElement>(null);
  return {
    open: () => input.current?.click(),
    node: (
      <input
        ref={input}
        type="file"
        accept={accept}
        capture={capture}
        multiple={multiple}
        hidden
        aria-label={label}
        data-testid={testId}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          // Reset so choosing the same file again still fires a change.
          event.target.value = "";
          if (files.length > 0) onPick(files);
        }}
      />
    ),
  };
}
