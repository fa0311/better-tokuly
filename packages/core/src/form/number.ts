/**
 * A number held within bounds while somebody types it. What is typed stands as typed until the field is
 * left: "12" where the least is 2 begins with a 1. Its value is within the bounds at every moment, so a
 * form sent from inside the field sends what the field shows once it is left.
 */
export interface TypedNumber {
  text: string;
  /** What it was as they came: an emptied field that is left has it again. */
  before: number;
}

/** What `text`, typed into the field of `value`, stands as and is; `typed` is what stood there. */
export function typeNumber(
  text: string,
  { typed, value, min, max }: { typed?: TypedNumber; value: number; min: number; max: number },
): { typed: TypedNumber; value: number } {
  const before = typed ? typed.before : value;
  const number = text.trim() === "" ? Number.NaN : Math.round(Number(text));
  return {
    typed: { text, before },
    value: Number.isNaN(number) ? before : Math.min(max, Math.max(min, number)),
  };
}
