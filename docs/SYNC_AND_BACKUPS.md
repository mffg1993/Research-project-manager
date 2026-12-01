# GitHub sync and backups

The extension stores the working copy in `chrome.storage.local` in the current browser profile. Connecting GitHub adds optional synchronization while Chrome runs; it does not replace the need for a backup. The repository holding this extension's *source code* can be different from the private repository holding your *research data*.

## Before connecting

1. Choose **Backups → Export backup** and save the JSON somewhere you can find later.
2. Create or choose a **private GitHub repository for your data**. If you use Markdown Tasks, use the repository and to-do folder containing its checklists. Avoid using a public repo for private notes or collaborator details.
3. Create a fine-grained GitHub personal access token restricted to this data repository, with repository **Contents: Read and write** access. Keep the token out of screenshots, messages and the source repository. Each collaborator needs their own access and token.
4. In **Settings → Configure GitHub**, enter `owner/repository`, the project workspace folder (default `Research-Manager`), the to-do checklist folder used by Markdown Tasks, and the token. A blank checklist folder means the repository root. Save the connection and use **Sync now** to check the result.

The token is stored unencrypted in this browser profile and is not in the backup. The folder choice does not limit the token's repository access. **Disconnect** removes the locally saved connection and token without removing project data from GitHub.

## Files created in the data repository

Each project is written to `<workspace-folder>/<project-name>-<short-id>/project.json`. The folder name stays stable if you rename the project. The shared idea pool and collaborator pool are written to `<workspace-folder>/idea-pool.json` and `<workspace-folder>/collaborators.json`. These files contain project content and, where entered, names and emails. A deleted synchronized project is marked as deleted inside its existing `project.json`; the file remains in GitHub to tell other browsers about the deletion.

Existing Markdown checklists remain `.md` files directly inside the configured to-do folder. They are not converted into project tasks. The extension lists files in that folder and excludes `README.md`. Check a linked item only after **Load checklist**; that particular update is sent immediately using the file's GitHub version, and a concurrent edit requires a reload.

## What automatic sync does

Project edits are queued for sync after about 30 seconds. The background check runs about once per minute while Chrome runs, but Chrome may delay it. **Sync now** starts a check sooner. The header shows both a status message and the time of the last *successful* sync. If an error or conflict appears beside an older success time, the latest change is not confirmed as synced.

Sync compares each local project with its GitHub copy and their last common version; it also checks the idea and collaborator pools. If only one side changed, that change is shared. If both changed, the extension retains the conflicting versions and stops that item's normal sync for review. It does not automatically merge simultaneous changes. Avoid editing the same project on two computers at once. Do not manually delete a synchronized `project.json`; a missing file is treated as a conflict.

## Set up another computer

1. Install the same version of the extension and use the *same data repository and workspace folder* in **Settings → Configure GitHub**. Enter that computer's own token.
2. Before importing or adding projects, make a backup if this browser already has local work.
3. Choose **Sync now**. A fresh installation with no local projects can fetch existing project files and pools from the repository. Confirm the expected projects and check the status message.
4. To use a Markdown Tasks checklist, configure the same checklist folder, then link and load it from each project as needed.

If the two computers already contain different unsynchronized work, make backups of both before connecting or resolving a conflict.

## Migrating the older workspace.json format

An older version stored all projects in `<workspace-folder>/workspace.json`. When that file is present, the new folder-based sync pauses until you choose a migration path. Export a backup first.

- If this browser already contains the workspace you want, choose **Settings → Configure GitHub → Migrate current workspace**. It writes project folders and leaves the old `workspace.json` untouched.
- If the old GitHub file contains the workspace you want, choose **Load previous workspace** first. This **replaces local workspace data**. Review it, then choose **Migrate current workspace**.

Review any conflicts reported during migration; existing conflicting project files are not overwritten automatically.

## Resolve conflicts

For a project conflict, first **Backups → Export backup** or choose **Download both copies** in **Review conflicts**. Compare the local and GitHub versions, then choose **Keep computer version** to upload local data or **Use GitHub version** to replace the local project. The extension asks for confirmation and checks that the project and GitHub file have not changed since you opened the reviewer. It retains local recovery copies; GitHub commit history retains earlier remote versions.

Idea-pool and collaborator-pool conflicts do not have the project conflict reviewer. Preserve both copies using backups and GitHub history, reconcile them manually, then sync again. If a GitHub checklist changed while you were viewing it, choose **Load checklist** again before changing its checkboxes.

## Backup and restore

**Backups → Export backup** downloads a full workspace JSON file; if a backup folder is selected in Settings, a uniquely named file is written there on each click. Otherwise Chrome opens Save As. No automatic backup is made. The exported JSON does not contain the GitHub token or the local text-size setting.

**Backups → Import backup** replaces the current local workspace after confirmation. Export the current workspace first, then import the desired JSON and check the projects, pools and GitHub status. An imported workspace can subsequently sync with a configured repository; if a different version already exists remotely, resolve the reported conflict before relying on either copy.

Keep backups outside the extension's folder and do not commit them to the source repository. Removing an extension or losing its browser profile may remove its local data.

## New workspace data

Project order, saved arXiv papers, the Inbox and uploaded badge sync together in `<workspace-folder>/workspace-meta.json`. Each project carries its own milestones and reference notes in `project.json`. Your personal **Me** selection, arXiv subject choice and paper cache stay in each browser profile and are not in workspace backups. The workspace metadata file has independent conflict detection: if edited on both computers, export a backup and compare before changing either copy.
