import * as NodePath from "node:path";

import { defineRule, type ESTree } from "@oxlint/plugins";

import { stringsOption } from "./internal/options.ts";
import { fileStart, moduleExportName } from "./internal/syntax.ts";

// A module is one PascalCase `.ts` file. Components (`.tsx`), tests (`X.test.ts`) and platform
// variants (`X.web.ts`) don't match.
const MODULE_FILE = /^(?<name>[A-Z][A-Za-z0-9]*)\.ts$/u;

/** A relative path or a subpath import such as `#/ui/Button.tsx`. */
function isLocal(source: string): boolean {
  return source.startsWith("./") || source.startsWith("../") || source.startsWith("#");
}

/** The namespace a module file exports itself as, or null when the import names no module file. */
function moduleName(source: string): string | null {
  if (!isLocal(source)) return null;

  return MODULE_FILE.exec(NodePath.posix.basename(source))?.groups?.name ?? null;
}

/**
 * `X.ts` ends with `export * as X from "./X.ts"`, and callers write `import { X } from "./X.ts"`.
 * Our modules are never imported or re-exported as a namespace or member by member. Local paths are
 * our modules, and so are the workspace packages that `ownPackages` names by prefix (`"@stu/"`).
 */
export const moduleForm = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Require the self-exporting module form and named imports of our own modules.",
    },
    messages: {
      missingSelfExport:
        '`{{name}}.ts` is a module. Export it as a namespace from inside itself: `export * as {{name}} from "./{{name}}.ts"`.',
      namespaceImport:
        'Import our own modules by name, as in `import { Homework } from "./Homework.ts"`. Namespace imports are for dependencies such as `effect/Effect`.',
      namespaceExport:
        'Re-export our own modules by name, as in `export { Homework } from "./Homework.ts"`. Only a module\'s own self-export uses `export * as`.',
      memberImport:
        "`{{name}}.ts` exports itself as `{{name}}`. Import `{ {{name}} }` and write `{{name}}.{{member}}`.",
    },
    schema: [
      {
        type: "object",
        properties: { ownPackages: { type: "array", items: { type: "string" } } },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const ownPackages = stringsOption(context, "ownPackages");

    const isOwn = (source: string) =>
      isLocal(source) || ownPackages.some((prefix) => source.startsWith(prefix));

    const fileName = NodePath.basename(context.filename);
    const self = MODULE_FILE.exec(fileName)?.groups?.name;
    let selfExported = false;

    const checkMember = (source: string, member: string, node: ESTree.Node) => {
      const name = moduleName(source);

      if (name !== null && member !== name) {
        context.report({ node, messageId: "memberImport", data: { name, member } });
      }
    };

    return {
      ImportDeclaration(node) {
        const source = node.source.value;

        if (!isOwn(source)) return;

        for (const specifier of node.specifiers) {
          if (specifier.type === "ImportNamespaceSpecifier") {
            context.report({ node: specifier, messageId: "namespaceImport" });
          } else if (specifier.type === "ImportDefaultSpecifier") {
            checkMember(source, "default", specifier);
          } else {
            checkMember(source, moduleExportName(specifier.imported), specifier);
          }
        }
      },
      ExportNamedDeclaration(node) {
        if (node.source === null) return;

        for (const specifier of node.specifiers) {
          checkMember(node.source.value, moduleExportName(specifier.local), specifier);
        }
      },
      ExportAllDeclaration(node) {
        const source = node.source.value;

        if (!isOwn(source)) return;

        const isSelfExport =
          self !== undefined &&
          node.exported !== null &&
          moduleExportName(node.exported) === self &&
          source === `./${fileName}`;

        if (isSelfExport) {
          selfExported = true;
        } else {
          context.report({ node, messageId: "namespaceExport" });
        }
      },
      "Program:exit"(node) {
        if (self !== undefined && !selfExported) {
          context.report({
            node: fileStart(node),
            messageId: "missingSelfExport",
            data: { name: self },
          });
        }
      },
    };
  },
});
