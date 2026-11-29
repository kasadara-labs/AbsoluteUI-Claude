# Foundation security and integration review

## Scope and evidence

Review baseline: `990fa39853640f5b6598bf65e9438737a0373a71`; upstream source examined at `kasadara-labs/AbsoluteUI@adebd131bf5616ff0185a024c9ecc8c1ff9a33d0` (MCP 0.13.1 source manifest, public npm publish configuration). Public package availability and integrity are separate CI gates. Baseline verify workflows passed on Windows, macOS and Linux with both supported Node versions. The local environment has Node 22.16.0 and cannot reach npm or GitHub via the shell; no authenticated Claude session is available.

| Area | Review result and action |
|---|---|
| Package execution | Local package only; exact visible version match; no shell or auto-install. Trust of installed code is required. |
| Path handling | Existing tests cover missing bundle, incorrect bin, symlink escape, nested and hoisted installs. Package manager layout and monorepo limitations remain documented. |
| Environment | Harden child NODE_OPTIONS/NODE_PATH removal against case variants; parent process and other inherited variables remain trusted. |
| Protocol | Add real registry-backed contract checks for discovery, docs, validation, invalid arguments, resource allowlist and clean EOF. |
| Packaging | Verify checksum and re-run tests from extracted archive before Claude validation. |
| Supply chain | Read-only CI; checkout without persisted credentials for integration jobs; exact package versions; disabled install scripts for MCP; check repository and registry integrity. Registry self-reported integrity is not independent signing/provenance; the existing action major tags are mutable and should be pinned to reviewed commits before final publication. |
| Agent permissions | No hooks or automatic installers; skills remain prompt-level guidance, not an enforced policy boundary. Signed-in evaluation and review remain necessary. |
| Credentials | No Anthropic or private registry secret requested by PR workflows. Do not add a privileged secret to an untrusted PR context. |
| Security sign-off | No production certification or penetration-test claim. Review advisories, provenance, official branding and owner-approved policy prior to release. |

## Remaining authenticated validation

Use clean, non-production projects on a signed-in Claude Code installation. Run the scenarios in evaluations.md and record the commit, CLI/model/version, upstream package version, sanitized evidence, build/test exit codes, and actual outcomes. Include a clean shutdown/restart and missing-MCP or mismatch exercise. Keep test data synthetic. The CLI-only workflow is not a substitute for this gate.
