import { useQuery } from "@tanstack/react-query";
import type { shorts } from "@tokuly/api";
import { type SoundChoice, soundTitle } from "@tokuly/core/shorts";
import { Music2, X } from "lucide-react";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { TextField } from "#/components/ui/field";
import { IconTile } from "#/components/ui/icon-tile";
import { NotRead } from "#/components/ui/not-read";
import { Row } from "#/components/ui/row";
import { SearchField } from "#/components/ui/search-field";
import { EmojiText } from "#/features/emoji";
import { compactCount } from "#/features/engagement";
import { useTranslation } from "#/lib/use-translation";
import { discoveryClient, shortKeys } from "../api";

/** Sound attribution of a new short: its own audio, a sound picked from the ones in use, or a track by name. */
export function SoundField({
  value,
  onChange,
}: {
  value: SoundChoice;
  onChange(value: SoundChoice): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("shorts");
  const [query, setQuery] = useState("");
  const search = query.trim();
  const suggestions = useQuery({
    queryKey: shortKeys.soundSuggestions(search),
    queryFn: async () =>
      (await discoveryClient().suggestSounds({ query: search, limit: 8 })).sounds,
    enabled: value.kind === "existing",
    staleTime: 60_000,
  });
  const original = (name: string) => t("sound.original", { name });
  const picked = value.kind === "existing" && value.sound.id ? value.sound : undefined;

  return (
    <div className="flex flex-col gap-3">
      <ChoiceChips
        wrap
        label={t("form.sound.label")}
        value={value.kind}
        onChange={(kind) =>
          onChange(
            kind === "own"
              ? { kind, title: "" }
              : kind === "external"
                ? { kind, title: "", artist: "" }
                : { kind: "existing", sound: { id: "" } as shorts.Sound },
          )
        }
        options={[
          { value: "own", label: t("form.sound.own") },
          { value: "existing", label: t("form.sound.existing") },
          { value: "external", label: t("form.sound.external") },
        ]}
      />
      {value.kind === "own" && (
        <TextField
          label={t("form.sound.ownTitle")}
          hint={t("form.sound.ownHint")}
          value={value.title}
          maxLength={100}
          onChange={(event) => onChange({ kind: "own", title: event.target.value })}
        />
      )}
      {value.kind === "external" && (
        <>
          <TextField
            label={t("form.sound.trackTitle")}
            value={value.title}
            maxLength={100}
            onChange={(event) => onChange({ ...value, title: event.target.value })}
          />
          <TextField
            label={t("form.sound.trackArtist")}
            value={value.artist}
            maxLength={100}
            onChange={(event) => onChange({ ...value, artist: event.target.value })}
          />
        </>
      )}
      {value.kind === "existing" &&
        (picked ? (
          <Row
            selected
            data-testid="picked-sound"
            leading={<Music2 className="size-5 shrink-0" aria-hidden />}
            title={<EmojiText text={soundTitle(picked, original, nameOf)} />}
          >
            <button
              type="button"
              aria-label={t("form.sound.change")}
              className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-surface-2"
              onClick={() => onChange({ kind: "existing", sound: { id: "" } as shorts.Sound })}
            >
              <X className="size-5" />
            </button>
          </Row>
        ) : (
          <>
            <SearchField
              label={t("form.sound.search")}
              value={query}
              placeholder={t("form.sound.searchPlaceholder")}
              onChange={setQuery}
            />
            <ul className="flex flex-col">
              {(suggestions.data ?? [])
                .filter((sound) => sound.reusable)
                .map((sound) => (
                  <li key={sound.id}>
                    <Row
                      onClick={() => onChange({ kind: "existing", sound })}
                      leading={
                        <IconTile look="plain" tint="bg-pink text-white" size="md">
                          <Music2 />
                        </IconTile>
                      }
                      title={<EmojiText text={soundTitle(sound, original, nameOf)} />}
                      note={t("sound.uses", {
                        count: Number(sound.useCount),
                        formatted: compactCount(Number(sound.useCount), i18n.language),
                      })}
                    />
                  </li>
                ))}
              {suggestions.isLoadingError && (
                <NotRead compact query={suggestions} namespace="shorts" />
              )}
              {suggestions.data?.length === 0 && (
                <li className="px-3 py-2 text-sm text-ink-soft">{t("form.sound.none")}</li>
              )}
            </ul>
          </>
        ))}
    </div>
  );
}
