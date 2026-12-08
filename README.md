<p align="center">
  <a href="https://github.com/mcpgrader/mcpgrader">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/mcpgrader/mcpgrader/main/assets/logo/lockup-dark.svg">
      <img alt="mcpgrader" src="https://raw.githubusercontent.com/mcpgrader/mcpgrader/main/assets/logo/lockup-light.svg" width="360">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://github.com/mcpgrader/action-example/actions/workflows/mcpgrader.yml"><img alt="mcpgrader workflow status" src="https://github.com/mcpgrader/action-example/actions/workflows/mcpgrader.yml/badge.svg"></a>
</p>

# mcpgrader action example

A tiny, realistic MCP server and the [mcpgrader GitHub Action](https://github.com/mcpgrader/mcpgrader) wired up to grade it on every pull request.

## What this demo shows

- `src/` is a small in-memory "notes" server written with the official TypeScript SDK (`@modelcontextprotocol/sdk`) over stdio. It has five tools: `add_note`, `get_note`, `list_notes`, `search_notes` and `delete_note`.
- The tools follow what mcpgrader rewards: descriptions that say what each tool returns, every parameter described and typed (with enums where natural), a title and accurate annotations on every tool, and a small `tools/list`. Bad input returns `isError`.
- It currently grades **A (100)**.
- On each pull request the workflow grades the server, posts one report comment that is updated on later pushes, uploads SARIF to code scanning, and fails the check if the grade drops below B.

### The demo pull request

There is an open demo pull request that deliberately degrades a tool, so you can see the report comment and the failing check: [open pull requests](https://github.com/mcpgrader/action-example/pulls).

## Run it locally

```bash
npm ci
npm run build
npm test
npx mcpgrader -- node dist/index.js
```

## The workflow

[`.github/workflows/mcpgrader.yml`](.github/workflows/mcpgrader.yml) runs on pull requests and on pushes to `main`, with two jobs you can require in branch protection:

- `build-test` installs dependencies (`npm ci`, with the npm cache), builds with `tsc` and runs the unit tests.
- `mcpgrader` builds the server, then runs `mcpgrader/mcpgrader@v0` with:
  - `command: node dist/index.js`, the stdio command the action starts and grades.
  - `fail-under: B`, which fails the job (exit code 1) when the grade is below B.
  - `comment` and `sarif`, both turned on except for pull requests from forks.

Permissions are `contents: read`, `pull-requests: write` (the comment) and `security-events: write` (the SARIF upload).

Pull requests from forks get a read-only token, so the workflow turns `comment` and `sarif` off for them. The grade still gates the job. The action also writes the report to the job summary.

See [docs/github-action.md](https://github.com/mcpgrader/mcpgrader/blob/main/docs/github-action.md) for every input and output, and the [mcpgrader repository](https://github.com/mcpgrader/mcpgrader) for the checks and grading.

## License

[MIT](LICENSE)
