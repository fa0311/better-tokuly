/** 128 random bits as text. `crypto.randomUUID` is not there on a server reached over plain http; this is. */
export const randomId = (): string =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
