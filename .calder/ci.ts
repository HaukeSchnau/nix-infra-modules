import { Calder } from "@calder-ci/core";
import { Pnpm, Project, Vp } from "@calder-ci/std";
import { flake } from "./flake.ts";

const shell = flake.devShells.default;

const install = Pnpm.install({ shell });
const gate = Vp.tasks({ shell, setup: install });
const standard = Project.standard({ flake, checks: gate });

// @schnau/tsconfig and @schnau/oxlint release from projects-sdk now.
export default Calder.project({ rules: standard.rules });
