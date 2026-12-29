/** The platform's own idea of the language it shows this app in (its dialogs, its settings). */
export interface AppLanguage {
  /** Whether the platform keeps the choice, and may have it changed in its own settings. */
  readonly remembered: boolean;
  /** The language chosen for the app where it is `remembered`; null when it follows the device's. */
  chosen(): string | null;
  choose(language: string | null): void;
  /** The device's own languages, the first one first, whatever is chosen for the app. */
  device(): string[];
  /** Tells when the app's or the device's language may have changed, until the function it returns is called. */
  watch(changed: () => void): () => void;
}

/** Android's (`app-language.android.ts`). On iOS the app keeps the choice to itself. */
export const appLanguage: AppLanguage | null = null;
