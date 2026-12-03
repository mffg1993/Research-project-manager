# Research Project Manager

**Version 0.18.0 · Chrome desktop · Public preview**

A local-first workspace for research projects, tasks, collaborators, ideas and references. Use it on its own, or connect a private GitHub data repository for synchronization. The source code is publicly shareable; project data remains in the browser and in any data repository you configure.

**Desktop Chrome · manual installation · no Chrome Web Store listing.** Begin with a test workspace and export a backup before relying on sync across devices.

## Start here

This repository contains the complete unpacked Chrome extension. For a first installation, use **Code → Download ZIP** on GitHub, extract it, and load the folder containing `manifest.json` at `chrome://extensions` with Developer mode enabled. The extension opens a workspace tab when you click its icon. Create a project, then use **Backups → Export backup** to save your workspace before connecting GitHub or updating the extension.

- [User guide](docs/USER_GUIDE.md): everyday projects, tasks, collaborators, ideas, links, references and exports.
- [GitHub sync and backup guide](docs/SYNC_AND_BACKUPS.md): first connection, another computer, migration, conflicts and recovery.
- [Developer guide](docs/DEVELOPMENT.md): source layout, local checks, release and known limits.
- [Noncommercial license](LICENSE.md): terms for use, modification and sharing.
- [Sharing notes](docs/ANNOUNCEMENT.md): release description and suggested LinkedIn text.
- [Security and privacy](SECURITY.md): storage, permissions and issue reporting.
- [Release checks](docs/RELEASE_CHECKLIST.md): browser and sync validation before relying on important data.

**Privacy:** The public source repository is separate from the optional repository configured inside the extension for research data. Keep the data repository private if it contains confidential projects, collaborator emails or notes. Never commit a GitHub token or an exported workspace backup.

A separate, local-first browser extension for research projects. The local workspace runs without a server or account. Optionally connect to GitHub to sync your project data and share checklists with Markdown Tasks. It does not require ChatGPT or Google Drive.


## New in 0.17.x

- **Project order:** Drag project cards on the overview or project names in the sidebar to arrange them. The same order is used in both places, survives reloads and backups, and syncs in `workspace-meta.json`. In archive view, archived projects can be reordered separately. Alt+Up and Alt+Down move a focused project one place.
- **Capture → Inbox:** Save a task, idea or link quickly, then use **Move to project** to file it. Inbox contents are in JSON backups and sync with the workspace badge through `workspace-meta.json`.
- **Collaborator pool → Add myself / This is me:** Identify your own collaborator profile. The identity choice stays on this browser; the person itself can sync. When combining duplicate profiles, the choice follows the retained profile.
- **Milestones:** Add outcomes with target dates, progress and notes from a project's overview. They travel with project sync and Markdown exports. **Create handoff** prepares an editable summary for a collaborator, with section choices and Markdown export or a print view. Review the draft before sharing it. A colleague can import the Markdown handoff from their own manager.
- **References → Import .bib:** Choose a BibTeX file, review entries and import selected items into My references or Suggested for review. Entries with a matching key or DOI are flagged, and duplicate imports are blocked. A reference's **Note** records why it matters; the note appears in the project Markdown export.
- **Today in arXiv:** Open the tab and select **Enable arXiv access** once when Chrome prompts, then choose subjects in Settings. After 8 a.m. in your browser's local time, the extension fetches newly announced papers from the current day and retains the previous two calendar days when fetched while Chrome is running; opening the workspace also checks for updates. It shows titles, full abstracts and subject tags, with a manual Refresh. Star a paper to keep it in the Saved tab for later reading, even after it leaves the three-day feed. The subject choice and daily snapshots are local to each browser; the last three calendar days are shown when Chrome has fetched those days.
- **Appearance and header:** Project pages use a subtle tint of the project's color. Upload a workspace badge in Settings, including a full image like the sidebar example; the image is resized and saved with the shared workspace. Sync now and its status are green after a successful sync and red when attention is needed. GitHub setup is in Settings, and JSON Import/Export is under Backups.

## Install in Chrome

