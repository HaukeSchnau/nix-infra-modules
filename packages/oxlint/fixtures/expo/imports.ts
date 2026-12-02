// Metro resolves `sheet.web.tsx` on the web only from an extensionless import.
import { sheet } from "./sheet";
// oxlint-disable-next-line import/extensions -- fixture: an extension in Expo app code
import { chip } from "./chip.tsx";

export const parts = [sheet, chip];
