import { NativeModule, requireOptionalNativeModule } from "expo";
import type { AppLanguage } from "./app-language";

declare class AppLanguageModule extends NativeModule<{ onChange(): void }> {
  readonly remembered: boolean;
  chosen(): string | null;
  choose(language: string | null): void;
  device(): string[];
}

/** `modules/tokuly-app-language`; a build from before it has none. */
const native = requireOptionalNativeModule<AppLanguageModule>("TokulyAppLanguage");

export const appLanguage: AppLanguage | null = native && {
  remembered: native.remembered,
  chosen: () => native.chosen(),
  choose: (language) => native.choose(language),
  device: () => native.device(),
  watch(changed) {
    const subscription = native.addListener("onChange", changed);
    return () => subscription.remove();
  },
};