1. Download and unzip this package. Keep the extracted folder in a location you will not move or delete.
2. Open Chrome and visit `chrome://extensions`.
3. Turn on **Developer mode**.
4. Select **Load unpacked** and choose the extracted `research-project-manager` folder containing `manifest.json`.
5. Pin the extension using Chrome's Extensions menu if desired. Click the extension icon to open the workspace in a new tab.

This release targets desktop Chrome. Edge can also load unpacked extensions, but its behavior has not been fully validated; Safari and mobile browsers are not supported.

## License and preview status

[PolyForm Noncommercial 1.0.0](LICENSE.md) permits noncommercial use, modification and redistribution under its terms. Educational institutions and public research organizations are included among its permitted users. Commercial use requires separate permission from the copyright holder. This is **source available**, not an OSI open-source license.

The local workspace is usable without GitHub, but live authenticated sync, cross-device conflicts and migrations still need broader testing. Back up your workspace before updating, importing or connecting GitHub, and begin with a disposable data repository. The GitHub token is kept in unencrypted local extension storage and is never included in workspace backups.

## What it does

Create projects; add tasks with priorities, optional due dates, and notes; assign project colors and add collaborators with names and optional preferred emails; add task notes and subtasks; add links; add and review project references; and export a project's Markdown and `.bib` bibliography. Reference suggestions can be entered manually or imported from BibTeX. The optional arXiv feed fetches public paper titles and abstracts; it has no AI connection. Citation details are entered manually and should be checked before use.

## Where information is stored

Data is stored in `chrome.storage.local` in the browser profile running the extension. It syncs between computers only when you configure the optional GitHub connection. Removing the extension or losing the browser profile can remove the data.

Use **Backups → Export backup** regularly to save your entire workspace as JSON. By default Chrome opens a Save As dialog. Optionally select a backup folder in Settings; each export creates a uniquely named file in that folder. Chrome may ask to renew folder access after a restart. This setting does not create backups automatically. Keep the backup in a folder you control. Use **Backups → Import backup** to restore it on this or another computer. Import replaces the current workspace; export a backup before importing.

Use **Export Markdown** within a project for a readable `.md` copy and **Export .bib** for its accepted references. Markdown remains a one-way export. You can import BibTeX into a project; editing an exported file outside the app does not automatically update the workspace. Optional GitHub sync stores project data in JSON as described below. An export is not a live shared database.

To let a collaborator try the software, share this source repository and the installation instructions. Each person configures access to their own data repository, or to a shared private data repository when collaboration is intentional. Simultaneous conflicting edits require manual reconciliation.

## Updating the extension

Before updating, export a backup. Replace the files inside the extracted folder, then go to `chrome://extensions` and press the extension's reload button. Keep the same folder and extension identity; reinstalling or changing identity may lose access to saved data.

## GitHub project folders and automatic sync

1. Export a JSON backup first, then replace files inside your existing extension folder and reload it at `chrome://extensions`.
2. Open **Settings → Configure GitHub** and configure your private repository, a project workspace folder (default `Research-Manager`), the same checklist folder used in Markdown Tasks, and a fine-grained GitHub token limited to that repository with Contents read/write. The token is stored locally and unencrypted; it is not included in backups. Folder selection does not limit repository token permissions.
3. The extension automatically creates one folder per project. A folder name contains a short project ID for uniqueness and remains stable when the project is renamed. Each folder contains `project.json`, with that project's details, local tasks, notes, links and references. It is JSON, not a set of separately editable Markdown files. Linked checklists remain existing Markdown files in the configured to-do folder.
4. Project changes sync after roughly 30 seconds; GitHub is checked about once a minute while Chrome is running. Chrome can delay alarms. **Sync now** is available. A per-project SHA and last common version help detect conflicts. If local and remote both changed, both versions are retained and the conflict is shown; export a backup and reconcile manually.
5. The previous release stored everything in `Research-Manager/workspace.json`. When it exists, sync pauses. Back up first. If your browser has the workspace you want to keep, choose **Settings → Configure GitHub → Migrate current workspace**. This writes one project file per folder and leaves the old `workspace.json` untouched. Alternatively choose **Load previous workspace** to replace local data with that old file, then migrate. Loading replaces local data. Conflicting project files stop sync for those projects.
6. In a project’s Tasks tab choose **Link checklist**, then select a Markdown file directly inside the configured to-do folder. **Load checklist** retrieves its current version; clicking its checkboxes immediately updates GitHub using the file SHA. A conflicting edit is rejected until you reload. Project-manager tasks and linked Markdown checklist tasks remain separate lists; linking does not migrate or combine them.

