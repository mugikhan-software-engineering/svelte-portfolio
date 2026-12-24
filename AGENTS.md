You are able to use the Svelte MCP server, where you have access to comprehensive Svelte 5 and SvelteKit documentation. Here's how to use the available tools effectively:

## Available MCP Tools:

### 1. list-sections

Use this FIRST to discover all available documentation sections. Returns a structured list with titles, use_cases, and paths.
When asked about Svelte or SvelteKit topics, ALWAYS use this tool at the start of the chat to find relevant sections.

### 2. get-documentation

Retrieves full documentation content for specific sections. Accepts single or multiple sections.
After calling the list-sections tool, you MUST analyze the returned documentation sections (especially the use_cases field) and then use the get-documentation tool to fetch ALL documentation sections that are relevant for the user's task.

### 3. svelte-autofixer

Analyzes Svelte code and returns issues and suggestions.
You MUST use this tool whenever writing Svelte code before sending it to the user. Keep calling it until no issues or suggestions are returned.

### 4. playground-link

Generates a Svelte Playground link with the provided code.
After completing the code, ask the user if they want a playground link. Only call this tool after user confirmation and NEVER if code was written to files in their project.

## GitHub account

This is a personal repo. Use the personal account `mugikhan` for every Git and GitHub action.
Never use the work account `MugiKhanTFG`.

The global git identity, the default `github.com` SSH host, and the active `gh` account all point at the work account.

### Git

- Use the SSH alias `personal.github.com` for every remote:

  ```sh
  git remote set-url origin git@personal.github.com:mugikhan-software-engineering/svelte-portfolio.git
  ```

- Keep the local identity set in this repo:

  ```sh
  git config user.name "Mughees Khan"
  git config user.email "mugikhan@gmail.com"
  ```

- Before a commit or push, check the identity and remote:

  ```sh
  git config user.email   # must print mugikhan@gmail.com
  git remote -v           # must show personal.github.com
  ```

### gh CLI

Prefix every `gh` command with the personal token. Do not run `gh auth switch`.

```sh
GH_TOKEN=$(gh auth token --user mugikhan) gh pr create ...
GH_TOKEN=$(gh auth token --user mugikhan) gh pr list
GH_TOKEN=$(gh auth token --user mugikhan) gh api user --jq .login   # must print mugikhan
```

## Branches and deploys

`develop` is the working branch. `main` is production.
A push to `main`, including a PR merge, runs `.github/workflows/deploy.yml` and deploys the `production` stage.
The workflow skips a push that changes only `.md` files, `.cursor/`, or `.vscode/`.

- Start each branch from `develop`, and open its PR against `develop`. GitHub defaults to `main`, so pass the base:

  ```sh
  GH_TOKEN=$(gh auth token --user mugikhan) gh pr create --base develop ...
  ```

- Never commit or push directly to `main`.
- To release, open a PR from `develop` to `main`. Open or merge it only when the user asks for a release.
- Do not run `sst deploy --stage production` or trigger the Deploy workflow by hand unless the user asks.
