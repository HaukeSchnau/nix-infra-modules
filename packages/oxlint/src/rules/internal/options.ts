import type { Context } from "@oxlint/plugins";

/**
 * The strings under `key` in a rule's options, as in `["error", { ownPackages: ["@stu/"] }]`. oxlint
 * has checked the options against the rule's `schema`, so each entry is a string.
 */
export function stringsOption(context: Context, key: string): ReadonlyArray<string> {
  const [option] = context.options;

  const value =
    // oxlint-disable-next-line anti-slop/no-runtime-typeof -- rule options arrive as JSON from the lint config, and this is where they are decoded.
    option !== null && option !== undefined && !Array.isArray(option) && typeof option === "object"
      ? option[key]
      : undefined;

  return Array.isArray(value) ? value.map(String) : [];
}
