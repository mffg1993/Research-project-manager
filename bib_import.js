'use strict';
// BibTeX reader: brace nesting, quoted values, macros and concatenation.
function parseBib(text) {
  let i=0,entries=[],strings={};
  const fail=message=>{throw Error(message+' near character '+(i+1))};
  const space=()=>{while(i<text.length&&( /\s/.test(text[i]) || text[i]==='%')){if(text[i]==='%')while(i<text.length&&text[i]!=='\n')i++;else i++}};
  function braced(){let depth=0,start=++i;depth=1;while(i<text.length&&depth){if(text[i]==='\\'){i+=Math.min(2,text.length-i);continue}if(text[i]==='{')depth++;else if(text[i]==='}')depth--;i++}if(depth)fail('Unclosed braced value');return text.slice(start,i-1)}
  function quoted(){let out='';i++;let closed=false;while(i<text.length){const c=text[i++];if(c==='\\'&&i<text.length){out+=c+text[i++];continue}if(c==='"'){closed=true;break}out+=c}if(!closed)fail('Unclosed quoted value');return out}
  function valuePart(close){space();if(text[i]==='{')return braced();if(text[i]==='"')return quoted();let start=i;while(i<text.length&&!/[\s,#]/.test(text[i])&&text[i]!==close)i++;if(i===start)fail('Expected field value');const word=text.slice(start,i);return strings[word.toLowerCase()]??word}
  function value(close){let v=valuePart(close);space();while(text[i]==='#'){i++;v+=valuePart(close);space()}return v.trim()}
  while(i<text.length){const at=text.indexOf('@',i);if(at<0)break;i=at+1;space();let start=i;while(/[A-Za-z]/.test(text[i]||''))i++;const kind=text.slice(start,i).toLowerCase();space();const open=text[i++],close=open==='{'?'}':open==='('?')':null;if(!kind||!close)fail('Expected @type{...}');
    if(kind==='comment'||kind==='preamble'){let depth=1;while(i<text.length&&depth){if(text[i]===open)depth++;if(text[i]===close)depth--;i++}if(depth)fail('Unclosed BibTeX block');continue}
    if(kind==='string'){space();start=i;while(/[\w:-]/.test(text[i]||''))i++;const name=text.slice(start,i).toLowerCase();space();if(text[i++]!=='=')fail('Invalid @string');strings[name]=value(close);space();if(text[i]===close)i++;else fail('Unclosed @string');continue}
    space();start=i;while(i<text.length&&text[i]!==','&&text[i]!==close)i++;const key=text.slice(start,i).trim();if(!key)fail('Missing citation key');if(text[i++]!==',')fail('Missing comma after key');
    const fields={};
    while(i<text.length){space();if(text[i]===close){i++;break}if(text[i]===','){i++;continue}
      start=i;while(/[A-Za-z0-9_:-]/.test(text[i]||''))i++;const field=text.slice(start,i).toLowerCase();space();if(!field||text[i++]!=='=')fail('Invalid BibTeX field');fields[field]=value(close);space();if(text[i]===',')i++;else if(text[i]!==close)fail('Expected comma or end of entry');
    }
    if(text[i-1]!==close)fail('Unclosed BibTeX entry');
    entries.push({key,kind,fields});
  }
  return entries;
}
function bibToReference(entry) {
  const f=entry.fields;
  return {id:uid(),key:entry.key,kind:entry.kind,title:f.title||'',author:f.author||'',year:f.year||'',journal:f.journal||f.booktitle||'',doi:f.doi||'',url:f.url||'',bibFields:{...f},suggested:false,researchNote:''};
}
function normalizedDoi(value){return String(value||'').trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,'').toLowerCase()}
function importBibFile() {
  const chooser=document.createElement('input');chooser.type='file';chooser.accept='.bib,text/plain,application/x-bibtex';chooser.onchange=async()=>{
    const file=chooser.files?.[0];if(!file)return;
    try {
      if(file.size>5_000_000)throw Error('Choose a .bib file smaller than 5 MB.');
      const entries=parseBib(await file.text());if(!entries.length)throw Error('No BibTeX entries were found.');
      const projectId=P()?.id;if(!projectId)throw Error('Open a project first.');
      const p=db.projects.find(x=>x.id===projectId), existingKeys=new Set(p.refs.map(x=>x.key?.toLowerCase()).filter(Boolean)),existingDoi=new Set(p.refs.map(x=>normalizedDoi(x.doi)).filter(Boolean)),seen=new Set();
      const d=featureDialog('Import BibTeX',`<p class="muted">Review ${entries.length} entries from ${esc(file.name)}. Nothing changes until you select Import.</p><label class="field">Add to<select id="bibCollection"><option value="accepted">My references</option><option value="suggested">Suggested for review</option></select></label><div class="preview-list" id="bibPreview"></div><div class="modal-foot"><button type="button" class="primary" id="confirmBib">Import selected</button></div>`);
      d.querySelector('#bibPreview').innerHTML=entries.map((entry,i)=>{
        const f=entry.fields,doi=normalizedDoi(f.doi),duplicate=existingKeys.has(entry.key.toLowerCase())||(doi&&existingDoi.has(doi))||seen.has(entry.key.toLowerCase());seen.add(entry.key.toLowerCase());
        return `<label class="feature-check"><input type="checkbox" data-bib-index="${i}" ${duplicate?'':'checked'}><span><strong>${esc(entry.key)}</strong> — ${esc(f.title||'Untitled')} <span class="muted">[${esc(entry.kind)}]${duplicate?' · Possible duplicate; unchecked':''}</span></span></label>`;
      }).join('');
      d.querySelector('#confirmBib').onclick=async()=>{
        const selected=[...d.querySelectorAll('[data-bib-index]:checked')].map(input=>entries[Number(input.dataset.bibIndex)]);
        if(!selected.length){toast('Select at least one reference.');return}
        const latest=db.projects.find(x=>x.id===projectId);if(!latest){alert('The project is no longer available.');return}
        const currentKeys=new Set(latest.refs.map(r=>r.key?.toLowerCase()).filter(Boolean)),currentDois=new Set(latest.refs.map(r=>normalizedDoi(r.doi)).filter(Boolean));
        for(const entry of selected){const doi=normalizedDoi(entry.fields.doi);if(currentKeys.has(entry.key.toLowerCase())||(doi&&currentDois.has(doi))){alert('A selected citation key or DOI already exists. Review duplicates before importing.');return}currentKeys.add(entry.key.toLowerCase());if(doi)currentDois.add(doi)}
        const suggested=d.querySelector('#bibCollection').value==='suggested';
        latest.refs.push(...selected.map(entry=>({...bibToReference(entry),suggested})));
        d.close();await save();toast('Imported '+selected.length+' references.');
      };
    } catch(error){alert('Could not import .bib: '+error.message)}
  };chooser.click();
}
// Preserve imported entry types and additional fields when exporting; keep reference notes in Markdown.
bib=function(refs){
  const used=new Set();
  return refs.filter(r=>!r.suggested).map((r,i)=>{
    let key=(r.key||'reference'+(i+1)).replace(/[^A-Za-z0-9_:+.-]/g,'')||'reference',base=key,j=2;while(used.has(key))key=base+'_'+j++;used.add(key);
    const fields={...(r.bibFields||{})};
    for(const k of ['title','author','year','journal','doi','url']){
      if(k==='journal'&&fields.booktitle&&(!fields.journal)&&r.journal===fields.booktitle)continue;
      if(r[k])fields[k]=String(r[k]);else delete fields[k]
    }
    const type=/^[A-Za-z]+$/.test(r.kind||'')?r.kind:'misc';
    return '@'+type+'{'+key+',\n'+Object.entries(fields).filter(([k,v])=>/^[A-Za-z0-9_:-]+$/.test(k)&&v).map(([k,v])=>'  '+k+' = {'+String(v).replace(/\r?\n/g,' ')+'}').join(',\n')+'\n}';
  }).join('\n\n')+'\n';
};
