import { admin } from "@tokuly/api";
import type { TFunction } from "i18next";

type Words = TFunction<"admin">;

/** What the settings page and its dialogs share. */
export const settingsKey = ["admin", "server-settings"];

/** The name of where a value comes from, as the page shows it. */
export function sourceLabel(source: admin.ServerSettingSource, t: Words): string {
  switch (source) {
    case admin.ServerSettingSource.CONSOLE:
      return t("settings.sources.console");
    case admin.ServerSettingSource.FILE:
      return t("settings.sources.file");
    case admin.ServerSettingSource.ENVIRONMENT:
      return t("settings.sources.environment");
    case admin.ServerSettingSource.COMMAND_LINE:
      return t("settings.sources.commandLine");
    default:
      return t("settings.sources.default");
  }
}

export function processNames(setting: admin.ServerSetting): string {
  const names: Record<admin.ServerProcess, string> = {
    [admin.ServerProcess.UNSPECIFIED]: "",
    [admin.ServerProcess.API]: "api",
    [admin.ServerProcess.REALTIME]: "realtime",
    [admin.ServerProcess.WORKER]: "worker",
    [admin.ServerProcess.MEDIA]: "media",
    [admin.ServerProcess.MODELS]: "models",
  };
  return setting.processes.map((process) => names[process]).join(" / ");
}

/** A value as text: on/off for switches, a placeholder for empty or unset values. */
export function valueText(
  setting: admin.ServerSetting,
  value: string | undefined,
  t: Words,
): string {
  if (value === undefined) return t("settings.unset");
  if (setting.kind === admin.ServerSettingKind.BOOL)
    return t(value === "true" ? "settings.on" : "settings.off");
  return value === "" ? t("settings.emptyText") : value;
}

export function secretText(setting: admin.ServerSetting, t: Words): string {
  if (!setting.secretSet) return t("settings.secretUnset");
  return setting.secretLast4
    ? t("settings.secretSetLast4", { last4: setting.secretLast4 })
    : t("settings.secretSet");
}
