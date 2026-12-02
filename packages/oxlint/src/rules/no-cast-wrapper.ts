import { defineRule, type ESTree } from "@oxlint/plugins";

import type { FunctionNode } from "./internal/syntax.ts";

/** What `fn` returns when its whole body is one expression or one `return`, null otherwise. */
function soleResult(fn: FunctionNode): ESTree.Node | null {
  const { body } = fn;

  if (body === null) return null;

  if (body.type !== "BlockStatement") return body;

  const [statement] = body.body;

  return body.body.length === 1 && statement?.type === "ReturnStatement"
    ? statement.argument
    : null;
}

/** The name under one or more casts, as in `value as unknown as Task`, null when there is none. */
function castName(node: ESTree.Node): string | null {
  let current = node;
  let casts = 0;

  // `<Task>value` can't occur: `erasableSyntaxOnly` in @schnau/tsconfig rejects it. `as const`
  // applies only to literals, never to a parameter.
  while (current.type === "TSAsExpression") {
    casts += 1;
    current = current.expression;
  }

  return casts > 0 && current.type === "Identifier" ? current.name : null;
}

/** A function that only casts its input hides the cast from every caller. */
export const noCastWrapper = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow functions whose whole body returns one of their parameters cast with `as`.",
    },
    messages: {
      castWrapper:
        "This function only casts `{{parameter}}`, which hides an unchecked `as` behind a call. Decode the value with a schema, narrow it with a check, or let inference carry the type.",
    },
  },
  create(context) {
    const check = (fn: FunctionNode) => {
      const result = soleResult(fn);
      const parameter = result === null ? null : castName(result);

      if (
        parameter !== null &&
        fn.params.some((param) => param.type === "Identifier" && param.name === parameter)
      ) {
        context.report({ node: fn, messageId: "castWrapper", data: { parameter } });
      }
    };

    return {
      ArrowFunctionExpression: check,
      FunctionDeclaration: check,
      FunctionExpression: check,
    };
  },
});
