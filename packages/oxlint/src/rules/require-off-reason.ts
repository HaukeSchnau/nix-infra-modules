import { defineRule, type Comment, type ESTree } from "@oxlint/plugins";

import { propertyKey, unwrap } from "./internal/syntax.ts";

type Property = Extract<ESTree.Node, { type: "Property" }>;

const OFF = new Set<unknown>(["off", "allow", 0]);
const DIRECTIVE = /^\s*(?:oxlint|eslint)-/u;

/** `"off"`, `"allow"` or `0`, alone or first in an array with the rule's options. */
function isOff(value: ESTree.Node): boolean {
  const expression = unwrap(value);

  const severity =
    expression.type === "ArrayExpression" ? (expression.elements[0] ?? null) : expression;

  return severity?.type === "Literal" && OFF.has(severity.value);
}

/** The property that holds `node` as its value, when its key is `key`. */
function holder(node: ESTree.Node, key: string): Property | null {
  const { parent } = node;

  return parent?.type === "Property" && parent.value === node && propertyKey(parent) === key
    ? parent
    : null;
}

/** The override object in `overrides: [{ files, rules }]` whose `rules` property is `rules`. */
function override(rules: Property): ESTree.Node | null {
  const object = rules.parent;
  const array = object.parent;

  return array?.type === "ArrayExpression" && holder(array, "overrides") !== null ? object : null;
}

/**
 * Every rule that a lint config turns off says why, in a comment on the lines above it. An override
 * may give one reason for all of its rules, in a comment above it or above its first property.
 */
export const requireOffReason = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description: "Require a comment with the reason above every rule a lint config turns off.",
    },
    messages: {
      reason: "Say why `{{rule}}` is off, in a comment above it.",
    },
  },
  create(context) {
    const { sourceCode } = context;

    const isOwnLine = (comment: Comment) =>
      (sourceCode.lines[comment.loc.start.line - 1] ?? "")
        .slice(0, comment.loc.start.column)
        .trim() === "";

    const explained = (node: ESTree.Node | undefined) =>
      node !== undefined &&
      sourceCode
        .getCommentsBefore(node)
        .some((comment) => isOwnLine(comment) && !DIRECTIVE.test(comment.value));

    return {
      Property(node) {
        const rule = propertyKey(node);
        const rules = holder(node.parent, "rules");

        if (rule === null || rules === null || !isOff(node.value) || explained(node)) return;

        const object = override(rules);

        if (
          object?.type === "ObjectExpression" &&
          (explained(object) || explained(object.properties[0]))
        ) {
          return;
        }

        context.report({ node, messageId: "reason", data: { rule } });
      },
    };
  },
});
