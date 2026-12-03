# Changelog

## 0.18.1 — early beta

- Import a colleague's editable Markdown handoff into a new or existing project after reviewing its tasks, milestones and links.
- Preserve the original handoff, including notes and references, as a project note. Skip matching tasks, links and milestones when adding to an existing project.

## 0.18.0 — early beta

- Show selected arXiv subject tags on each paper, including multiple subjects for cross-listed papers.
- Star papers for later reading and browse them in the Saved tab after they leave the three-day feed.
- Include saved titles, abstracts, links and categories in JSON backups and GitHub workspace metadata.


## 0.17.3 — early beta

- Use arXiv’s official Atom announcement feed, so papers released today appear even if originally submitted earlier.
- Keep daily snapshots for the current and previous two calendar days; show newly announced and cross-listed papers with full abstracts.
- Request the narrow `rss.arxiv.org` permission instead of the old search API host.


## 0.17.2 — early beta

- Fix arXiv feed requests blocked by browser cross-origin policy: request the narrow arXiv host permission explicitly and fetch through the background worker.
- Show an access button and a useful error message when arXiv access is unavailable; retry failed automatic fetches at most hourly.


## 0.17.1 — early beta

- Drag project cards or sidebar entries to reorder projects. The order persists locally, in backups and in GitHub workspace metadata.
- Allow Alt+Up and Alt+Down on a focused project as a keyboard alternative.


## 0.17.0 — early beta

- Add quick capture Inbox, milestones, collaborator handoffs, reference notes and BibTeX import.
- Identify the current collaborator profile; allow a workspace badge and project color tint.
- Add a configurable morning arXiv feed for three local calendar days.
- Simplify the top bar with sync state colors, Settings for GitHub, and a Backups menu.
- Sync Inbox and badge through independently versioned workspace metadata.


## 0.16.1 — early beta

- Review possible duplicate collaborators and safely combine confirmed matches.

## 0.16.0 — early beta

- Support multiple collaborator affiliations and optional ORCID identifiers.

## 0.15.2 — early beta

- Add optional collaborator affiliations and role tags.
- Allow a preferred backup folder in Settings, with a Save As fallback.

## 0.15.1 — early beta

- Show the installed version at the bottom of the sidebar.

## 0.15.0 — early beta

- Show open project-manager tasks due today or overdue on the workspace overview.
- Allow Snooze only from that overview section, choosing a new due date.
- Include project colors, statuses, archiving, leaders, task assignments, notes and subtasks, reordering, links and sticky notes.
- Include research questions, future directions, a general idea pool and a collaborator pool.
- Support optional GitHub sync, project conflict review, and linked Markdown Tasks checklists.

Chrome, authenticated GitHub sync and multi-computer workflows still require hands-on testing. Export backups before updates and conflict resolution.
