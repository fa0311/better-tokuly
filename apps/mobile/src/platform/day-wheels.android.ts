import { requireOptionalNativeModule } from "expo";
import type { DayWheels } from "./day-wheels";

/** `modules/tokuly-day-wheels`; a build from before it has none. */
export const dayWheels = requireOptionalNativeModule<DayWheels>("TokulyDayWheels");
