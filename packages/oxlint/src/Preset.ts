import { createRequire } from "node:module";
import * as NodePath from "node:path";
import * as NodeUrl from "node:url";

import type * as EffectPresets from "@effect/tsgo/oxlint-presets";
import type { OxlintConfig } from "vite-plus/lint";

// A checkout runs this file as TypeScript from src/, an install from npm runs the JavaScript built
// into dist/, where Node refuses to strip types. The plugins next to it share its extension.
const extension = NodePath.extname(NodeUrl.fileURLToPath(import.meta.url));

/** A plugin by its absolute path: oxlint rejects a relative plugin path in an extended config. */
const plugin = (name: string, path: string) => ({
  name,
  specifier: NodeUrl.fileURLToPath(new URL(`${path}${extension}`, import.meta.url)),
});

const antiSlop = plugin("anti-slop", "./anti-slop/index");
const antiSlopEffect = plugin("anti-slop-effect", "./anti-slop/effect/index");
const schnau = plugin("schnau", "./plugin");

const errors = (rules: ReadonlyArray<string>) =>
  Object.fromEntries(rules.map((rule) => [rule, "error"] as const));

/** Test files, unless a part's `tests` option names others. */
export const tests: ReadonlyArray<string> = ["**/*.{test,spec}.{ts,tsx,mts}"];

/**
 * `ignorePatterns` don't carry through `extends`, so a repository spreads these into its own:
 * Calder's TypeScript project, whose tsconfig package the workspace doesn't install.
 */
export const ignorePatterns: ReadonlyArray<string> = [".calder"];

// Framework-owned names keep the framework's spelling: expo-router's `[id].tsx` and `+html.tsx`,
// TanStack Router's `$postId.tsx`, and route groups such as `(tabs)`.
const fileNameExceptions = ["^use[A-Z]", "^[\\[+$(]"];

/**
 * The libraries our stack replaces, each with its replacement. A repository that restricts more
 * imports sets `eslint/no-restricted-imports` itself and spreads these into it.
 */
export const restrictedImports = {
  paths: [
    {
      name: "vitest",
      message: "Import from `vite-plus/test`, or from `@effect/vitest` for `it.effect`.",
    },
    ...["zod", "yup", "io-ts"].map((name) => ({
      name,
      message: "Validate with Effect Schema.",
    })),
    {
      name: "axios",
      message: "Use `HttpClient` from Effect, or `fetch` outside Effect.",
    },
    ...["jest", "@jest/globals"].map((name) => ({
      name,
      message: "Tests run on Vitest: import from `vite-plus/test`.",
    })),
    ...["ts-node", "tsx"].map((name) => ({
      name,
      message: "Node runs `.ts` files directly.",
    })),
    ...["prisma", "@prisma/client"].map((name) => ({
      name,
      message: "Use Drizzle on Effect SQL.",
    })),
  ],
  patterns: [
    { group: ["vitest/*"], message: "Import from the same path under `vite-plus/test`." },
    { group: ["zod/*", "yup/*", "io-ts/*"], message: "Validate with Effect Schema." },
    { group: ["@prisma/*"], message: "Use Drizzle on Effect SQL." },
  ],
};

export interface BaseOptions {
  /**
   * Prefixes of the workspace's own packages, such as `"@stu/"`. `schnau/module-shape` checks imports
   * of them like relative imports.
   */
  readonly ownPackages?: ReadonlyArray<string>;
  readonly tests?: ReadonlyArray<string>;
  /** Files a framework reads a default export from, beyond configs, Alchemy stacks and Astro pages. */
  readonly defaultExports?: ReadonlyArray<string>;
  /** Files that may read `process.env`, beyond configs and config modules. */
  readonly configModules?: ReadonlyArray<string>;
}

