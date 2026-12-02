import { Preset } from "@schnau/oxlint";
import { defineConfig } from "vite-plus";
import { defaultExclude } from "vite-plus/test/config";

// Each rule's fixture marks the lines it must report with `-- fixture:` directives.
const fixtures = "packages/oxlint/fixtures";

export default defineConfig({
  fmt: {
    ignorePatterns: [
      // Vendored as upstream wrote it, so the next update is a plain copy.
      "packages/oxlint/src/anti-slop/**",
    ],
    sortPackageJson: {},
  },
  test: {
    // The fixtures include test files that exist to fail the lint, not to run.
    exclude: [...defaultExclude, `${fixtures}/**`],
    // The fixtures test the lint rules through `vp check`, so `vp test` has nothing to run.
    passWithNoTests: true,
  },
  lint: {
    extends: [
      Preset.base({
        ownPackages: ["@schnau/"],
        // oxlint loads a plugin from its default export.
        defaultExports: ["packages/oxlint/src/plugin.ts"],
      }),
      Preset.effect(),
      Preset.react({ files: [`${fixtures}/react/**`] }),
      Preset.expo({ files: [`${fixtures}/expo/**`], routes: [`${fixtures}/expo/app/**`] }),
    ],
    ignorePatterns: [
      ...Preset.ignorePatterns,
      // Vendored as upstream wrote it; upstream lints and tests it.
      "packages/oxlint/src/anti-slop",
    ],
    overrides: [
      {
        // The preset says why it turns each rule off, as a repository's vite.config.ts does.
        files: ["packages/oxlint/src/Preset.ts", `${fixtures}/require-off-reason.ts`],
        rules: { "schnau/require-off-reason": "error" },
      },
    ],
  },
});
