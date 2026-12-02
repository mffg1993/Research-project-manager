# Security and privacy

Research Project Manager is a public preview for desktop Chrome. It has not undergone an independent security audit. Start with a disposable workspace and private GitHub data repository.

## Storage and permissions

The workspace, settings and optional GitHub token are kept in Chrome's local extension storage. The token is not encrypted and is not included in JSON workspace backups. Export backups to a location you control; losing the browser profile or removing the extension can remove locally stored data.

GitHub synchronization is optional. If enabled, the extension uses a fine-grained token with Contents read/write access to the selected **repository**, not merely the selected folder. Keep the data repository private when it contains project notes, collaborator names or emails, and restrict and expire the token. Each collaborator should use their own token. A public source repository does not expose a user's separate data repository.

The optional arXiv feed requests permission for `rss.arxiv.org` when the user enables it. There is no hosted account service or analytics integration in this release.

## Reporting an issue

For ordinary bugs, open a GitHub issue with a minimal reproduction and Chrome version. Remove project names, unpublished research, collaborator details, tokens and GitHub request headers. If a bug could expose data or credentials, contact the repository owner privately through an agreed channel before posting details.

If a token is exposed, revoke it in GitHub, review access and repository history, and create a new restricted token. Deleting a file from the current branch does not remove its earlier contents from Git history.

## Scope

The source is offered under [PolyForm Noncommercial 1.0.0](LICENSE.md). This file describes current behavior and reporting; the license text controls permitted uses.
