'use strict';
const ARXIV_CATEGORIES=[
  ['physics.optics','Optics'],['quant-ph','Quantum Physics'],['physics.app-ph','Applied Physics'],
  ['physics.atom-ph','Atomic Physics'],['physics.class-ph','Classical Physics'],
  ['physics.ins-det','Instrumentation and Detectors'],['physics.med-ph','Medical Physics'],
  ['physics.comp-ph','Computational Physics'],['cond-mat.mtrl-sci','Materials Science'],
  ['cond-mat.mes-hall','Mesoscale Physics'],['astro-ph','Astrophysics']
];
const ARXIV_ORIGIN='https://rss.arxiv.org/*';
let arxivPrefs={categories:['physics.optics','quant-ph']},arxivCache=null,arxivVisible=40,arxivRequest=null,arxivAccess=null,arxivShelf='recent';
const arxivCategoryLabel=code=>ARXIV_CATEGORIES.find(([id])=>id===code)?.[1]||code;
function arxivSourceTags(item){
  const matched=(item.savedSubjects||arxivPrefs.categories).filter(selected=>item.categories?.some(code=>code===selected||selected==='astro-ph'&&code.startsWith('astro-ph.')));
  const codes=matched.length?matched:(item.categories||[]).slice(0,1);
  return codes.map(code=>'<span class="arxiv-tag" title="'+esc(code)+'">'+esc(arxivCategoryLabel(code))+'</span>').join('');
}
const savedArxivPapers=()=>Array.isArray(db.savedPapers)?db.savedPapers.filter(p=>p&&typeof p.id==='string'&&typeof p.title==='string'):[];
function arxivPaperMarkup(item){
  const saved=savedArxivPapers().some(p=>p.id===item.id);
  return '<article class="arxiv-paper"><button type="button" class="arxiv-star'+(saved?' is-saved':'')+'" data-arxiv-star="'+esc(item.id)+'" aria-pressed="'+saved+'" aria-label="'+(saved?'Remove from saved papers':'Save paper for later')+'" title="'+(saved?'Remove from saved':'Save for later')+'">'+(saved?'★ Saved':'☆ Save')+'</button><h3><a class="ref-link" target="_blank" rel="noopener noreferrer" href="'+esc(safeUrl(item.url))+'">'+esc(item.title)+'</a></h3><div class="arxiv-tags" aria-label="arXiv subjects">'+arxivSourceTags(item)+'</div><p>'+esc(item.abstract)+'</p></article>';
}
async function toggleSavedArxiv(id){
  const current=savedArxivPapers();
  if(current.some(p=>p.id===id))db.savedPapers=current.filter(p=>p.id!==id);
  else{
    const paper=arxivCache?.items?.find(p=>p.id===id);
    if(!paper)return;
    const savedSubjects=arxivPrefs.categories.filter(selected=>paper.categories?.some(code=>code===selected||selected==='astro-ph'&&code.startsWith('astro-ph.')));
    db.savedPapers=[...current,{...paper,savedSubjects,savedAt:new Date().toISOString()}];
  }
  await save();
}
function acceptDailyFeeds(feeds){
  const range=arxivRange(),selected=JSON.stringify(arxivPrefs.categories);
  const recent=(Array.isArray(feeds)?feeds:[]).filter(f=>f?.xml&&f.day>=range.firstDay&&f.day<=range.day&&JSON.stringify(f.categories)===selected);
  if(!recent.length)return false;
  try{
    const seen=new Set(),items=[];
    for(const feed of recent.sort((a,b)=>b.day.localeCompare(a.day))){
      for(const item of arxivItems(feed.xml))if(!seen.has(item.id)){seen.add(item.id);items.push(item)}
    }
    arxivCache={mode:'announcements',day:recent[0].day,categories:[...arxivPrefs.categories],fetchedAt:recent[0].fetchedAt,items,error:''};
    if(viewMode==='arxiv')renderArxiv();
    return true;
  }catch{return false}
}
const localDay=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function arxivRange(){
  const now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-2);
  return {day:localDay(now),firstDay:localDay(start)};
}
function arxivItems(xml){
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.querySelector('parsererror'))throw Error('arXiv returned unreadable feed data.');
  const ns='http://www.w3.org/2005/Atom',seen=new Set();
  return [...doc.getElementsByTagNameNS(ns,'entry')].map(node=>{
    const value=name=>node.getElementsByTagNameNS(ns,name)[0]?.textContent?.replace(/\s+/g,' ').trim()||'';
    const title=value('title'),summary=value('summary'),published=value('published');
    const abstract=summary.replace(/^.*?\bAbstract:\s*/i,'').trim();
    const announceType=node.getElementsByTagNameNS('http://arxiv.org/schemas/atom','announce_type')[0]?.textContent?.trim()||summary.match(/Announce Type:\s*([\w-]+)/i)?.[1]||'';
    const raw=node.getElementsByTagNameNS(ns,'id')[0]?.textContent?.trim()||'';
    const version=Number(raw.match(/v(\d+)$/)?.[1]||1);
    const id=raw.match(/(?:abs\/|arxiv\.org:)([\w.\/-]+?)(?:v\d+)?$/i)?.[1]||'';
    const alternate=[...node.getElementsByTagNameNS(ns,'link')].find(x=>x.getAttribute('rel')==='alternate')?.getAttribute('href')||'';
    const categories=[...new Set([...node.getElementsByTagNameNS(ns,'category')].map(x=>x.getAttribute('term')).filter(Boolean))];
    return {id,title,abstract,published,announcementDay:published.slice(0,10),updated:value('updated'),version,announceType,categories,url:id?'https://arxiv.org/abs/'+id:alternate};
  }).filter(item=>{
    if(!item.id||!item.title||!item.abstract||!['new','cross'].includes(item.announceType)||seen.has(item.id))return false;
    seen.add(item.id);
    return true;
  });
}
function renderArxiv(){
  const app=$('#app');if(!app)return;
  const range=arxivRange(),recent=(arxivCache?.items||[]).filter(p=>p.announcementDay>=range.firstDay&&p.announcementDay<=range.day),items=arxivShelf==='saved'?[...savedArxivPapers()].sort((a,b)=>String(b.savedAt||'').localeCompare(String(a.savedAt||''))):recent;
  const selected=arxivPrefs.categories.map(c=>ARXIV_CATEGORIES.find(x=>x[0]===c)?.[1]||c).join(', ');
  const updated=arxivCache?.fetchedAt?new Date(arxivCache.fetchedAt).toLocaleString():'Not yet fetched';
  const groups={};for(const item of items.slice(0,arxivVisible)){const day=item.announcementDay;(groups[day]??=[]).push(item)}
  app.innerHTML=`<div class="overline">RECENT PAPERS</div><div class="title-row"><div><h1>Today in arXiv</h1><p>${arxivShelf==='saved'?'Saved for later · '+savedArxivPapers().length+' papers':'Announced in the last three calendar days · '+esc(selected)}</p><p class="muted">Last fetched: ${esc(updated)}${arxivCache?.error?' · '+esc(arxivCache.error):''}</p></div><button class="secondary" id="refreshArxiv" ${arxivRequest||arxivAccess===false?'disabled':''}>${arxivRequest?'Refreshing…':'Refresh'}</button></div><div class="arxiv-tabs" role="tablist" aria-label="Paper views"><button type="button" role="tab" id="arxivRecentTab" aria-selected="${arxivShelf==='recent'}" class="${arxivShelf==='recent'?'active':''}">Recent</button><button type="button" role="tab" id="arxivSavedTab" aria-selected="${arxivShelf==='saved'}" class="${arxivShelf==='saved'?'active':''}">Saved (${savedArxivPapers().length})</button></div>${arxivShelf==='recent'&&arxivAccess===false?'<div class="panel"><p>Allow this extension to read the public arXiv feed. Chrome will ask once for access to rss.arxiv.org.</p><button class="primary" id="enableArxiv">Enable arXiv access</button></div>':''}${items.length?Object.entries(groups).sort(([a],[b])=>b.localeCompare(a)).map(([day,group])=>`<h2 class="arxiv-date">${esc(new Date(day+'T12:00:00').toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}))}</h2><section class="panel">${group.map(arxivPaperMarkup).join('')}</section>`).join(''):arxivShelf==='saved'?'<div class="panel empty">No saved papers yet. Use the star on a paper to keep it here.</div>':'<div class="panel empty">No cached papers for these dates. Refresh to fetch the latest feed.</div>'}${items.length>arxivVisible?`<button class="secondary" id="arxivMore">Load more</button>`:''}${items.length>=200?'<p class="muted">Load more to see the remaining results.</p>':''}`;
  app.querySelector('#arxivRecentTab').onclick=()=>{arxivShelf='recent';arxivVisible=40;renderArxiv()};
  app.querySelector('#arxivSavedTab').onclick=()=>{arxivShelf='saved';arxivVisible=40;renderArxiv()};
  app.querySelectorAll('[data-arxiv-star]').forEach(button=>button.onclick=()=>void toggleSavedArxiv(button.dataset.arxivStar).catch(error=>alert(error.message)));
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
      const feeds=(await chrome.storage.local.get('arxivDailyFeeds')).arxivDailyFeeds;
      if(!acceptDailyFeeds(feeds))throw Error('No current arXiv announcements were returned. Try Refresh.');
    }catch(error){arxivCache={...(arxivCache||{}),error:error.message||'Could not fetch arXiv. Try Refresh.'}}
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
chrome.storage.local.get(['arxivPrefs','arxivDailyFeeds']).then(saved=>{
  if(Array.isArray(saved.arxivPrefs?.categories))arxivPrefs={categories:saved.arxivPrefs.categories.filter(x=>ARXIV_CATEGORIES.some(c=>c[0]===x))};
  acceptDailyFeeds(saved.arxivDailyFeeds);
  if(viewMode==='arxiv')renderArxiv();
  void arxivMaybeRefresh();
});
chrome.permissions.contains({origins:[ARXIV_ORIGIN]}).then(granted=>{arxivAccess=granted;if(viewMode==='arxiv')renderArxiv()});
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.arxivDailyFeeds)acceptDailyFeeds(changes.arxivDailyFeeds.newValue)});
setInterval(()=>{if(new Date().getHours()>=8)void arxivMaybeRefresh()},15*60*1000);
