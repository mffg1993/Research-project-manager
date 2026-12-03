'use strict';
// Import the editable Markdown produced by Create handoff. Nothing is changed until review.
function parseHandoff(markdown) {
  const source = String(markdown || '').replace(/\r\n?/g, '\n').trim();
  if (source.length > 500000) throw Error('The handoff is too large (maximum 500 KB).');
  const lines = source.split('\n');
  const heading = lines.shift()?.match(/^#\s+(.+?)\s+[—-]\s+collaborator handoff\s*$/i);
  if (!heading || !heading[1].trim()) throw Error('Choose a Markdown file exported using Create handoff.');
  const sections = {}, known = new Set(['Project brief','Research questions','Milestones','Next tasks','Important links','Project notes','References']);
  let section = '';
  for (const line of lines) {
    const match = line.match(/^## (.+?)\s*$/);
    if (match) { section = match[1]; if (known.has(section)) sections[section] = []; }
    else if (known.has(section)) sections[section].push(line);
  }
  if (!('Project brief' in sections) || !('Research questions' in sections)) throw Error('This handoff is missing its project brief or research questions.');
  const body = name => (sections[name] || []).join('\n').trim();
  const tasks = (sections['Next tasks'] || []).filter(x => x.trim()).map(line => {
    const m = line.match(/^\s*- \[ \] (.+?)\s*$/);
    if (!m) throw Error('A task does not use the expected handoff checklist format: ' + line.slice(0, 80));
    let title = m[1], waitingFor = '', assignee = '', dueDate = '';
    const waiting = title.match(/ — waiting for (.+)$/);
    if (waiting) { waitingFor = waiting[1].trim(); title = title.slice(0, waiting.index); }
    const due = title.match(/ \(due (\d{4}-\d{2}-\d{2})\)$/);
    if (due) { dueDate = due[1]; title = title.slice(0, due.index); }
    const assigned = title.match(/ — ([^—]+)$/);
    if (assigned) { assignee = assigned[1].trim(); title = title.slice(0, assigned.index); }
    if (!title.trim()) throw Error('A handoff task has no title.');
    return {title:title.trim(), assignee, dueDate, waitingFor};
  });
  const links = (sections['Important links'] || []).filter(x => x.trim()).map(line => {
    const m = line.match(/^\s*- \[([^\]]+)\]\((https?:\/\/[^\s)]+)\)(?: — (.*))?\s*$/);
    if (!m || !safeUrl(m[2])) throw Error('A handoff link is invalid: ' + line.slice(0, 80));
    return {title:m[1].trim(), url:m[2], description:(m[3] || '').trim()};
  });
  const milestones = (sections.Milestones || []).filter(x => x.trim()).map(line => {
    const m = line.match(/^\s*- (.+?) — (Planned|In progress|Reached)(?: \(target (\d{4}-\d{2}-\d{2})\))?\s*$/);
    if (!m) throw Error('A milestone does not use the expected handoff format: ' + line.slice(0, 80));
    return {title:m[1].trim(), state:m[2], targetDate:m[3] || ''};
  });
  return {name:heading[1].trim(), brief:body('Project brief'), questions:body('Research questions'),
    tasks, links, milestones, source};
}

