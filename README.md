# AbsoluteUI for Claude

Release candidate 0.3.0 | Kasadara Technology Solutions Pvt Ltd | Apache-2.0

A Claude Code plugin that reuses the official, local `@absoluteui/mcp` knowledge engine. It provides 12 skills and five specialist agents without a second copy of the AbsoluteUI APIs. The launcher never runs npm or downloads code. No remote connector is configured or advertised by this release.

## Install locally

1. Install a supported stable Node.js version: 22.22.3 or newer in the 22 line, or 24.15.0 or newer.
2. In the consuming project, inspect the installed `@absoluteui/*` versions. Install the same exact MCP version using the project's approved registry. For example, for 0.13.3:

   ```sh
   npm install --save-dev --save-exact @absoluteui/mcp@0.13.3
   ```

   This version was verified in the upstream source, not verified as available in every registry. Upstream main now declares public npm publishing; a published artifact is verified separately by integration CI. Keep using your approved registry.
3. Extract this repository and run from the consuming project (not the plugin folder):

   ```sh
   claude --plugin-dir /absolute/path/to/absoluteui-claude
   ```

4. In Claude Code, open `/mcp` and confirm the AbsoluteUI server is connected. Invoke `/absoluteui:choose-component` or `/absoluteui:build-form`. Avoid duplicate project-level AbsoluteUI MCP registrations.

## Marketplace distribution

A marketplace manifest is included for the standalone repository. After the foundation branch is merged, run `claude plugin marketplace add kasadara-labs/AbsoluteUI-Claude`, then `claude plugin install absoluteui@kasadara-absoluteui`. These are self-hosted marketplace instructions, not a claim of an Anthropic directory listing. The plugin can also be tested with `--plugin-dir`.

## Skills

| Command suffix | Purpose |
|---|---|
| build-app | Enterprise application architecture and scaffolding |
| choose-component | Evidence-based component selection |
| build-form | Forms and validation |
| build-grid | Data tables and enterprise grids |
| build-dashboard | Schema-driven dashboards |
| design-theme | Design tokens and accessible themes |
| review-code | API correctness and maintainability |
| audit-a11y | Accessibility assessment |
| audit-security | CSP and safe rendering assessment |
| migrate-ui | Incremental UI library migration |
| upgrade | Version alignment and upgrade |
| troubleshoot | Diagnosis and minimal fixes |

Agents: `aui-architect`, `aui-developer`, `aui-designer`, `aui-reviewer`, `aui-migrator`. Skills and agents are instructions, not a deterministic compiler or enforced security sandbox. Claude Code's permission configuration governs actual execution; read-only agent behavior is instruction-level and must not be treated as a permission boundary.

## Version matching

The launcher uses `CLAUDE_PROJECT_DIR` or current working directory and resolves installed packages from conventional ancestor `node_modules` directories. It requires the MCP version to match every visible AbsoluteUI package version, rejects unexpected entry points, missing content bundles and binary/content paths that escape the resolved installed package, and starts `dist/bin.js` using Node without a shell. For projects with different versions in separate workspaces, start Claude Code at the intended workspace; the launcher does not scan every workspace or verify transitive dependency graphs. Yarn PnP without `node_modules` is not supported. Install dependencies only in trusted projects.

For diagnostics run `node /absolute/path/to/absoluteui-claude/scripts/resolve-mcp.mjs --check` from the consuming project. The normal launcher writes no non-protocol output to stdout. Errors go to stderr.

## Validation

Run `npm run verify` in the plugin repository. For a real MCP smoke test, run `node /absolute/path/to/absoluteui-claude/scripts/smoke-mcp.mjs` from a consuming project with the real MCP installed and a supported Node version. It initializes the actual server and checks the documented tools, prompts and resources. Also run `claude plugin validate /absolute/path/to/absoluteui-claude` with a current CLI and exercise the evaluation cases in `docs/evaluations.md`. The CI workflow checks structure and launcher tests on Windows, macOS and Linux. The Foundation integration workflow runs on pull requests and can also be dispatched manually. It verifies the exact published MCP package and lockfile integrity, executes the real protocol smoke on the supported Node/OS matrix, then independently validates and exercises the extracted archive using the pinned Claude CLI. Use the local smoke test for a private registry. The CLI job uses a temporary configuration and no model credentials; it does not establish authenticated agent behavior. A separate job compiles hand-written native TypeScript and strict Angular template fixtures against the published packages. These fixtures do not certify generated applications; see `docs/evaluations.md` for signed-in behavioral testing. The packaging script writes a deterministic ZIP and SHA-256 digest to `dist/`. The release candidate must not be represented as certified until these gates pass. See `docs/release-gates.md` for required pre-release checks.

## MCP 0.13.3 capabilities and older-version workarounds

Upstream 0.13.3 source implements paginated Data Grid retrieval (`page` and `pagination.nextPage`), `get_schema.builtInWidgets`, built-in type/option validation and `uncheckedWidgets` for explicitly declared custom types. Use these features only when the installed tool schema exposes them; CI tests the exact published 0.13.3 artifact. Do not infer custom widget validity or browser correctness from a tool pass. Older versions retain the following safeguards.

Authenticated evaluation of the plugin against MCP 0.13.1, with negative probes repeated at 0.13.2, reported the following upstream issues. Track fixes in [AbsoluteUI issue #1](https://github.com/kasadara-labs/AbsoluteUI/issues/1). The upstream tracker is closed; the following findings describe the older versions, not a claim that 0.13.3 is affected.

| Finding | Required behavior |
|---|---|
| DEF-005: dashboard widget validation false positives | Treat validate_dashboard success as structural evidence only until negative controls prove widget coverage. Independently verify every widget type and its full option contract with the installed registry; report unverified checks. |
| DEF-003: oversized Data Grid APIs omitted | Read matching installed public declarations and referenced types; run strict compilation. Do not invent APIs or silently substitute components. |
| DEF-001: multi-word Angular attribute diagnostics | Preserve accessible labels; confirm findings with strict Angular compilation rather than suppressing diagnostics wholesale. |
| DEF-006: incomplete widget discovery | Verify registered types and complete option contracts locally; builder optionFields is only a subset. |
| DEF-007: theme completeness | Use supported theme derivation and verify registration at runtime. |

The named versions are affected; do not assume future versions have the same defects or that a version bump fixes them. Verify the actual installed artifact with positive and negative controls. All skills and agents must distinguish heuristic, compiler, runtime and unverified evidence.

## References

- https://github.com/kasadara-labs/AbsoluteUI/tree/main/packages/mcp
- https://aui.kasadara.com/docs/guides/ai-assistants/
- https://code.claude.com/docs/en/plugins
- https://code.claude.com/docs/en/mcp
