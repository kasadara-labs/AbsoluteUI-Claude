# AbsoluteUI for Claude

Release candidate 0.2.0 | Kasadara Technology Solutions Pvt Ltd | Apache-2.0

A Claude Code plugin that reuses the official, local `@absoluteui/mcp` knowledge engine. It provides 12 skills and five specialist agents without a second copy of the AbsoluteUI APIs. The launcher never runs npm or downloads code. No remote connector is configured or advertised by this release.

## Install locally

1. Install a supported stable Node.js version: 22.22.3 or newer in the 22 line, or 24.15.0 or newer.
2. In the consuming project, inspect the installed `@absoluteui/*` versions. Install the same exact MCP version using the project's approved registry. For example, for 0.13.0:

   ```sh
   npm install --save-dev --save-exact @absoluteui/mcp@0.13.0
   ```

   This version was verified in the upstream source, not verified as available in every registry. The upstream package manifest also declares a Kasadara Azure Artifacts publish registry. Use your existing approved registry setup; do not replace it merely to install this plugin.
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

Run `npm run verify` in the plugin repository. For a real MCP smoke test, run `node /absolute/path/to/absoluteui-claude/scripts/smoke-mcp.mjs` from a consuming project with the real MCP installed and a supported Node version. It initializes the actual server and checks the documented tools, prompts and resources. Also run `claude plugin validate /absolute/path/to/absoluteui-claude` with a current CLI and exercise the evaluation cases in `docs/evaluations.md`. The CI workflow checks structure and launcher tests on Windows, macOS and Linux. The manually dispatched live-MCP workflow tests the real published artifact on each platform using the public npm registry; use the documented local smoke test for a private registry. The packaging script writes a deterministic ZIP and SHA-256 digest to `dist/`. The release candidate must not be represented as certified until these gates pass. See `docs/release-gates.md` for required pre-release checks.

## References

- https://github.com/Kasadara-Technology-Solutions-Pvt-Ltd/AbsoluteUI/tree/main/packages/mcp
- https://aui.kasadara.com/docs/guides/ai-assistants/
- https://code.claude.com/docs/en/plugins
- https://code.claude.com/docs/en/mcp