/** Every repository's part: the baseline, anti-slop, and the conventions that hold in any code. */
export const base = (options: BaseOptions = {}): OxlintConfig => {
  const testFiles = [...(options.tests ?? tests)];

  return {
    plugins: ["eslint", "import", "node", "oxc", "typescript", "unicorn"],
    jsPlugins: [antiSlop, schnau],
    categories: {
      correctness: "error",
      perf: "error",
      suspicious: "error",
    },
    options: {
      typeAware: true,
      typeCheck: true,
      denyWarnings: true,
      // Also makes every `-- fixture:` directive in a rule's fixture a check: a rule that stops
      // reporting the line below the directive leaves it unused.
      reportUnusedDisableDirectives: "error",
    },
    rules: {
      "eslint/eqeqeq": "error",
      "typescript/consistent-type-imports": "error",
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "error",
      "unicorn/prefer-node-protocol": "error",

      "typescript/consistent-type-definitions": ["error", "interface"],
      "typescript/no-unsafe-type-assertion": "error",
      "typescript/switch-exhaustiveness-check": "error",
      "import/no-default-export": "error",
      // Cross-folder imports use subpath imports: `#/ui/Button.tsx`.
      "import/no-relative-parent-imports": "error",
      "import/extensions": ["error", "always", { ignorePackages: true, checkTypeImports: true }],
      // PascalCase modules and components, kebab-case scripts and entry points, `use…` hooks.
      "unicorn/filename-case": [
        "error",
        { cases: { kebabCase: true, pascalCase: true }, ignore: fileNameExceptions },
      ],
      "node/no-process-env": "error",
      "eslint/no-restricted-imports": ["error", restrictedImports],

      "anti-slop/no-array-filter-map": "error",
      "anti-slop/no-chained-type-assertions": "error",
      "anti-slop/no-conditional-empty-object-spread": "error",
      "anti-slop/no-known-value-widening": "error",
      "anti-slop/no-module-mocking": "error",
      "anti-slop/no-object-parameters": "error",
      "anti-slop/no-reduce-accumulator-copy": "error",
      "anti-slop/no-reflect-apply": "error",
      "anti-slop/no-reflect-get": "error",
      "anti-slop/no-runtime-typeof": "error",
      "anti-slop/no-shape-in-symbol-names": "error",
      "anti-slop/no-unknown-parameters": "error",
      "anti-slop/no-unknown-returns": "error",
      "anti-slop/no-unknown-type-aliases": "error",
      "anti-slop/no-unsafe-dictionary-type": "error",
      "anti-slop/no-widen-then-assert": "error",
      "anti-slop/require-readable-spacing": "error",

      "schnau/module-shape": ["error", { ownPackages: [...(options.ownPackages ?? [])] }],
      "schnau/no-cast-wrapper": "error",
      "schnau/no-em-dash-copy": "error",
      "schnau/no-file-kind-directories": "error",
      "schnau/no-json-stringify-equality": "error",
      "schnau/no-low-value-comments": "error",
      "schnau/no-throwing-errors": "error",
      "schnau/require-suppression-reason": "error",

      // `typescript/no-unsafe-type-assertion` already rejects narrowing casts, so a comment on a
      // safe upcast adds friction without safety.
      // https://github.com/dmmulroy/anti-slop/blob/13909c9/src/rules/require-safety-comment-for-type-assertion.ts
      "anti-slop/require-safety-comment-for-type-assertion": "off",

      // A module exports itself as a namespace (`export * as X from "./X.ts"` inside `X.ts`).
      // https://oxc.rs/docs/guide/usage/linter/rules/import/no-self-import.html
      "import/no-self-import": "off",

      // Reusing a precise name in a nested callback reads better, and TypeScript resolves the scopes.
      // https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-shadow.html
      "eslint/no-shadow": "off",

      // Sequential awaits are rare and deliberate: ordering or backpressure.
      // https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-await-in-loop.html
      "eslint/no-await-in-loop": "off",

      // It misreads Effect generators whose terminal branches yield errors; `noImplicitReturns` in
      // @schnau/tsconfig covers missing returns.
      // https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-return.html
      "typescript/consistent-return": "off",

      // Small immutable updates read better as spreads than as mutation.
      // https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-map-spread.html
      "oxc/no-map-spread": "off",

      // A small helper beside its only caller reads better than one hoisted for a tiny allocation.
      // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-function-scoping.html
      "unicorn/consistent-function-scoping": "off",
    },
    overrides: [
      {
        // A test's strings are inputs, not copy that people or agents read.
        files: testFiles,
        rules: { "schnau/no-em-dash-copy": "off" },
      },
      {
        files: testFiles,
        rules: {
          "schnau/no-polling-loop-in-tests": "error",
          "schnau/no-real-time-wait-in-tests": "error",
          "schnau/no-test-in-loop": "error",
          "schnau/no-test-timeout-or-unreasoned-skip": "error",
          "schnau/no-wall-clock-in-tests": "error",
        },
      },
      {
        files: [...testFiles, "**/*.setup.{ts,tsx,mts}"],
        rules: { "schnau/no-dom-test-environment": "error" },
      },
      {
        // The framework reads these files' default export: configs, Alchemy stacks, Astro pages.
        files: [
          "**/*.config.{ts,mts,cts,js,mjs,cjs}",
          "**/alchemy.run.ts",
          "**/src/pages/**",
          ...(options.defaultExports ?? []),
        ],
        rules: { "import/no-default-export": "off" },
      },
      {
        // Implementation details are camelCase files.
        files: ["**/internal/**"],
        rules: {
          "unicorn/filename-case": ["error", { case: "camelCase", ignore: fileNameExceptions }],
        },
      },
      {
        // The one place a repository reads its environment. Effect code reads it through `Config`.
        files: [
          "**/*.config.{ts,mts,cts,js,mjs,cjs}",
          "**/alchemy.run.ts",
          "**/{config,Config,env,Env}.{ts,tsx}",
          ...(options.configModules ?? []),
        ],
        rules: { "node/no-process-env": "off" },
      },
      {
        files: ["**/vite.config.{ts,mts,js,mjs}"],
        rules: { "schnau/require-off-reason": "error" },
      },
    ],
  };
};

