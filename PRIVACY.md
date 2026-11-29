# Privacy

The plugin launcher resolves local package manifests and starts the installed MCP process. It does not make network requests, collect analytics, or persist user data. The upstream MCP reads its bundled documentation; Claude Code itself may read project files and send selected context to its configured model provider. The local execution design does not mean Claude is offline. Review Claude's data handling and organizational settings separately. Never include secrets, customer data or unrelated files in validation calls. This statement does not cover a future hosted connector.
