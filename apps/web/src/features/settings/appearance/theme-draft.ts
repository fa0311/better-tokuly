import type { ThemeColors } from "@tokuly/core/theme/account";
import { create } from "zustand";

/**
 * The colours the theme editor holds before the account has them: from a change until the server
 * took it, and on while the server refuses it. The editor and the look of the whole app
 * (`../background.tsx`) show these before the account's. None while the editor is closed.
 */
export const useThemeDraft = create<{ custom: ThemeColors | null }>(() => ({ custom: null }));
