'use strict';
// Handoffs contain selected project data only; workspace settings and credentials stay local.
const handoffSections = [
  ['details','Project details'], ['questions','Research questions'], ['future','Future directions'],
  ['tasks','Tasks'], ['milestones','Milestones'], ['links','Links'], ['notes','Notes'],
  ['refs','References'], ['collaborators','Collaborators'], ['ideas','Ideas']
];
function handoffItems(p) {
  const values = {
    details: [{name:p.name, description:p.description||'', briefDescription:p.briefDescription||'', status:p.status||'', color:p.color||''}],
    questions: p.researchQuestions ? [{text:p.researchQuestions}] : [],
    future: p.futureDirections ? [{text:p.futureDirections}] : [],
    tasks:p.tasks||[], milestones:p.milestones||[], links:p.links||[],
    notes:[...(p.notes?[{text:p.notes,legacy:true}]:[]),...(p.stickyNotes||[])],
    refs:p.refs||[], collaborators:collaboratorList(p).map(({poolId,...person})=>person),
    ideas:(db.ideas||[]).filter(i=>i.projectId===p.id).map(({projectId,...idea})=>idea)
  };
  return values;
}
function handoffLabel(section,item,index) {
  if(section==='details')return item.name||'Project details';
  const label=item.title||item.name||item.text||item.description||item.url||('Item '+(index+1));
  return String(label).replace(/\s+/g,' ').slice(0,120);
}
function projectShareDialog(p) {
  const data=handoffItems(p);
  const groups=handoffSections.map(([key,label])=>data[key].length?`<details class="handoff-group" open><summary>${esc(label)}</summary>${data[key].map((item,i)=>`<label class="handoff-item"><input type="checkbox" data-section="${key}" data-index="${i}"> ${esc(handoffLabel(key,item,i))}</label>`).join('')}</details>`:'').join('');
  const d=featureDialog('Export / Share — '+p.name,`<p class="muted">Select exactly what to share. JSON can be imported into a project; Markdown is for reading.</p><label class="field">Message (optional)<textarea id="shareMessage" rows="2"></textarea></label><div class="feature-toolbar"><button type="button" class="secondary" id="shareAll">Select all</button><button type="button" class="secondary" id="shareNone">Clear selection</button></div><div class="handoff-selection">${groups}</div><div class="modal-foot"><button type="button" class="secondary" id="shareMarkdown">Download Markdown</button><button type="button" class="primary" id="shareJson">Download JSON handoff</button></div>`);
  const boxes=[...d.querySelectorAll('[data-section]')];
  d.querySelector('#shareAll').onclick=()=>boxes.forEach(x=>x.checked=true);
  d.querySelector('#shareNone').onclick=()=>boxes.forEach(x=>x.checked=false);
  function selected(){const sections={};for(const box of boxes.filter(x=>x.checked)){const k=box.dataset.section;(sections[k]||=[]).push(structuredClone(data[k][Number(box.dataset.index)]))}return sections}
  function build(){const sections=selected();if(!Object.keys(sections).length){alert('Select at least one item to share.');return null}return {format:'research-manager-handoff',version:1,sourceProjectId:p.id,sourceProjectName:p.name,createdAt:new Date().toISOString(),message:d.querySelector('#shareMessage').value.trim(),sections}}
  d.querySelector('#shareJson').onclick=()=>{const value=build();if(value)download(slug(p.name)+'-handoff.json',JSON.stringify(value,null,2),'application/json')};
  d.querySelector('#shareMarkdown').onclick=()=>{const value=build();if(!value)return;let lines=['# '+p.name+' — handoff','',value.message,''];for(const [key,label] of handoffSections){if(!value.sections[key])continue;lines.push('## '+label,'');for(const item of value.sections[key]){if(key==='details'){lines.push('**'+(item.name||'Project')+'**',item.briefDescription||item.description||'')}else if(key==='tasks'){lines.push('- ['+(item.done?'x':' ')+'] '+(item.title||'Task')+(item.dueDate?' (due '+item.dueDate+')':'')+(item.assignee?' — '+item.assignee:'')+(item.notes?'\n  '+item.notes:''));for(const sub of item.subtasks||[])lines.push('  - ['+(sub.done?'x':' ')+'] '+(sub.title||sub.text||''))}else if(key==='links')lines.push('- ['+(item.title||item.url)+']('+item.url+')'+(item.description?' — '+item.description:''));else lines.push('- '+(item.title||item.name||item.text||item.description||'')+(item.note?' — '+item.note:'')+(item.url?' — '+item.url:''))}lines.push('')}download(slug(p.name)+'-handoff.md',lines.join('\n'),'text/markdown;charset=utf-8')};
}
function projectImportFile(p) {
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{try{const file=input.files[0];if(!file)return;if(file.size>5000000)throw Error('Handoff exceeds 5 MB.');const data=JSON.parse(await file.text());if(data.format!=='research-manager-handoff'||data.version!==1||!data.sections||typeof data.sections!=='object'||typeof data.sourceProjectId!=='string')throw Error('Choose a supported project handoff JSON file.');for(const [key] of handoffSections){if(data.sections[key]!==undefined&&(!Array.isArray(data.sections[key])||data.sections[key].length>2000||data.sections[key].some(x=>!x||typeof x!=='object'||Array.isArray(x))))throw Error('Invalid '+key+' section.')}projectImportPreview(p,data)}catch(e){alert('Could not open handoff: '+e.message)}};input.click();
}
function projectImportPreview(p,data) {
  const sections=data.sections;const groups=handoffSections.map(([key,label])=>Array.isArray(sections[key])&&sections[key].length?`<details class="handoff-group" open><summary>${esc(label)}</summary>${sections[key].map((item,i)=>`<label class="handoff-item"><input type="checkbox" data-section="${key}" data-index="${i}" checked> ${esc(handoffLabel(key,item,i))}</label>`).join('')}</details>`:'').join('');
  const d=featureDialog('Import into '+p.name,`<p class="muted">From ${esc(data.sourceProjectName||'a project')}. Select what to add. Existing project details and imported items are preserved; repeated items are skipped.</p>${data.message?`<p><strong>Message:</strong> ${esc(data.message)}</p>`:''}<div class="handoff-selection">${groups||'<p>No items in this handoff.</p>'}</div><div class="modal-foot"><button type="button" id="applyHandoff" class="primary">Add selected items</button></div>`);
  d.querySelector('#applyHandoff').onclick=async()=>{const target=db.projects.find(x=>x.id===p.id);if(!target){alert('This project no longer exists.');return}let added=0,skipped=0;const listMap={tasks:'tasks',milestones:'milestones',links:'links',refs:'refs',collaborators:'collaborators',notes:'stickyNotes'};for(const box of d.querySelectorAll('[data-section]:checked')){const key=box.dataset.section,item=structuredClone(sections[key][Number(box.dataset.index)]);if(key==='details'){for(const field of ['description','briefDescription','status','color'])if(!target[field]&&typeof item[field]==='string')target[field]=item[field];added++;continue}if(key==='questions'||key==='future'){const field=key==='questions'?'researchQuestions':'futureDirections';if(!target[field]&&typeof item.text==='string'){target[field]=item.text;added++}else skipped++;continue}let array;if(key==='ideas'){if(!Array.isArray(db.ideas))db.ideas=[];array=db.ideas;item.projectId=target.id}else{const field=listMap[key];if(!field)continue;if(!Array.isArray(target[field]))target[field]=[];array=target[field]}const sourceItem=String(item.id||handoffLabel(key,item,Number(box.dataset.index)));const provenance=JSON.stringify([data.sourceProjectId,key,sourceItem]);if((Array.isArray(target.handoffImports)&&target.handoffImports.includes(provenance))||array.some(x=>x.handoffSource===provenance)){skipped++;continue}delete item.poolId;item.id=uid();item.handoffSource=provenance;if(key==='notes'&&item.legacy){delete item.legacy;item.title='Imported note'}if(key==='tasks'&&Array.isArray(item.subtasks))item.subtasks=item.subtasks.map(sub=>({...sub,id:uid()}));array.push(item);if(!Array.isArray(target.handoffImports))target.handoffImports=[];target.handoffImports.push(provenance);added++}await save();d.close();toast('Added '+added+' item(s); skipped '+skipped+' existing item(s).')};
}
