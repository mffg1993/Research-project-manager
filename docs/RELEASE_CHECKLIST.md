# Public preview release checks

Record Chrome version, operating system, tested commit and pass/fail outcomes before recommending the extension for important work. The README describes a public preview; it does not claim the checks below have all passed.

## Static checks

- [ ] Parse `manifest.json` with `python3 -m json.tool manifest.json`.
- [ ] Run `node --check` on every repository `.js` file.
- [ ] Confirm the source archive contains `LICENSE.md`, the README and no personal workspace backup or token.
- [ ] Read the current diff and repository history for credentials, private notes and collaborator data.

## Browser and storage

- [ ] Load unpacked in desktop Chrome with no manifest or service worker errors.
- [ ] Create a disposable project, task, note, collaborator and reference; reload Chrome and verify persistence.
- [ ] Export a JSON backup, import it into a separate test profile, and check restored data. Confirm the backup contains no token.
- [ ] Test archiving and restoration, and exporting project Markdown and BibTeX.
- [ ] Export an edited collaborator handoff and import it in another test profile. Check preview, new/existing project choices, preserved notes and references, and skipped matches on a repeated import.
- [ ] Confirm optional arXiv permission is requested on user action and the feed handles denied permission or network errors.

## GitHub and linked checklists

- [ ] Use a disposable private GitHub repository and a fine-grained test token.
- [ ] Sync a new project; verify the expected JSON files and no writes outside the configured workspace folder.
- [ ] Load the same workspace on a second browser/profile, make changes on each side and verify conflict copies are retained.
- [ ] Test deleted-project tombstones, pool conflicts and legacy `workspace.json` migration with backups.
- [ ] Link a Markdown Tasks checklist in the configured folder, load it and check an item. Simulate a remote edit and verify stale updates are rejected.

## Release communication

- [ ] State clearly: desktop Chrome only, manual install, public preview, no hosted service, optional GitHub sync and manual backups.
- [ ] Link the [license](../LICENSE.md), [security notes](../SECURITY.md) and [sharing text](ANNOUNCEMENT.md).
- [ ] Use a tagged prerelease if distributing a stable ZIP. Do not call GitHub Actions artifacts or source archives Chrome Web Store installations.