function handoffKey(value) { return String(value || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase(); }
function handoffCandidates(handoff, project) {
  const oldTasks = new Set((project?.tasks || []).map(t => handoffKey(t.title)));
  const oldLinks = new Set((project?.links || []).map(l => safeUrl(l.url)));
  const oldMilestones = new Set((project?.milestones || []).map(m => handoffKey(m.title)));
  const unique = (items, old, key) => items.filter(item => {
    const value = key(item);
    if (old.has(value)) return false;
    old.add(value);
    return true;
  });
  return {
    tasks: unique(handoff.tasks, oldTasks, t => handoffKey(t.title)),
    links: unique(handoff.links, oldLinks, l => safeUrl(l.url)),
    milestones: unique(handoff.milestones, oldMilestones, m => handoffKey(m.title))
  };
}

function reviewHandoff(handoff) {
  const matches = db.projects.filter(p => handoffKey(p.name) === handoffKey(handoff.name));
  const options = `<option value="new">Create a new project</option>` + db.projects.map(p =>
    `<option value="${esc(p.id)}" ${matches.length === 1 && matches[0].id === p.id ? 'selected' : ''}>Add to ${esc(p.name)}</option>`).join('');
  const d = featureDialog('Import collaborator handoff', `<p class="muted">Review before importing. Your other projects and workspace settings stay as they are.</p>
    <label class="field">Destination<select id="handoffDestination">${options}</select></label>
    <div id="handoffPreview" class="handoff-preview" role="status"></div>
    <div class="modal-foot"><button type="button" class="secondary" id="handoffCancel">Cancel</button><button type="submit" class="primary">Import handoff</button></div>`);
  const dest = d.querySelector('#handoffDestination'), preview = d.querySelector('#handoffPreview');
  const update = () => {
    const project = db.projects.find(p => p.id === dest.value);
    const entries = handoffCandidates(handoff, project);
    const skipped = ['tasks','milestones','links'].reduce((n,k) => n + handoff[k].length - entries[k].length, 0);
    preview.innerHTML = `<h3>${esc(handoff.name)}</h3><p>${entries.tasks.length} open task(s), ${entries.milestones.length} milestone(s), ${entries.links.length} link(s) to add${skipped ? `; ${skipped} matching item(s) skipped` : ''}.</p>
      ${handoff.brief ? `<h3>Project brief</h3><p class="notes">${esc(handoff.brief)}</p>` : ''}
      ${handoff.questions ? `<h3>Research questions</h3><p class="notes">${esc(handoff.questions)}</p>` : ''}
      <p>Brief and questions: ${project ? 'kept in the handoff note; existing project fields remain as they are' : 'added to the new project'}.</p>
      <p>Notes, references and the full edited Markdown: kept in an imported handoff note for review.</p>
      ${entries.tasks.length ? `<h3>Tasks to add</h3><ul>${entries.tasks.map(t => `<li>${esc(t.title)}${t.assignee ? ` — ${esc(t.assignee)}` : ''}</li>`).join('')}</ul>` : ''}
      ${entries.milestones.length ? `<h3>Milestones to add</h3><ul>${entries.milestones.map(m => `<li>${esc(m.title)}</li>`).join('')}</ul>` : ''}
      ${entries.links.length ? `<h3>Links to add</h3><ul>${entries.links.map(l => `<li>${esc(l.title)} — ${esc(l.url)}</li>`).join('')}</ul>` : ''}`;
  };
  dest.onchange = update; update();
  d.querySelector('#handoffCancel').onclick = () => d.close();
  d.querySelector('form').onsubmit = async e => {
    e.preventDefault();
    const project = db.projects.find(p => p.id === dest.value);
    if (dest.value !== 'new' && !project) { alert('The selected project is no longer available.'); return; }
    const entries = handoffCandidates(handoff, project);
    const target = project || {id:uid(),name:handoff.name,description:handoff.brief,briefDescription:handoff.brief,
      researchQuestions:handoff.questions,color:'indigo',status:'active',tasks:[],links:[],refs:[],notes:'',milestones:[],stickyNotes:[]};
    target.tasks.push(...entries.tasks.map(t => ({id:uid(),...t,priority:'medium',done:false,notes:''})));
    target.links.push(...entries.links.map(l => ({id:uid(),...l})));
    if (!Array.isArray(target.milestones)) target.milestones = [];
    target.milestones.push(...entries.milestones.map(m => ({id:uid(),...m,note:'',reachedDate:''})));
    if (!Array.isArray(target.stickyNotes)) target.stickyNotes = [];
    if (!target.stickyNotes.some(n => n.text === handoff.source && n.title === 'Imported collaborator handoff'))
      target.stickyNotes.push({id:uid(),title:'Imported collaborator handoff',text:handoff.source});
    if (!project) db.projects.push(target);
    current = target.id; viewMode = 'projects'; tab = 'overview';
    d.close(); await save(); toast('Handoff imported into ' + target.name + '.');
  };
}

function chooseHandoffFile() {
  const input = document.createElement('input');
  input.type = 'file'; input.accept = '.md,text/markdown,text/plain'; input.hidden = true;
  document.body.append(input);
  input.onchange = async () => {
    try {
      const file = input.files?.[0]; if (!file) return;
      if (file.size > 500000) throw Error('The handoff is too large (maximum 500 KB).');
      reviewHandoff(parseHandoff(await file.text()));
    } catch (err) { alert('Could not import handoff: ' + err.message); }
    finally { input.remove(); }
  };
  input.click();
}
const handoffImportButton = document.createElement('button');
handoffImportButton.id = 'importHandoffBtn';
handoffImportButton.className = 'secondary';
handoffImportButton.textContent = 'Import handoff';
handoffImportButton.onclick = chooseHandoffFile;
document.querySelector('#backupsMenuBtn').closest('.menu-wrap').before(handoffImportButton);