Deleting a synced project records a tombstone in its existing JSON file so another browser can recognize the deletion; the file is not physically deleted. If a project is deleted on one device and edited on another, sync reports a conflict. Do not manually remove project.json files: a missing file is treated as a conflict. Live authenticated GitHub, Chrome and multi-device testing are still required. Use an exported backup and a test repository before relying on sync.

## Project leaders and task organization

Add or edit a collaborator to assign the single project-leader role. In each project task, use Edit for notes, due date, and assignee; use + Subtask to add one level of subtasks with optional notes. Use the up/down controls to move tasks on the Tasks tab with the All filter selected. These controls apply to project-manager tasks, not the separately linked Markdown Tasks checklist.

## Display settings

The Settings button lets each browser choose standard, large or larger text. Text size is local to the browser and is not part of the synced project data.

## Project overview and collaborators

The overview shows the brief project description, project links and sticky notes. Add, edit or remove individual notes and choose their color. Previous project notes also appear on the overview and remain in backups and Markdown exports. Use Add collaborator to enter a name and optional preferred email. Older comma-separated collaborator names remain visible and are converted when you edit the list. Emails are stored with project data and are not contacted automatically.

Tasks in the project manager can have a due date and a responsible collaborator selected from that project’s list. A removed collaborator’s name stays on existing tasks so assignment information is not silently lost. Linked Markdown Tasks checklists remain separate and are not assigned by this control.

Overleaf, GitHub, Google Docs, Sheets, Slides and Colab links show recognizable icons based on their URL; other links show a general link icon. Icons are detected from the URL and need no additional setting.

## Project status, archive, waiting tasks and links

Edit a project to choose Active, Waiting or Finished. Archive a project from its page and restore it via Show archive on the workspace overview; archiving keeps all project information and syncs as a project change. The archive is separate from project status and does not delete anything. Task editing includes an optional Waiting for field. Project links have a label, optional description and a Copy URL control on the overview and Links tab. The clipboard permission is used only when you select Copy URL.

Sticky notes are saved as project data and included in JSON backups, GitHub project sync and Markdown export. They are displayed two per row when space permits.

## Research questions and future directions

The project title's short description and the overview's brief description can be edited independently. For projects created before this update, the overview initially displays the existing short description until a separate brief description is saved. Research questions are editable in the adjoining overview panel.

Add ideas from the overview or the general Idea pool and optionally link each idea to one project. Previously created project-specific directions remain visible and can retain links to another project, a reference, or an external URL. Linked content is not copied or automatically monitored. Research questions and directions are included in project JSON or the idea pool, backups, sync, and project Markdown exports.

The header shows the last successful project sync time and a Sync now button. A previous success can remain visible alongside a newer conflict or error; it does not mean the current changes synced. The time is local to each browser. Sync now initiates project sync; linked Markdown checklists are loaded and updated separately.

Sync checks whether local and remote project content already match before writing. Failed uploads identify the affected project when possible and preserve the local copy. If a conflict occurs, export a backup and reconcile rather than discarding either copy.

## General idea pool

Open **Idea pool** in the sidebar to create ideas independently of projects. Each idea has a title, a short description, and an optional project link. Ideas linked to a project also appear in that project's Future research directions. Edit or remove an idea from either location; it is the same idea. Existing project-specific directions from earlier versions remain under Previous project directions and are not automatically moved or deleted.

