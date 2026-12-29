export interface DayQuestion {
  /** `YYYY-MM-DD`, as every day here. */
  day: string;
  earliest?: string;
  latest?: string;
  confirm: string;
  cancel: string;
  dark: boolean;
  /** `#rrggbb`, as every colour here. */
  surface: string;
  ink: string;
  brand: string;
}

export interface DayWheels {
  /** The day that was confirmed, or null when the dialog was put away. */
  ask(question: DayQuestion): Promise<string | null>;
  dismiss(): Promise<void>;
}

/** Android's wheels for a day, in the colours given. iOS's are its date picker's own (`components/picker-sheet.tsx`). */
export const dayWheels: DayWheels | null = null;
