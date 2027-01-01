/** Full-width and half-width letters are one (NFKC), and so are capitals. */
const plain = (text: string) => text.normalize("NFKC").toLowerCase();

/**
 * What was typed into a search of people at hand, as a question to ask of each one's names and
 * handle. It reads as the server's searches do (`tokuly_core::names`): a Japanese keyboard's
 * `＠ｍｅｉ＿０１` is the handle `mei_01`, and nothing typed finds everybody.
 */
export function called(typed: string): (...names: string[]) => boolean {
  const asked = plain(typed).trim().replace(/^@+/, "").trim();
  return (...names) => names.some((name) => plain(name).includes(asked));
}
