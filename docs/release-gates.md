# Release gates

Foundation candidates are not certified releases. Record the exact plugin commit, runtime, CLI version, upstream artifact version, operating system and test evidence. No publish or tag is automatic.

- Run the `Foundation integration` workflow (automatic on pull requests or manual dispatch) for a trusted public npm release, or run the real smoke test locally against the approved private registry. Confirm actual npm publication and artifact integrity against the approved registry; run the real MCP smoke test with supported Node.
- Run CI on Windows, macOS and Linux; test path spaces, cancellation and process shutdown in Claude Code.
- Run strict Claude CLI plugin/marketplace validation and local marketplace add/install/update/uninstall (the automated CLI job tests same-version update only); verify tool discovery and agent access in a signed-in session.
- Compile representative Angular and native TypeScript sample apps; execute behavioral evaluations and capture evidence.
- Generate `npm run package` (Python 3.9+), verify the SHA-256 digest, and test extraction from the archive including dotfiles (the integration CLI job reruns verification from the extracted archive).
- Review security and privacy wording, copyright, official logo and release metadata with the owner. Review dependencies and verify release provenance. Publish only after all gates pass.
- For remote connector: upstream `createAbsoluteUIServer` is transport-independent but the published MCP only exports package.json. Implement and test a Streamable HTTP entry point upstream or expose a reviewed server-core API; do not scrape or import undocumented bundled internals. Isolate state per legacy session, support the negotiated protocol, validate origins and request sizes, bound concurrency and sessions, rate-limit, enforce TLS, reject unsupported methods, and avoid logging request bodies. Provide version selection and publish a separate privacy policy. Verify Claude remote connector interoperability and directory submission before advertising availability. No endpoint is deployed in this repository.
- Desktop MCPB: use the verified upstream package plus supported runtime and official MCPB tooling; test packaging and signed/approved distribution before release. Not included in this release.