/**
 * The rules of @effect/tsgo's correctness, antipattern and style presets, read from the repository's
 * own install because the names must match the oxlint its @effect/tsgo patched. A repository without
 * Effect has no @effect/tsgo, so this runs only when a config asks for the Effect part.
 */
const effectPresetRules = (): ReadonlyArray<string> => {
  const presets: typeof EffectPresets = createRequire(import.meta.url)(
    "@effect/tsgo/oxlint-presets",
  );

  return [presets.correctness, presets.antipattern, presets.style].flatMap((preset) =>
    Object.keys(preset.rules ?? {}),
  );
};

export interface EffectOptions {
  readonly tests?: ReadonlyArray<string>;
}

/**
 * The part for Effect code: every rule of @effect/tsgo's correctness, antipattern and style presets,
 * anti-slop's Effect rules, and ours. Needs `effect-tsgo patch --oxlint` in `prepare`.
 */
export const effect = (options: EffectOptions = {}): OxlintConfig => {
  const testFiles = [...(options.tests ?? tests)];

  return {
    plugins: ["effecttsgo"],
    jsPlugins: [antiSlopEffect, schnau],
    rules: {
      // `effecttsgo/prefer-namespace-import` reads `namespaceImportPackages` from the Effect plugin
      // in @schnau/tsconfig/effect.
      ...errors(effectPresetRules()),

      "anti-slop-effect/no-manual-effect-error-tag": "error",
      "anti-slop-effect/no-manual-tagged-construction": "error",
      "anti-slop-effect/no-service-constructor-imports": "error",

      "schnau/constant-log-message": "error",
      "schnau/effect-fn-name": "error",
      "schnau/no-inline-schema-compile": "error",
      "schnau/prefer-catch-tags": "error",
      "schnau/prefer-effect-fn": "error",
      "schnau/tagged-error-name": "error",

      // Every Effect 4 module we build on (rpc, http, sql, cli) is marked unstable.
      // https://github.com/Effect-TS/tsgo/blob/main/docs/rules/unstable-api-usage.md
      "effecttsgo/unstable-api-usage": "off",

      // It can't tell an entry point or a test from library code.
      // https://github.com/Effect-TS/tsgo/blob/main/docs/rules/strict-effect-provide.md
      "effecttsgo/strict-effect-provide": "off",

      // Half the calls without `catch` drop the failure at once (`Effect.option`, `orElseSucceed`),
      // where a typed error would go unread.
      // https://github.com/Effect-TS/tsgo/blob/main/docs/rules/effect-try-without-catch.md
      "effecttsgo/effect-try-without-catch": "off",

      // It treats every exported fixed-arity function as an Effect-style `self` API and asks for
      // dual overloads.
      // https://github.com/Effect-TS/tsgo/blob/main/docs/rules/missing-pipeable-signature.md
      "effecttsgo/missing-pipeable-signature": "off",

      // A `switch` on `_tag` with `typescript/switch-exhaustiveness-check` is exhaustive without a
      // runtime `Match` call.
      // https://github.com/dmmulroy/anti-slop/blob/13909c9/src/effect/rules/no-manual-tag-comparison.ts
      "anti-slop-effect/no-manual-tag-comparison": "off",
      // https://github.com/dmmulroy/anti-slop/blob/13909c9/src/effect/rules/prefer-effect-match.ts
      "anti-slop-effect/prefer-effect-match": "off",

      // Effect's tagged unions expose `_tag`.
      // https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-underscore-dangle.html
      "eslint/no-underscore-dangle": "off",
    },
    overrides: [
      {
        // Test helpers build inline programs, not reusable services, and test logs reach no one.
        files: testFiles,
        rules: {
          "schnau/constant-log-message": "off",
          "schnau/prefer-effect-fn": "off",
        },
      },
      {
        files: testFiles,
        rules: { "schnau/no-manual-effect-runtime-in-tests": "error" },
      },
    ],
  };
};

