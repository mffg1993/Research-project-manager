'use strict';
// Small additions share the existing workspace JSON and project sync paths.
let selfPersonId = '';
const workspaceInbox = () => Array.isArray(db.inbox) ? db.inbox : (db.inbox = []);
const milestones = p => Array.isArray(p.milestones) ? p.milestones : (p.milestones = []);
const badgeData = () => typeof db.workspaceBadge === 'string' && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(db.workspaceBadge) && db.workspaceBadge.length < 250000 ? db.workspaceBadge : '';
const featureButton = (label, name, id = '', cls = 'secondary') => `<button type="button" class="${cls}" data-feature="${name}" data-id="${esc(id)}">${label}</button>`;

function featureDialog(title, html) {
  const d = document.createElement('dialog');
  d.className = 'feature-dialog';
  d.innerHTML = `<form><div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="icon-btn" data-feature-close aria-label="Close">×</button></div>${html}</form>`;
  document.body.append(d);
  d.querySelector('[data-feature-close]').onclick = () => d.close();
  d.addEventListener('close', () => d.remove());
  d.showModal();
  return d;
}
function renderBadge() {
  const el = $('#workspaceBadge'), url = badgeData();
  if (!el) return;
  el.closest('.brand')?.classList.toggle('brand-custom',!!url);
  if (url) { el.replaceChildren(); const img = document.createElement('img'); img.alt = 'Workspace badge'; img.src = url; el.append(img) }
  else el.textContent = '✳';
}
function tintProject() {
  const p = viewMode === 'projects' ? P() : null;
  document.body.style.setProperty('--workspace-page-bg', p ? `color-mix(in srgb, ${projectColor(p)} 11%, #f4f6fb)` : '#f4f6fb');
}
function renderMilestones(p) {
  const list = milestones(p);
  const panel = document.createElement('section');
  panel.className = 'panel';
  panel.innerHTML = `<div class="section-head"><div><h2>Milestones</h2><p>Outcomes that mark progress in this project.</p></div>${featureButton('+ Add milestone','milestone-add')}</div>${list.length ? list.map((m,i) => `<div class="milestone-row"><strong>${esc(m.title)}</strong> <span class="tag">${esc(m.state || 'Planned')}</span>${m.targetDate ? `<span class="muted"> Target: ${esc(m.targetDate)}</span>` : ''}${m.reachedDate ? `<span class="muted"> Reached: ${esc(m.reachedDate)}</span>` : ''}${m.note ? `<div class="milestone-note">${esc(m.note)}</div>` : ''}<div class="actions">${featureButton('Edit','milestone-edit',m.id,'text-btn')}${i ? featureButton('↑','milestone-up',m.id,'text-btn') : ''}${i<list.length-1 ? featureButton('↓','milestone-down',m.id,'text-btn') : ''}${featureButton('Remove','milestone-remove',m.id,'text-btn')}</div></div>`).join('') : '<p class="muted">Add an outcome such as a completed experiment or submitted manuscript.</p>'}`;
  $('#view')?.insertBefore(panel, $('#view').querySelector(':scope > .panel:last-child') || null);
}
function milestoneForm(item) {
  const d=featureDialog(item?'Edit milestone':'Add milestone',`<label class="field">Outcome<input name="title" required value="${esc(item?.title||'')}"></label><label class="field">Target date (optional)<input type="date" name="targetDate" value="${esc(item?.targetDate||'')}"></label><label class="field">State<select name="state">${['Planned','In progress','Reached'].map(x=>`<option ${item?.state===x?'selected':''}>${x}</option>`).join('')}</select></label><label class="field">Note<textarea name="note">${esc(item?.note||'')}</textarea></label><div class="modal-foot"><button class="primary" type="submit">Save milestone</button></div>`);
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));const next={...f,title:f.title.trim(),reachedDate:f.state==='Reached'?(item?.reachedDate||new Date().toLocaleDateString('en-CA')):''};if(!next.title)return;if(item)Object.assign(item,next);else milestones(P()).push({id:uid(),...next});d.close();await save()};
}
function renderInbox() {
  const items=workspaceInbox();
  $('#app').innerHTML=`<div class="overline">QUICK CAPTURE</div><div class="title-row"><div><h1>Inbox</h1><p>Keep a thought here until you choose its project.</p></div>${featureButton('+ Capture','capture','','primary')}</div><div class="panel">${items.length?items.map(x=>`<div class="inbox-row"><strong>${esc(x.title)}</strong> <span class="tag">${esc(x.kind)}</span>${x.url?`<div><a class="ref-link" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener noreferrer">${esc(x.url)}</a></div>`:''}<div class="muted">${esc(new Date(x.createdAt).toLocaleString())}</div><div class="actions">${featureButton('Move to project','inbox-move',x.id,'text-btn')}${featureButton('Remove','inbox-remove',x.id,'text-btn')}</div></div>`).join(''):'<div class="empty">Nothing to sort. Use Capture when an idea comes up.</div>'}</div>`;
}
function captureForm() {
  const d=featureDialog('Quick capture',`<label class="field">Thought<input name="title" required autofocus placeholder="What should you remember?"></label><label class="field">Type<select name="kind"><option>Task</option><option>Idea</option><option>Link</option></select></label><label class="field">URL (for links)<input type="url" name="url" placeholder="https://"></label><div class="modal-foot"><button type="submit" class="primary">Add to inbox</button></div>`);
  d.querySelector('[autofocus]').focus();
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.currentTarget));if(f.kind==='Link'&&!safeUrl(f.url)){alert('Enter a valid HTTP or HTTPS URL for a link.');return}workspaceInbox().push({id:uid(),title:f.title.trim(),kind:f.kind,url:f.kind==='Link'?f.url.trim():'',createdAt:new Date().toISOString()});d.close();await save();toast('Saved to Inbox.')};
}
function moveInbox(id) {
  const item=workspaceInbox().find(x=>x.id===id);
  if(!item)return;
  const d=featureDialog('Move to project',`<p class="muted">${esc(item.kind)}: ${esc(item.title)}</p><label class="field">Project<select name="projectId" required><option value="">Choose a project</option>${db.projects.map(p=>`<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select></label><div class="modal-foot"><button class="primary" type="submit">Move</button></div>`);
  d.querySelector('form').onsubmit=async e=>{e.preventDefault();const p=db.projects.find(x=>x.id===new FormData(e.currentTarget).get('projectId'));if(!p)return;if(item.kind==='Task')p.tasks.push({id:uid(),title:item.title,priority:'medium',done:false,notes:''});else if(item.kind==='Idea'){if(!Array.isArray(db.ideas))db.ideas=[];db.ideas.push({id:uid(),title:item.title,description:'',projectId:p.id})}else p.links.push({id:uid(),title:item.title,url:item.url,description:''});db.inbox=workspaceInbox().filter(x=>x.id!==id);d.close();await save();toast('Moved into '+p.name+'.')};
}
function handoffText(p,recipient,opts) {
  const out=[`# ${p.name} — collaborator handoff`,`Prepared: ${new Date().toLocaleDateString()}`,recipient?`For: ${recipient}`:'',`Status: ${p.status||'Active'}`,'', '## Project brief',p.briefDescription??p.description??'','', '## Research questions',p.researchQuestions||''];
  if(opts.milestones)out.push('','## Milestones',...milestones(p).map(m=>`- ${m.title} — ${m.state||'Planned'}${m.targetDate?' (target '+m.targetDate+')':''}`));
  if(opts.tasks)out.push('','## Next tasks',...p.tasks.filter(t=>!t.done).map(t=>`- [ ] ${t.title}${t.assignee?' — '+t.assignee:''}${t.dueDate?' (due '+t.dueDate+')':''}${t.waitingFor?' — waiting for '+t.waitingFor:''}`));
  if(opts.links)out.push('','## Important links',...p.links.map(l=>`- [${l.title}](${l.url})${l.description?' — '+l.description:''}`));
  if(opts.notes)out.push('','## Project notes',p.notes||'',...(p.stickyNotes||[]).map(n=>`### ${n.title||'Note'}\n${n.text||''}`));
  if(opts.refs)out.push('','## References',...p.refs.filter(r=>!r.suggested).map(r=>`- ${r.title}${r.url?' — '+r.url:''}`));
  return out.filter((s,i)=>s!==''||out[i-1]!=='').join('\n').trim()+'\n';
}
function handoffDialog(p) {
  const d=featureDialog('Collaborator handoff',`<label class="field">For (optional)<input id="handoffRecipient" list="handoffPeople" placeholder="Recipient's name"><datalist id="handoffPeople">${collaboratorList(p).map(c=>`<option value="${esc(c.name)}"></option>`).join('')}</datalist></label><div class="feature-toolbar">${['milestones','tasks','links','notes','refs'].map((x,i)=>`<label class="feature-check"><input type="checkbox" data-handoff-section="${x}" ${i<3?'checked':''}>${({milestones:'Milestones',tasks:'Tasks',links:'Links',notes:'Notes',refs:'References'})[x]}</label>`).join('')}</div><label class="field">Edit the handoff before exporting<textarea id="handoffDraft" rows="16"></textarea></label><div class="modal-foot"><button type="button" class="secondary" id="handoffPrint">Print / Save PDF</button><button type="button" class="primary" id="handoffExport">Export Markdown</button></div>`);
  const draft=d.querySelector('#handoffDraft'),generate=()=>{const opts=Object.fromEntries([...d.querySelectorAll('[data-handoff-section]')].map(x=>[x.dataset.handoffSection,x.checked]));draft.value=handoffText(p,d.querySelector('#handoffRecipient').value.trim(),opts)};
  d.querySelector('#handoffRecipient').onchange=generate;d.querySelectorAll('[data-handoff-section]').forEach(x=>x.onchange=generate);generate();
  d.querySelector('#handoffExport').onclick=()=>download(slug(p.name)+'-handoff.md',draft.value,'text/markdown;charset=utf-8');
  d.querySelector('#handoffPrint').onclick=()=>{const html='<title>Project handoff</title><style>body{max-width:800px;margin:40px auto;font:16px/1.5 system-ui;color:#1c2c45}pre{white-space:pre-wrap;font:inherit}</style><pre>'+esc(draft.value)+'</pre>';const url=URL.createObjectURL(new Blob([html],{type:'text/html'}));window.open(url,'_blank');setTimeout(()=>URL.revokeObjectURL(url),60000)};
}
function markSelfInViews() {
  if(viewMode==='people'){const rows=$$('#app .panel .item');peoplePool().forEach((person,i)=>{const row=rows[i];if(!row)return;const actions=row.querySelector('.actions');actions?.insertAdjacentHTML('afterbegin',featureButton(person.id===selfPersonId?'Clear Me':'This is me','self-select',person.id,'text-btn'));if(person.id===selfPersonId)row.querySelector('.item-body strong')?.insertAdjacentHTML('afterend',' <span class="tag">Me</span>')});$('#app .title-row')?.insertAdjacentHTML('beforeend',featureButton('+ Add myself','self-add','','secondary'))}
  const p=P();if(viewMode==='projects'&&p&&selfPersonId&&tab==='overview'){const heading=[...$$('#view .panel h2')].find(x=>x.textContent==='Collaborators');const rows=heading?.closest('.panel')?.querySelectorAll('.item')||[];collaboratorList(p).forEach((c,i)=>{if(c.poolId===selfPersonId)rows[i]?.querySelector('.item-body strong')?.insertAdjacentHTML('afterend',' <span class="tag">Me</span>')})}
}
const $$=s=>[...document.querySelectorAll(s)];
const baseFeatureRender=render;
render=function(){
  baseFeatureRender();
  tintProject();renderBadge();
  $('#inboxBtn').classList.toggle('active',viewMode==='inbox');
  $('#arxivBtn').classList.toggle('active',viewMode==='arxiv');
  if(viewMode==='inbox'){current=null;$('#crumb').textContent='Workspace / Inbox';renderInbox()}
  else if(viewMode==='arxiv'){current=null;$('#crumb').textContent='Workspace / Today in arXiv';if(typeof renderArxiv==='function')renderArxiv()}
  else if(viewMode==='projects'&&P()){
    if(tab==='overview')renderMilestones(P());
    const title=$('#app .title-row > div:last-child');
    title?.insertAdjacentHTML('afterbegin',`<details class="project-share-menu"><summary class="secondary">Import / Export ▾</summary><div class="project-share-options">${featureButton('Import handoff','handoff-import')}${featureButton('Export / Share','handoff')}</div></details> `);
    if(tab==='references'){const section=$('#view .panel');section?.querySelector('.section-head > div:last-child')?.insertAdjacentHTML('afterbegin',featureButton('Import .bib','bib-import','','secondary')+' ');section?.querySelectorAll('.item').forEach((row,i)=>{const ref=P().refs.filter(r=>!r.suggested)[i];if(ref?.researchNote)row.querySelector('.item-body')?.insertAdjacentHTML('beforeend',`<div class="reference-note">${esc(ref.researchNote)}</div>`);if(ref)row.querySelector('.actions')?.insertAdjacentHTML('afterbegin',featureButton('Note','ref-note',ref.id,'text-btn'))});$('#view .panel:nth-child(2)')?.querySelectorAll('.item').forEach((row,i)=>{const ref=P().refs.filter(r=>r.suggested)[i];if(ref?.researchNote)row.querySelector('.item-body')?.insertAdjacentHTML('beforeend',`<div class="reference-note">${esc(ref.researchNote)}</div>`);if(ref)row.querySelector('.actions')?.insertAdjacentHTML('afterbegin',featureButton('Note','ref-note',ref.id,'text-btn'))})}
  }
  markSelfInViews();
};
const originalMarkdown=md;
md=function(p){let output=originalMarkdown(p);const list=milestones(p);if(list.length)output+='\n## Milestones\n\n'+list.map(m=>'- '+m.title+' — '+(m.state||'Planned')+(m.targetDate?' — target '+m.targetDate:'')).join('\n')+'\n';const noted=p.refs.filter(r=>r.researchNote);if(noted.length)output+='\n## Reference notes\n\n'+noted.map(r=>'### '+r.title+'\n\n'+r.researchNote).join('\n\n')+'\n';return output};
document.addEventListener('click',async e=>{
  const b=e.target.closest('[data-feature]');if(!b)return;
  try{
    const kind=b.dataset.feature,id=b.dataset.id,p=P();
    if(kind==='capture')captureForm();
    else if(kind==='inbox-move')moveInbox(id);
    else if(kind==='inbox-remove'){if(confirm('Remove this inbox item?')){db.inbox=workspaceInbox().filter(x=>x.id!==id);await save()}}
    else if(kind==='milestone-add')milestoneForm();
    else if(kind==='milestone-edit')milestoneForm(milestones(p).find(m=>m.id===id));
    else if(kind==='milestone-remove'){if(confirm('Remove this milestone?')){p.milestones=milestones(p).filter(m=>m.id!==id);await save()}}
    else if(kind==='milestone-up'||kind==='milestone-down'){const a=milestones(p),i=a.findIndex(x=>x.id===id),j=i+(kind==='milestone-up'?-1:1);if(i>=0&&j>=0&&j<a.length){[a[i],a[j]]=[a[j],a[i]];await save()}}
    else if(kind==='handoff')projectShareDialog(p);
    else if(kind==='handoff-import')projectImportFile(p);
    else if(kind==='self-select'){selfPersonId=selfPersonId===id?'':id;await chrome.storage.local.set({selfPersonId});render()}
    else if(kind==='self-add'){const d=featureDialog('Add myself',`<label class="field">Name<input name="name" required></label><label class="field">Preferred email (optional)<input name="email" type="email"></label><label class="field">Affiliation (optional)<input name="affiliation"></label><div class="modal-foot"><button class="primary" type="submit">Add and mark as Me</button></div>`);d.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const f=Object.fromEntries(new FormData(ev.currentTarget)),person=createOrFindPoolPerson(f.name.trim(),f.email.trim(),f.affiliation.trim());selfPersonId=person.id;await chrome.storage.local.set({selfPersonId});d.close();await save()}}
    else if(kind==='ref-note'){const ref=p.refs.find(r=>r.id===id);if(!ref)return;const d=featureDialog('Note on '+ref.title,`<label class="field">Why does this paper matter?<textarea name="note">${esc(ref.researchNote||'')}</textarea></label><div class="modal-foot"><button class="primary" type="submit">Save note</button></div>`);d.querySelector('form').onsubmit=async ev=>{ev.preventDefault();ref.researchNote=String(new FormData(ev.currentTarget).get('note')||'');d.close();await save()}}
    else if(kind==='bib-import'&&typeof importBibFile==='function')importBibFile();
  }catch(err){alert(err.message)}
});
$('#captureBtn').onclick=captureForm;
$('#inboxBtn').onclick=()=>{viewMode='inbox';current=null;render()};
$('#arxivBtn').onclick=()=>{viewMode='arxiv';current=null;render();if(typeof arxivMaybeRefresh==='function')void arxivMaybeRefresh()};
// Extend the existing Settings dialog, preserving its backup folder and appearance controls.
const oldSettings=$('#appearanceBtn').onclick;
$('#appearanceBtn').onclick=async()=>{await oldSettings();const d=$$('dialog').find(x=>x.open&&x.querySelector('#saveAppearance'));if(!d)return;const foot=d.querySelector('.modal-foot');foot.insertAdjacentHTML('beforebegin',`<div class="backup-settings"><h3>Workspace backup and restore</h3><p class="muted">Export a complete backup or replace this workspace from a backup.</p><div class="backup-actions"><button type="button" id="settingsImportBackup" class="secondary">Import workspace backup</button><button type="button" id="settingsExportBackup" class="secondary">Export workspace backup</button></div></div><div class="backup-settings"><h3>Workspace badge</h3><p class="muted">Upload a badge image for the sidebar, including its name and lettering if you wish.</p><div class="feature-toolbar"><img id="badgePreview" class="badge-preview" alt="Badge preview"><input id="badgeFile" type="file" accept="image/png,image/jpeg,image/webp"><button class="secondary" type="button" id="badgeReset">Restore default</button></div></div><div class="backup-settings"><h3>GitHub workspace</h3><p class="muted">Connection, folders and sync migration.</p><button class="secondary" type="button" id="openGithubSettings">Configure GitHub</button></div><div class="backup-settings" id="arxivSettingsSlot"></div>`);
  d.querySelector('#settingsImportBackup').onclick=()=>{d.close();$('#importBtn').click()};
  d.querySelector('#settingsExportBackup').onclick=()=>{d.close();$('#backupBtn').click()};
  const preview=d.querySelector('#badgePreview');preview.src=badgeData()||'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="#6a8bff" rx="11"/><text x="24" y="34" font-size="27" text-anchor="middle" fill="white">✳</text></svg>');
  d.querySelector('#openGithubSettings').onclick=()=>{d.close();showSettings().catch(e=>alert(e.message))};
  d.querySelector('#badgeReset').onclick=async()=>{delete db.workspaceBadge;await save();preview.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"><rect width="48" height="48" fill="#6a8bff" rx="11"/><text x="24" y="34" font-size="27" text-anchor="middle" fill="white">✳</text></svg>')};
  d.querySelector('#badgeFile').onchange=async ev=>{const file=ev.target.files?.[0];if(!file)return;try{if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2000000)throw Error('Choose a PNG, JPEG or WebP under 2 MB.');const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,320/bitmap.width,160/bitmap.height);canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();const value=canvas.toDataURL('image/png');if(value.length>=250000)throw Error('The resized badge is too large.');db.workspaceBadge=value;await save();preview.src=value}catch(err){alert(err.message)}};
  if(typeof attachArxivSettings==='function')attachArxivSettings(d.querySelector('#arxivSettingsSlot'));
};
chrome.storage.local.get('selfPersonId').then(x=>{selfPersonId=String(x.selfPersonId||'');render()});
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.selfPersonId){selfPersonId=String(changes.selfPersonId.newValue||'');render()}});
function syncButtonColor(state){const b=$('#headerSync');b.classList.toggle('sync-good',state==='synced');b.classList.toggle('sync-bad',state!=='synced')}
chrome.storage.local.get('syncStatus').then(x=>syncButtonColor(x.syncStatus?.state));
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.syncStatus)syncButtonColor(changes.syncStatus.newValue?.state)});
