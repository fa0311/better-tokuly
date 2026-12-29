/** What somebody wrote, quoted: 「放課後ひま！」; other languages write “Free after school!”. */
export const quoted = (language: string, words: string): string =>
  language.startsWith("ja") ? `「${words}」` : `“${words}”`;

/** Names one after the other: "あおい、れん"; other languages write "Aoi, Ren". */
export const listed = (language: string, names: readonly string[]): string =>
  names.join(language.startsWith("ja") ? "、" : ", ");
