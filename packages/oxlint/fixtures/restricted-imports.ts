// oxlint-disable-next-line eslint/no-restricted-imports -- fixture: zod, which Effect Schema replaces
import { z } from "zod";
// oxlint-disable-next-line eslint/no-restricted-imports -- fixture: vitest without vite-plus
import { expect } from "vitest";
// oxlint-disable-next-line eslint/no-restricted-imports -- fixture: a vitest subpath
import { defineConfig } from "vitest/config";
// @effect/vitest stays allowed.
import { it } from "@effect/vitest";

export const checks = [z, expect, defineConfig, it];
