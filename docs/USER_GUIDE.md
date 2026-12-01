# User guide

Research Project Manager 0.18.0 is an early beta Chrome extension. It opens as a full browser tab and keeps its workspace in the current Chrome profile. It works without GitHub; [sync and backups](SYNC_AND_BACKUPS.md) are optional but strongly recommended for data you want to keep.

## Install and open

1. On the source repository, select **Code → Download ZIP** and extract the archive to a permanent folder. If the downloaded ZIP has an extra enclosing directory, find the inner folder containing `manifest.json`.
2. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select that folder.
3. Click the extension icon. Pin it through Chrome's Extensions menu for easier access. Edge can load unpacked extensions from `edge://extensions`; Safari support has not been tested.

To update, first choose **Export backup**. Replace the files in the *same extracted folder*, then press **Reload** on the extension card at `chrome://extensions`. Reload any already open workspace tabs. Avoid removing and reinstalling the extension unless you have a backup to import.

## Your first project

1. Choose **Add project**. Give it a name and a short description; choose a color and status.
2. Open the project to edit its separate **Brief description** and **Research questions** on the Overview tab. The short description appears near the project title; the brief description gives more context.
3. Add tasks, links, notes and collaborators. The Overview shows open tasks and other project information; the other tabs let you manage full lists.
4. Export a workspace backup periodically. Project Markdown exports are readable copies, not backups of the entire workspace.

### Projects and status

The available statuses are **Active**, **Waiting** and **Finished**. Status is a label for the project. **Archive** removes a project from the normal overview without deleting it; use **Show archive** to find and restore it. Deleting a project removes its local content; a synchronized deletion is recorded in its GitHub project file. Export a backup before deleting anything important.

### Tasks and today view

Open the **Tasks** tab to add a project task. Set high, medium or low priority (red, orange or green), a due date, notes, a responsible collaborator and an optional **Waiting for** value. Add one level of subtasks with their own notes. Check tasks or subtasks to complete them. With the **All** filter selected, use the up and down controls to reorder project tasks.

The workspace overview gathers incomplete project tasks due today or overdue, using the date on this computer. Complete them there or choose **Snooze** to set a new due date. Undated tasks, subtasks and linked Markdown checklists do not appear in this view. Snoozing changes the task's actual due date.

**Shared Markdown checklist** at the bottom of the Tasks tab is a separate list. If you connect GitHub, choose **Link checklist**, select a `.md` file directly inside your configured to-do folder, and choose **Load checklist**. Checking an item writes that Markdown file to GitHub immediately. Project tasks and checklist items are not combined, and editing a project task does not edit the checklist.

### Notes, links and research questions

Use **Project notes** on the Overview for colored sticky notes, such as a meeting takeaway or a reminder. Each project link has a label and optional description; its URL opens the resource, and **Copy URL** copies the address. Familiar service links display an icon. Use **Research questions** for the questions guiding the project.

### Collaborators and leader

Open **Collaborator pool** to store reusable people. A profile can contain a name, preferred email, one or more affiliations, role tags and an optional ORCID. Add a person to a project from the pool and assign one project leader. The leader role applies only to that project. A project's task assignee is selected from its collaborators.

**Import project collaborators** collects collaborators saved in older projects into the pool. **Check duplicates** presents possible matches by normalized name, email or ORCID. Review the records and project associations before combining two people; a match does not prove they are the same person. Some conflicting profiles or task assignments cannot be combined automatically. Export a backup first. Removing a person from the pool leaves their existing project entries; removing a project collaborator does not silently erase existing task assignee names. Emails are stored as contact information and are not used to send messages.

### Ideas and future directions

Open **Idea pool** to add an idea with a title, description and optional project link. Linked ideas also appear in the project's **Future research directions**. Editing or removing the idea in either view changes the same record. Older project-specific directions remain visible in a separate previous-directions section; they are not automatically migrated into the pool. A previous direction can link to another project, a reference or an external URL.

### References and exports

Use **References** to enter citations manually. Suggested references stay separate until you accept them. **Export .bib** exports accepted references; check bibliographic details yourself before use. **Export Markdown** produces a readable copy of one project, including its linked ideas. Neither export automatically imports changes back into the extension. **Export backup** produces JSON for the whole workspace, including pools and projects; [see how to restore it](SYNC_AND_BACKUPS.md#backup-and-restore).

## Settings and limitations

**Settings** lets you choose standard, large or larger text and optionally select a backup folder. Text size and folder selection are local to this browser. The chosen folder is used only when you click **Export backup**; backups are never scheduled automatically. Chrome may ask you to renew folder access. Without a chosen folder, Export backup opens Save As.

The extension is an early beta. GitHub sync, conflict resolution, Chrome behavior and multi-computer use still require hands-on testing. Keep a JSON backup before updates, imports, migrations or conflict resolution. The optional arXiv feed fetches public titles and abstracts; it has no AI connection.

## Capture, milestones, references and handoff

Use **Capture** in the header to save a task, idea or URL in the Inbox without selecting a project. Open **Inbox → Move to project** when ready. On a project's overview, add milestones with targets and progress, and use **Create handoff** to select the useful sections, edit the draft, and export Markdown or open the print view. The print view can be saved as PDF using your browser's Print command.

In **Collaborator pool**, use **Add myself** or **This is me** on an existing profile. Add that profile to a project to show the **Me** tag there. In **References**, choose **Import .bib** and review the checked entries before importing. Possible duplicate keys or DOIs start unchecked; duplicates are refused at import time. Use **Note** on a reference to add context. The note is included in project Markdown export but not BibTeX.

## Today in arXiv and appearance

Open **Today in arXiv** and select **Enable arXiv access** once; accept Chrome’s prompt for `rss.arxiv.org`. Choose arXiv subject categories in **Settings**. The feed uses arXiv announcement dates and shows today plus the previous two calendar days when Chrome fetched those daily feeds. If Chrome was closed on a prior day, that day cannot be recovered from this daily feed. It refreshes after 8 a.m. while Chrome runs, once per day and whenever categories change; **Refresh** fetches again. The extension stores daily snapshots locally and loads longer lists in batches. Each paper shows the selected arXiv subject tags that match its feed categories; cross-listed papers can show multiple tags. Select the star beside a paper to save it for later; open **Saved** in the arXiv tab to read it after the daily feed expires. Select the star again to remove it. Saved papers keep their title, abstract, link and category tags in workspace backups and GitHub sync. A public paper link opens arXiv. arXiv subject preferences and the cache remain on this browser.

**Settings** also holds text size, backup folder, GitHub connection and a workspace badge upload. Use **Backups** in the header for JSON export and import. The Sync now button is green after success and red when disconnected, pending, conflicted or in error. Check the adjacent status message; a previous synced time may remain after a later failure.

## Arrange projects

Drag a project card on the overview or a project name in the sidebar to change its position. A drop marker shows where it will land. The order is shared between the overview and sidebar, saved in JSON backups and synchronized through workspace metadata. Archived projects can be arranged separately from **Show archive**. You can also focus a project card or sidebar entry and press **Alt+Up** or **Alt+Down** to move it one position.

If the feed reports a connection error, open Chrome’s extension details and check **Site access** for `rss.arxiv.org`, then select **Refresh**. Without access, the app still shows cached papers and keeps your project data unchanged.
