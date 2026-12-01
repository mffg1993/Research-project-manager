# Development and maintenance

This is a buildless Manifest V3 Chrome extension. Load the repository root as an unpacked extension; there is no npm install, build step or hosted backend. GitHub data sync uses the browser's network access to the GitHub Contents API and the token entered by the user.

## Source layout

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension identity, permissions and service worker. |
| `index.html`, `style.css` | Workspace shell and styles. |
| `app.js` | Local workspace models, project views, forms, tasks, pools, references and Markdown/BibTeX exports. |
| `background.js` | Chrome alarm handling and automatic per-project/pool GitHub sync. |
| `github.js` | GitHub connection UI, legacy migration and separately linked Markdown checklists. |
| `backup.js`, `settings.js` | JSON backup/import helpers, backup directory setting and appearance. |
| `conflicts.js`, `duplicates.js` | Project conflict review and collaborator duplicate review. |
| `README.md`, `docs/`, `CHANGELOG.md` | User, sync and maintenance documentation. |

The editable workspace uses `chrome.storage.local`; `workspace.version` is currently `1`. A project has a stable ID and contains its own tasks, references, links and other fields. `workspace.ideas` and `workspace.collaboratorPool` are separate arrays. The GitHub data format stores one project JSON per stable folder, plus separate pool JSON files and `workspace-meta.json` for project order, saved arXiv papers, Inbox and badge. The optional linked checklist stays a Markdown file. Treat data schema changes as migrations: test old backups and existing GitHub files before shipping them.

## Local checks

From the repository root, check the manifest and JavaScript syntax:

```sh
python3 -m json.tool manifest.json >/dev/null
for file in app.js background.js backup.js conflicts.js duplicates.js github.js settings.js; do node --check "$file"; done
```

Then load the unpacked extension in Chrome and exercise creating/editing a project, backup export and import, archive/restore, task and collaborator editing, and reload persistence. GitHub sync requires a separate private test repository with a fine-grained token. Test two browsers or profiles for new downloads, conflicting edits, a deleted project, pool changes, migration from `workspace.json`, and a Markdown checklist changed remotely. No automated multi-device test suite is included.

## Release procedure

1. Export a user backup before installing a new build on a profile with valuable data.
2. Make changes and update the version in `manifest.json`, `README.md` and `CHANGELOG.md` together. Note any storage or migration changes.
3. Run the local checks and browser flows above. Review the diff for credentials, backups and private project data; `.gitignore` excludes common backup and secret filenames but cannot catch every name.
4. Commit the source and documentation. Users can download the repository ZIP and replace files in their existing unpacked folder, then press **Reload** at `chrome://extensions`.

## Current limits

- Chrome desktop is the target; Edge can load an unpacked extension, while Safari is untested.
- GitHub sync and multi-computer conflict flows still need real-world validation. The project conflict reviewer does not resolve pool conflicts.
- The GitHub token resides unencrypted in browser-local extension storage; it is not put in workspace backups.
- Markdown and BibTeX are one-way project exports. Linked checklist updates are a separate GitHub operation and are not merged with project tasks.
- The app does not automatically create backups, import externally edited project Markdown, verify ORCID ownership, or send email to collaborators.

Version 0.17.0 adds `features.js`, `bib_import.js` and `arxiv.js` after the existing scripts. `background.js` also fetches the public arXiv feed after 8 a.m. using an optional `rss.arxiv.org` host permission that the user grants from the feed tab. Test BibTeX nested braces, duplicate keys and DOI, workspace-meta conflicts, Atom announcement dates, prefix stripping, daily caching and the browser UI before releasing.

Version 0.17.2 routes all arXiv network requests through the service worker and checks `chrome.permissions.contains` before fetching. The feed tab uses `chrome.permissions.request` only after a user click. Mock a granted and a withheld host permission, a failed request, and a successful Atom response when testing this path.

Version 0.17.3 uses the official daily Atom feed at `rss.arxiv.org/atom/<category>`. Its `<published>` field is the announcement date, unlike the search API’s original submission date. Selected categories are joined with `+`; the extension keeps a snapshot for each fetched calendar day and discards older snapshots. It filters replacements and retains new and cross-listed papers. A day missed while Chrome was closed cannot be backfilled from the daily feed.

Version 0.18.0 stores starred papers in `workspace.savedPapers`, including their title, abstract, URL, announcement day, categories and save time. The existing `workspace-meta.json` sync path accepts older files without this field and normalizes the saved baseline before comparing, avoiding false conflicts during upgrade. Test a paper with multiple selected categories and verify that a saved paper stays visible after the three-day feed expires.
