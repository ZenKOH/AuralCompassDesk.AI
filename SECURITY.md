# Security policy

Report suspected vulnerabilities privately to the repository owner rather than through a public issue.

The renderer is sandboxed and cannot directly access Node.js or the file system. The preload bridge exposes only application version and an explicit export action.

Never commit exported histories, participant data, identifying information, code-signing credentials or API secrets.
