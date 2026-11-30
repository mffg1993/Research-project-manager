'use strict';
const ARXIV_CATEGORIES=[
  ['physics.optics','Optics'],['quant-ph','Quantum Physics'],['physics.app-ph','Applied Physics'],
  ['physics.atom-ph','Atomic Physics'],['physics.class-ph','Classical Physics'],
  ['physics.ins-det','Instrumentation and Detectors'],['physics.med-ph','Medical Physics'],
  ['physics.comp-ph','Computational Physics'],['cond-mat.mtrl-sci','Materials Science'],
  ['cond-mat.mes-hall','Mesoscale Physics'],['astro-ph','Astrophysics']
];
const ARXIV_ORIGIN='https://export.arxiv.org/*';
let arxivPrefs={categories:['physics.optics','quant-ph']},arxivCache=null,arxivVisible=40,arxivRequest=null,arxivAccess=null;
function acceptMorningFeed(raw){
  if(!raw?.xml||raw.day!==arxivRange().day||JSON.stringify(raw.categories)!==JSON.stringify(arxivPrefs.categories))return false;
  if(arxivCache?.day===raw.day&&JSON.stringify(arxivCache.categories)===JSON.stringify(raw.categories)&&new Date(arxivCache.fetchedAt)>new Date(raw.fetchedAt))return false;
  try{arxivCache={day:raw.day,categories:[...raw.categories],fetchedAt:raw.fetchedAt,items:arxivItems(raw.xml),error:''};if(viewMode==='arxiv')renderArxiv();return true}catch{return false}
}
const localDay=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const arxivDate=d=>d.toISOString().slice(0,19).replace(/[-:T]/g,'');
function arxivRange(){
  const now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-2),end=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  return {start:arxivDate(start),end:arxivDate(end),day:localDay(now),firstDay:localDay(start)};
}
function arxivItems(xml){
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.querySelector('parsererror'))throw Error('arXiv returned unreadable feed data.');
  const ns='http://www.w3.org/2005/Atom',seen=new Set();
  return [...doc.getElementsByTagNameNS(ns,'entry')].map(node=>{
    const value=name=>node.getElementsByTagNameNS(ns,name)[0]?.textContent?.replace(/\s+/g,' ').trim()||'';
    const title=value('title'),abstract=value('summary'),published=value('published');
    const raw=node.getElementsByTagNameNS(ns,'id')[0]?.textContent?.trim()||'';
    const version=Number(raw.match(/v(\d+)$/)?.[1]||1);
    const id=raw.match(/(?:abs\/)([\w.\/-]+?)(?:v\d+)?$/)?.[1]||'';
    const alternate=[...node.getElementsByTagNameNS(ns,'link')].find(x=>x.getAttribute('rel')==='alternate')?.getAttribute('href')||'';
    return {id,title,abstract,published,updated:value('updated'),version,url:id?'https://arxiv.org/abs/'+id:alternate};
  }).filter(item=>{
    if(!item.id||!item.title||!item.abstract||seen.has(item.id))return false;
    seen.add(item.id);
    return true;
  });
}
function renderArxiv(){
  const app=$('#app');if(!app)return;
  const range=arxivRange(),items=(arxivCache?.items||[]).filter(p=>{const day=localDay(new Date(p.published));return day>=range.firstDay&&day<=range.day});
  const selected=arxivPrefs.categories.map(c=>ARXIV_CATEGORIES.find(x=>x[0]===c)?.[1]||c).join(', ');
  const updated=arxivCache?.fetchedAt?new Date(arxivCache.fetchedAt).toLocaleString():'Not yet fetched';
  const groups={};for(const item of items.slice(0,arxivVisible)){const day=localDay(new Date(item.published));(groups[day]??=[]).push(item)}
  app.innerHTML=`<div class="overline">RECENT PAPERS</div><div class="title-row"><div><h1>Today in arXiv</h1><p>Submitted in the last three calendar days · ${esc(selected)}</p><p class="muted">Last fetched: ${esc(updated)}${arxivCache?.error?' · '+esc(arxivCache.error):''}</p></div><button class="secondary" id="refreshArxiv" ${arxivRequest||arxivAccess===false?'disabled':''}>${arxivRequest?'Refreshing…':'Refresh'}</button></div>${arxivAccess===false?'<div class="panel"><p>Allow this extension to read the public arXiv feed. Your browser will ask for access to export.arxiv.org.</p><button class="primary" id="enableArxiv">Enable arXiv access</button></div>':''}${items.length?Object.entries(groups).sort(([a],[b])=>b.localeCompare(a)).map(([day,group])=>`<h2 class="arxiv-date">${esc(new Date(day+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}))}</h2><section class="panel">${group.map(item=>`<article class="arxiv-paper"><h3><a class="ref-link" target="_blank" rel="noopener noreferrer" href="${esc(safeUrl(item.url))}">${esc(item.title)}</a></h3><p>${esc(item.abstract)}</p></article>`).join('')}</section>`).join(''):'<div class="panel empty">No cached papers for these dates. Refresh to fetch the latest feed.</div>'}${items.length>arxivVisible?`<button class="secondary" id="arxivMore">Load more</button>`:''}${items.length>=200?'<p class="muted">Showing the first 200 results. Choose narrower subjects if needed.</p>':''}`;
  app.querySelector('#refreshArxiv').onclick=()=>void arxivMaybeRefresh(true);
  if(app.querySelector('#enableArxiv'))app.querySelector('#enableArxiv').onclick=async()=>{
    try{
      arxivAccess=await chrome.permissions.request({origins:[ARXIV_ORIGIN]});
      if(arxivAccess)void arxivMaybeRefresh(true);
      else{arxivCache={...(arxivCache||{}),error:'arXiv access was not granted.'};renderArxiv()}
    }catch(error){arxivCache={...(arxivCache||{}),error:error.message||'Could not request arXiv access.'};renderArxiv()}
  };
  if(app.querySelector('#arxivMore'))app.querySelector('#arxivMore').onclick=()=>{arxivVisible+=40;renderArxiv()};
}
async function arxivMaybeRefresh(manual=false){
  if(arxivRequest)return arxivRequest;
  const now=new Date(),range=arxivRange(),sameDay=arxivCache?.day===range.day,sameCategories=JSON.stringify(arxivCache?.categories)===JSON.stringify(arxivPrefs.categories);
  if(!manual&&sameDay&&sameCategories)return;
  if(!manual&&now.getHours()<8)return;
  if(!arxivPrefs.categories.length){arxivCache={...arxivCache,error:'Choose an arXiv subject in Settings.'};if(viewMode==='arxiv')renderArxiv();return}
  arxivRequest=(async()=>{
    try{
      arxivAccess=await chrome.permissions.contains({origins:[ARXIV_ORIGIN]});
      if(!arxivAccess)throw Error('Allow arXiv access to load the feed.');
      const result=await chrome.runtime.sendMessage({type:'research-arxiv-refresh',force:manual});
      if(!result?.ok)throw Error(result?.error||'The arXiv feed could not be refreshed.');
      const raw=(await chrome.storage.local.get('arxivFeedRaw')).arxivFeedRaw;
      if(!acceptMorningFeed(raw)&&!(arxivCache?.day===range.day&&JSON.stringify(arxivCache.categories)===JSON.stringify(arxivPrefs.categories)))throw Error('No current arXiv feed was returned. Try Refresh.');
      await chrome.storage.local.set({arxivCache});
    }catch(error){arxivCache={...(arxivCache||{}),error:error.message||'Could not fetch arXiv. Try Refresh.'};await chrome.storage.local.set({arxivCache})}
    finally{arxivRequest=null;if(viewMode==='arxiv')renderArxiv()}
  })();
  if(viewMode==='arxiv')renderArxiv();
  return arxivRequest;
}
function attachArxivSettings(slot){
  slot.innerHTML=`<h3>Today in arXiv</h3><p class="muted">Choose the subjects for your personal morning feed.</p><div class="feature-toolbar">${ARXIV_CATEGORIES.map(([id,label])=>`<label class="feature-check"><input type="checkbox" value="${esc(id)}" ${arxivPrefs.categories.includes(id)?'checked':''}> ${esc(label)}</label>`).join('')}</div><p class="muted">This selection is stored on this browser, independently of shared project data.</p>`;
  slot.querySelectorAll('input').forEach(input=>input.onchange=async()=>{
    arxivPrefs={categories:[...slot.querySelectorAll('input:checked')].map(x=>x.value)};
    await chrome.storage.local.set({arxivPrefs});arxivVisible=40;
    if(viewMode==='arxiv')void arxivMaybeRefresh();
  });
}
chrome.storage.local.get(['arxivPrefs','arxivCache','arxivFeedRaw']).then(saved=>{
  if(Array.isArray(saved.arxivPrefs?.categories))arxivPrefs={categories:saved.arxivPrefs.categories.filter(x=>ARXIV_CATEGORIES.some(c=>c[0]===x))};
  arxivCache=saved.arxivCache||null;
  acceptMorningFeed(saved.arxivFeedRaw);
  if(viewMode==='arxiv')renderArxiv();
  void arxivMaybeRefresh();
});
chrome.permissions.contains({origins:[ARXIV_ORIGIN]}).then(granted=>{arxivAccess=granted;if(viewMode==='arxiv')renderArxiv()});
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.arxivFeedRaw)acceptMorningFeed(changes.arxivFeedRaw.newValue)});
setInterval(()=>{if(new Date().getHours()>=8)void arxivMaybeRefresh()},15*60*1000);