The idea pool is stored locally as part of the workspace backup and syncs separately to `idea-pool.json` inside the configured project workspace folder. Edits on separate browsers use last-common-version checks; if both versions changed, sync reports a conflict and preserves both copies for manual reconciliation. A new installation with no local workspace starts with an empty workspace and can fetch existing remote data. Opening an old workspace without an idea pool does not delete any project data. Project Markdown exports include ideas linked to that project; backups include both linked and unlinked ideas.

Version 0.13.1 fixes a sync check for projects deleted locally. A deleted synced project is still marked deleted on GitHub using the existing conflict checks; its folder is not physically removed.

## Collaborator pool

Open **Collaborator pool** directly below Idea pool. Add names and optional preferred emails, then choose a person from the pool when adding collaborators to a project. A newly added project collaborator is added to the pool automatically. The project-leader role belongs to that project, not the whole pool. **Import project collaborators** can collect and link existing project names; exact name-and-email matches are treated as the same person, so review the results. Editing a linked pool person updates linked project entries and unique task assignments. Removing someone from the pool does not remove their existing project entries.

The pool is included in workspace backups and syncs to `collaborators.json` in the configured GitHub project folder. If collaborators are edited differently on two devices, sync reports a collaborator-pool conflict and preserves both versions; manual reconciliation is still required for this pool. Names and emails in a shared private repository are visible to people who can access it.

## Reviewing project sync conflicts

Use **Review conflicts** in the header to compare local and GitHub project versions side by side. Export a workspace backup first, or use **Download both copies** in the conflict dialog. Choose **Keep computer version** to update GitHub or **Use GitHub version** to replace the local project. Each choice requires explicit confirmation; automatic merging is not performed. The extension rechecks the local project and GitHub SHA before applying a choice and records both versions locally as a recovery copy. GitHub commit history also retains previous remote versions. The reviewer handles project conflicts; idea-pool and collaborator-pool conflicts still require manual reconciliation.

## Tasks for today

The main workspace overview shows incomplete project-manager tasks due today or overdue, across non-archived projects, using the computer’s local date. Complete a task there or select Snooze to choose a new due date (tomorrow is preselected). Snooze appears only in this section and changes the task’s actual due date in its project. Tasks without a due date, linked Markdown Tasks checklists, and subtasks are not included. Changes use the existing local save and GitHub project sync.

The installed extension version appears at the bottom of the sidebar and in Settings.

## Importing a collaborator handoff

In the source project, choose **Create handoff**, select the sections, edit the draft if needed and choose **Export Markdown**. Send the resulting `.md` file to the colleague. In their manager, choose **Import handoff** in the top bar, select the file and review the preview. They can create a new project or add the handoff to one of their existing projects; a single matching project name is preselected. The import adds open tasks, milestones and valid HTTP(S) links, and a note containing the full edited handoff (including its references and project notes). A new project also receives the brief and research questions. Import into an existing project does not replace its brief or questions. Matching task titles, milestone titles and link URLs are skipped in the selected project; review the preview before committing. A handoff import never replaces a workspace backup or connects the colleague to the sender's GitHub repository. Subsequent edits on each side are independent unless both managers are separately configured to sync the same project workspace.

Collaborator profiles can include an optional affiliation and tags: Undegrad, Graduate, Postdoc, PI, and Researcher. Tags are independent of the per-project leader role. It is displayed in the pool and project, saved in backups and GitHub sync, and included in Markdown exports.

The downloads permission is used for the Save As backup fallback. The selected directory handle stays on this browser and is not included in synced project data.

Collaborators may have multiple affiliations (enter one per line) and an optional ORCID iD or URL. Existing single affiliations remain visible. ORCID identifiers are displayed as links when they match the standard format; the extension does not verify ownership or validate the checksum.

## Checking collaborator duplicates

In Collaborator pool, **Check duplicates** flags exact normalized name, email, or ORCID matches for review. A match is not proof of identity. Compare the entries and associated project names; choose which name to keep only if they are the same person. Combining preserves project connections, leader roles, affiliations, tags, and old names as aliases. Entries with different non-empty emails or ORCID identifiers, conflicting extra fields, or ambiguous task assignments are blocked from automatic combining; edit and review them manually. Export a backup before merging. The workspace and project changes use normal GitHub sync and conflict checks.
