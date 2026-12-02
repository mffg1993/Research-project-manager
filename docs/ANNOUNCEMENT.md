# Share Research Project Manager

Use this text after the repository is publicly accessible. Link to the repository's Download ZIP or a tagged prerelease if one is available.

## Suggested LinkedIn post

I've been building **Research Project Manager**, a local-first workspace for keeping research projects organized.

It brings together project questions, tasks, milestones, collaborators, notes, links, references and an idea pool. You can export project notes as Markdown, export accepted references as BibTeX, and optionally connect a private GitHub repository to synchronize project data. It can also link to Markdown Tasks checklists.

This is a **public preview for desktop Chrome**. You install it manually as an unpacked extension; it is not on the Chrome Web Store. The workspace runs locally without a server. If you enable GitHub sync, begin with a test data repository, export a backup, and expect to resolve simultaneous edits manually. Live multi-device sync and migration flows still need broader testing.

The source is available for noncommercial use, modification and sharing under the **PolyForm Noncommercial 1.0.0** license. Your research data is separate from this source repository.

Code and installation: https://github.com/mffg1993/Research-project-manager

If you try it, I'd value feedback through repository issues. Please avoid posting private project details, collaborator emails or credentials.

## Release notes for sharing

- The current supported target is desktop Chrome, installed through Developer mode.
- Project data stays in Chrome local storage unless you configure optional GitHub synchronization. Exported JSON backups do not include the GitHub token.
- The GitHub token is stored in browser-local storage without encryption; keep the data repository private and scope the token to it.
- Back up before updating, importing data or connecting GitHub. There are no automatic backups.
- Concurrent changes can produce conflicts and require manual review; some pool conflicts lack in-app resolution.
- The license restricts use to permitted noncommercial purposes. It is not an OSI open-source license.
