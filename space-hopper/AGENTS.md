# Agent instructions — Space Hopper

When working with ArvanCloud infrastructure for this project:

- Read `docs/ARVANCLOUD_MCP_SETUP.md` first.
- Prefer ArvanCloud's hosted MCP and official product documentation: https://docs.arvancloud.ir/fa/.
- Use the matching official product skill from https://git.arvancloud.ir/arvancloud/skills when available.
- Treat Machine User credentials as secrets. Never commit them, print them, place them in frontend code, or expose them in logs.
- Start with read-only inventory/status operations. Ask for explicit confirmation before destructive or billable changes, including resource creation, deletion, firewall changes, cache purge, or IAM changes.
- Do not claim that MCP installation connects the deployed game to DBaaS, Edge, or AIaaS. Runtime integrations must be implemented separately in the server and configured with deployment secrets.
- Keep changes scoped to `space-hopper/`; do not modify unrelated repository projects.
