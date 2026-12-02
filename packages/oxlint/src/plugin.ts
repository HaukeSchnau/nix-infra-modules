import { definePlugin } from "@oxlint/plugins";

import { constantLogMessage } from "./rules/constant-log-message.ts";
import { effectFnName } from "./rules/effect-fn-name.ts";
import { moduleForm } from "./rules/module-shape.ts";
import { noAdHocStateOrEffects } from "./rules/no-ad-hoc-state-or-effects.ts";
import { noCastWrapper } from "./rules/no-cast-wrapper.ts";
import { noDomTestEnvironment } from "./rules/no-dom-test-environment.ts";
import { noEmDashCopy } from "./rules/no-em-dash-copy.ts";
import { noFileKindDirectories } from "./rules/no-file-kind-directories.ts";
import { noHermesUnsupportedApis } from "./rules/no-hermes-unsupported-apis.ts";
import { noHooklessUseFunction } from "./rules/no-hookless-use-function.ts";
import { noInlineSchemaCompile } from "./rules/no-inline-schema-compile.ts";
import { noJsonStringifyEquality } from "./rules/no-json-stringify-equality.ts";
import { noLowValueComments } from "./rules/no-low-value-comments.ts";
import { noManualEffectRuntimeInTests } from "./rules/no-manual-effect-runtime-in-tests.ts";
import { noPollingLoopInTests } from "./rules/no-polling-loop-in-tests.ts";
import { noRealTimeWaitInTests } from "./rules/no-real-time-wait-in-tests.ts";
import { noTestInLoop } from "./rules/no-test-in-loop.ts";
import { noTestTimeoutOrUnreasonedSkip } from "./rules/no-test-timeout-or-unreasoned-skip.ts";
import { noThrowingErrors } from "./rules/no-throwing-errors.ts";
import { noWallClockInTests } from "./rules/no-wall-clock-in-tests.ts";
import { platformTwinExtension } from "./rules/platform-twin-extension.ts";
import { preferCatchTags } from "./rules/prefer-catch-tags.ts";
import { preferEffectFn } from "./rules/prefer-effect-fn.ts";
import { requireDisposableRender } from "./rules/require-disposable-render.ts";
import { requireOffReason } from "./rules/require-off-reason.ts";
import { requireSuppressionReason } from "./rules/require-suppression-reason.ts";
import { taggedErrorName } from "./rules/tagged-error-name.ts";

/** Rules for our TypeScript conventions. `Preset` turns each on where it applies. */
export default definePlugin({
  meta: { name: "schnau" },
  rules: {
    "constant-log-message": constantLogMessage,
    "effect-fn-name": effectFnName,
    "module-shape": moduleForm,
    "no-ad-hoc-state-or-effects": noAdHocStateOrEffects,
    "no-cast-wrapper": noCastWrapper,
    "no-dom-test-environment": noDomTestEnvironment,
    "no-em-dash-copy": noEmDashCopy,
    "no-file-kind-directories": noFileKindDirectories,
    "no-hermes-unsupported-apis": noHermesUnsupportedApis,
    "no-hookless-use-function": noHooklessUseFunction,
    "no-inline-schema-compile": noInlineSchemaCompile,
    "no-json-stringify-equality": noJsonStringifyEquality,
    "no-low-value-comments": noLowValueComments,
    "no-manual-effect-runtime-in-tests": noManualEffectRuntimeInTests,
    "no-polling-loop-in-tests": noPollingLoopInTests,
    "no-real-time-wait-in-tests": noRealTimeWaitInTests,
    "no-test-in-loop": noTestInLoop,
    "no-test-timeout-or-unreasoned-skip": noTestTimeoutOrUnreasonedSkip,
    "no-throwing-errors": noThrowingErrors,
    "no-wall-clock-in-tests": noWallClockInTests,
    "platform-twin-extension": platformTwinExtension,
    "prefer-catch-tags": preferCatchTags,
    "prefer-effect-fn": preferEffectFn,
    "require-disposable-render": requireDisposableRender,
    "require-off-reason": requireOffReason,
    "require-suppression-reason": requireSuppressionReason,
    "tagged-error-name": taggedErrorName,
  },
});