export interface ReactOptions {
  /** Where React code lives, such as `["apps/web/**", "packages/ui/**"]`. */
  readonly files: ReadonlyArray<string>;
  readonly tests?: ReadonlyArray<string>;
}

/** The part for React code. Elsewhere a function named `use`, such as `HttpRouter.use`, is no hook. */
export const react = (options: ReactOptions): OxlintConfig => ({
  plugins: ["jsx-a11y", "react"],
  jsPlugins: [schnau],
  rules: {
    // `react/exhaustive-effect-dependencies` reports the same missing dependencies.
    // https://oxc.rs/docs/guide/usage/linter/rules/react/exhaustive-deps.html
    "react/exhaustive-deps": "off",

    // `react/static-components` covers it without false positives on navigation header callbacks.
    // https://oxc.rs/docs/guide/usage/linter/rules/react/no-unstable-nested-components.html
    "react/no-unstable-nested-components": "off",

    // React Compiler memoizes these values.
    // https://oxc.rs/docs/guide/usage/linter/rules/react/jsx-no-constructed-context-values.html
    "react/jsx-no-constructed-context-values": "off",
    // https://oxc.rs/docs/guide/usage/linter/rules/react/no-object-type-as-default-prop.html
    "react/no-object-type-as-default-prop": "off",

    // The automatic JSX runtime needs no React import.
    // https://oxc.rs/docs/guide/usage/linter/rules/react/react-in-jsx-scope.html
    "react/react-in-jsx-scope": "off",

    // Forms focus their first field on purpose.
    // https://oxc.rs/docs/guide/usage/linter/rules/jsx_a11y/no-autofocus.html
    "jsx-a11y/no-autofocus": "off",
  },
  overrides: [
    {
      files: [...options.files],
      rules: {
        "react/rules-of-hooks": "error",
        "schnau/no-ad-hoc-state-or-effects": "error",
        "schnau/no-hookless-use-function": "error",
      },
    },
    {
      files: [...(options.tests ?? tests)],
      rules: { "schnau/require-disposable-render": "error" },
    },
  ],
});

export interface ExpoOptions {
  /** The code that runs on devices, such as `["apps/app/**", "packages/ui/**"]`. */
  readonly files: ReadonlyArray<string>;
  /** expo-router's route files, which export their screen as default. */
  readonly routes?: ReadonlyArray<string>;
}

/** The part for an Expo app: Hermes, Metro and React Native. Use it with the React part. */
export const expo = (options: ExpoOptions): OxlintConfig => ({
  jsPlugins: [schnau],
  overrides: [
    {
      files: [...options.files],
      rules: {
        "schnau/no-hermes-unsupported-apis": "error",
        "schnau/platform-twin-extension": "error",
        // Metro resolves `.ios`, `.android` and `.web` variants only from extensionless imports.
        "import/extensions": [
          "error",
          {
            ignorePackages: true,
            checkTypeImports: true,
            js: "never",
            jsx: "never",
            ts: "never",
            tsx: "never",
          },
        ],

        // Both push toward `toSorted` and `toReversed`, which Hermes lacks.
        // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-sort.html
        "unicorn/no-array-sort": "off",
        // https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-reverse.html
        "unicorn/no-array-reverse": "off",

        // React Native styles are objects or arrays of them.
        // https://oxc.rs/docs/guide/usage/linter/rules/react/style-prop-object.html
        "react/style-prop-object": "off",
      },
    },
    {
      // expo-router reads each route's screen from its default export.
      files: [...(options.routes ?? ["**/src/app/**", "app/**"])],
      rules: { "import/no-default-export": "off" },
    },
  ],
});

export * as Preset from "./Preset.ts";
