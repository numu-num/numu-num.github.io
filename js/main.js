// renders the content from content.js and runs the page's interactions
{
// projects without a clip yet show a still picture (also used in the big view)
const still0='media/coming-soon.svg';
// projects and 3d only draw their full cards once the vault is unlocked (see js/vault.js);
// until then renderLocked() shows unnamed placeholders (and a password box when there is locked content)
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
function renderWork(){
const projects=SITE.projects;
const poster=v=>v.replace(/\.mp4$/,'-poster.jpg');
const grid=document.getElementById('grid'),band=document.getElementById('band');
const frame=(i,html)=>`<div class="frame"><div class="slot"><span>[${i}]</span>${i===projects.length-1?'<b>top</b>':''}${i===0?'<b class="bot">bottom</b>':''}</div>${html}</div>`;
grid.innerHTML=VAULT.swap(projects.map((p,i)=>[p,i]).reverse().map(([{id:k,title,description:d,info:tags,video:v,tab,kind},i])=>{const t=title??'<span class="tbd">name = null</span><span class="cursor" aria-hidden="true"></span>';return frame(i,`<article class="card" tabindex="0" data-k="${k}"><div class="tabbar"><span class="tab"><i class="ico"></i>${tab}<b>&times;</b></span><span class="tbar-r">&#8942;</span></div><div class="toolbar" role="tablist"><button type="button" data-t="play" title="play the clip">&#9654; Play</button><button type="button" data-t="details" aria-pressed="true">Details</button><button type="button" data-t="content" aria-pressed="false">Content</button></div><div class="thumb" role="button" aria-label="view ${tab}">${v?`<img class="blur" src="${poster(v)}" alt="" loading="lazy">`:`<img src="${still0}" alt="${k}: coming soon" loading="lazy">`}<span class="lbl">[ view ]</span><em>${kind}</em></div><div class="namebar"><i class="ico"></i><h3>${t}</h3></div><div class="pane" data-pane="details"><div class="cat">Description</div><p>${d}</p><div class="cat">Info</div><div class="props">${tags.map(([a,b])=>`<span>${a}</span><span><i>${b}</i></span>`).join('')}</div></div><div class="pane" data-pane="content" hidden></div></article>`)}).join(''));
// clicking a preview opens the project in the same dimmed viewer as the 3d tab: clip on top, details below
const viewProject=c=>{const k=c.dataset.k,p=projects.find(x=>x.id===k),th=c.querySelector('.thumb');
  const d=c.cloneNode(true);d.className='card info';d.removeAttribute('tabindex');d.querySelectorAll('.thumb,.toolbar,.tabbar,[data-pane=content]').forEach(x=>x.remove());d.querySelector('[data-pane=details]').hidden=false;
  openViewer({title:p.tab,code:'stack['+projects.indexOf(p)+']',wide:true,from:th,kind:'proj',
    html:`<div class="pv">${p.video?`<video src="${p.video}" poster="${poster(p.video)}" muted loop playsinline autoplay></video>`:`<img src="${still0}" alt="${k}: coming soon">`}</div>${d.outerHTML}`})};
grid.addEventListener('click',e=>{const t=e.target.closest('.thumb');if(t)viewProject(t.closest('.card'))});
// Unreal-style toolbar: Play opens the clip, Details shows the description, Content lists the project's assets (its 3d work)
grid.addEventListener('click',e=>{const b=e.target.closest('.toolbar button');if(!b)return;const c=b.closest('.card'),k=c.dataset.k;
  if(b.dataset.t==='play')return viewProject(c);
  c.querySelectorAll('.toolbar button[data-t]:not([data-t=play])').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const show=c.querySelector(`[data-pane=${b.dataset.t}]`),hide=c.querySelector(`[data-pane]:not([data-pane=${b.dataset.t}])`);
  if(b.dataset.t==='content'&&!show.innerHTML){const own=SITE.threeD.map((p,i)=>[p,i]).filter(([p])=>p.project===k),p=projects.find(x=>x.id===k);
    show.innerHTML=VAULT.swap(`<div class="cat">Content Browser <small>/Game/${p.tab}/</small></div><div class="assets">${p.video?`<button type="button" class="asset" data-a="clip"><img src="${poster(p.video)}" alt=""><span>clip.mp4</span><em>Media</em></button>`:''}${own.map(([a,i])=>`<button type="button" class="asset" data-a="${i}"><img src="${(a.spin?poster(a.spin):a.video?poster(a.video):a.image)}" alt=""><span>${a.title}</span><em>${a.category}</em></button>`).join('')}${(p.assets||[]).map((a,i)=>`<button type="button" class="asset" data-a="x${i}"><img src="${a.src}" alt=""><span>${a.title}</span><em>${a.kind}</em></button>`).join('')}${!p.video&&!own.length&&!p.assets?'<p class="empty">no assets yet</p>':''}</div>`)}
  hide.hidden=true;show.hidden=false;if(!calm&&show.animate)show.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)'});
});
grid.addEventListener('click',e=>{const a=e.target.closest('.asset');if(!a)return;const c=a.closest('.card');
  if(a.dataset.a==='clip')return viewProject(c);
  // a still picture from the project's own assets list
  if(a.dataset.a[0]==='x'){const s=projects.find(x=>x.id===c.dataset.k).assets[+a.dataset.a.slice(1)];
    return openViewer({title:s.title,code:s.kind,wide:true,from:a,kind:'img',html:`<div class="pv"><img src="${s.src}" alt="${s.title}"></div>`})}
  const p=pieces[+a.dataset.a];gallery.querySelector(`.peek[data-i="${a.dataset.a}"]`)?.click();});
grid.addEventListener('keydown',e=>{const c=e.target.closest('.card');if(c&&e.target===c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();viewProject(c)}});

// 3d gallery: pieces with a category; replace the art with renders later
const cats=['sculpting','geometry nodes','textures','animation'];
const pieceArt={
  'sculpting':`<svg viewBox="0 0 160 120"><g fill="none" stroke="var(--a3)" stroke-width="1">${[0,1,2,3,4,5,6].map(i=>`<ellipse cx="80" cy="62" rx="${44-i*2}" ry="${40-i*5.5}" opacity="${.35+i*.09}"/>`).join('')}${[0,1,2,3,4,5].map(i=>`<path d="M${44+i*14} 30 Q${80} ${62} ${44+i*14} 96" stroke="var(--h2)" opacity=".5"/>`).join('')}</g></svg>`,
  'geometry nodes':`<svg viewBox="0 0 160 120"><g fill="none" stroke-width="1.4"><path d="M44 34 C70 34 66 60 92 60" stroke="var(--h2)"/><path d="M44 84 C70 84 66 64 92 64" stroke="var(--h3)"/><path d="M124 62 C134 62 136 50 146 50" stroke="var(--a3)"/></g>${[[14,24,'var(--a4)'],[14,74,'var(--b4)'],[92,48,'var(--a4)']].map(([x,y,c])=>`<rect x="${x}" y="${y}" width="32" height="24" rx="3" fill="var(--panel)" stroke="${c}"/><rect x="${x}" y="${y}" width="32" height="6" rx="2" fill="${c}"/>`).join('')}</svg>`,
  'textures':`<svg viewBox="0 0 160 120">${Array.from({length:48},(_,i)=>{const x=i%8,y=(i/8)|0;return `<rect x="${x*20}" y="${y*20}" width="20" height="20" fill="${['var(--a6)','var(--a5)','var(--b5)','var(--c5)','var(--a4)'][(x*7+y*3+(x*y)%5)%5]}"/>`}).join('')}</svg>`,
  'animation':`<svg viewBox="0 0 160 120"><g stroke="var(--a5)">${[0,1,2,3,4,5,6,7].map(i=>`<path d="M${10+i*20} 10v100"/>`).join('')}</g><path d="M10 90 C40 90 40 30 70 30 S100 80 120 70 140 40 150 40" fill="none" stroke="var(--h2)" stroke-width="1.6"/>${[[10,90],[70,30],[120,70],[150,40]].map(([x,y])=>`<rect x="${x-3}" y="${y-3}" width="6" height="6" transform="rotate(45 ${x} ${y})" fill="var(--a2)"/>`).join('')}</svg>`
};
const pieces=SITE.threeD;
// small "zoom in" used when something appears (filtered pieces, viewport/nodes switch)
const pop=el=>{if(!calm&&el.animate)el.animate([{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.16,1,.3,1)'})};
const filters=document.getElementById('filters'),gallery=document.getElementById('gallery');
const usedCats=cats.filter(c=>pieces.some(p=>p.category===c));
// two filter rows: by category and by tool; a piece shows when it matches both
const toolNames={blender:'Blender'};
// icon next to each tool name in the dropdown: '*' for any, the app's logo otherwise
const toolIcon=t=>t==='all'?'<i class="fs-ic star">*</i>':t==='blender'?'<img class="fs-ic" src="media/blender.svg" alt="" width="14" height="14">':'<i class="fs-ic"></i>';
const usedTools=[...new Set(pieces.map(p=>p.tool).filter(Boolean))];
const fbtn=(k,v,label,n)=>`<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${v==='all'}">${label}<b>${n}</b></button>`;
filters.innerHTML=`<div class="frow" role="group" aria-label="category">${['all',...usedCats].map(c=>fbtn('c',c,c,c==='all'?pieces.length:pieces.filter(p=>p.category===c).length)).join('')}</div>`+
  `<div class="fsel" id="toolsel"><button type="button" class="fs-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="filter by tool"></button><ul class="fs-list" role="listbox" hidden>${['all',...usedTools].map(t=>`<li role="option" tabindex="-1" data-v="${t}" aria-selected="${t==='all'}">${toolIcon(t)}<span>${t==='all'?'any':(toolNames[t]||t)}</span><b>${t==='all'?pieces.length:pieces.filter(p=>p.tool===t).length}</b></li>`).join('')}</ul></div>`;
const nodeImg=(src,t)=>`<a class="nodes" href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="${t}: node graph" loading="lazy"></a>`;
// 3D models start as a looping turntable video (cheap). Touching one swaps in the real, rotatable model.
const mv=(model,t,orbit,env,spin)=>spin
  ?`<div class="mv spin" tabindex="0" role="button" aria-label="${t}: rotate the 3D model" data-model="${model}" data-orbit="${orbit||''}" data-env="${env||''}" data-alt="${t}"><video src="${spin}" poster="${poster(spin)}" muted loop autoplay playsinline aria-hidden="true"></video></div>`
  :`<model-viewer class="mv" src="${model}" alt="${t}" camera-controls interaction-prompt="none" exposure="${env?1:0.9}" loading="lazy"${orbit?` camera-orbit="${orbit}"`:''}${env?` environment-image="${env}"`:''}></model-viewer>`;
// solid / mesh switch for 3D models (only shown in the viewer)
const modeToggle='<div class="vt mode" role="group" aria-label="display"><button type="button" aria-pressed="true">solid</button><button type="button" aria-pressed="false">mesh</button></div>';
const imgLink=(image,t)=>`<a class="img" href="${image}" target="_blank" rel="noopener"><img src="${image}" alt="${t}" loading="lazy"></a>`;
const pieceMedia=({title:t,category:c,image,model,orbit,env,spin,nodes,video})=>
  image&&model?`<div class="split"><div class="part">${imgLink(image,t+': texture')}<span class="hint">2d texture</span></div><div class="part">${mv(model,t+': applied to a model',orbit,env,spin)}${spin?modeToggle:''}<span class="hint">3d · ${spin?'hover, then drag to rotate':'drag to rotate'}</span></div></div>`
  :model?`${mv(model,t,orbit,env,spin)}${spin?modeToggle:''}<span class="hint">${spin?'hover, then drag to rotate':'drag to rotate'}</span>`
  :video&&nodes?`<div class="views"><video src="${video}" poster="${poster(video)}" muted loop autoplay playsinline aria-label="${t}"></video>${nodeImg(nodes,t).replace('<a ','<a hidden ')}</div><div class="vt" role="group" aria-label="view"><button type="button" aria-pressed="true">viewport</button><button type="button" aria-pressed="false">nodes</button></div>`
  :video?`<video src="${video}" poster="${poster(video)}" muted loop autoplay playsinline aria-label="${t}"></video>`
  :nodes?`${nodeImg(nodes,t)}<span class="hint">click to open full size</span>`
  :image?`${imgLink(image,t)}<span class="hint">click to open full size</span>`:(pieceArt[c]||'');
const tools={blender:'<span class="tool" title="made in Blender"><img src="media/blender.svg" alt="made in Blender" width="16" height="16"></span>'};
// each piece gets an index inside its category, written like an array access: sculpting[0]
const camel=c=>c.replace(/ (\w)/g,(_,x)=>x.toUpperCase());
const seen={};pieces.forEach(p=>p.idx=seen[p.category]=(seen[p.category]??-1)+1);
const projTag=id=>{const pr=projects.find(x=>x.id===id);return pr?`<a class="ptag" href="#proj-${id}" data-proj="${id}">${pr.title??'null'}</a>`:''};
// in the grid every piece is just a blurred still with "view" on it (nothing plays, nothing 3D loads);
// clicking opens the real thing in a big viewer
const still=({spin,video,image,nodes})=>spin?poster(spin):video?poster(video):image||nodes;
const peek=p=>`<button type="button" class="peek" data-i="${pieces.indexOf(p)}" aria-label="view ${p.title}">${p.image&&p.model&&p.spin?`<span class="two"><img src="${p.image}" alt="" loading="lazy"><img src="${poster(p.spin)}" alt="" loading="lazy"></span>`:still(p)?`<img src="${still(p)}" alt="" loading="lazy">`:(pieceArt[p.category]||'')}<span class="lbl">[ view ]</span></button>`;
gallery.innerHTML=VAULT.swap(pieces.map(p=>`<figure class="piece${p.wide?' wide':''}" data-c="${p.category}"><div class="pm">${peek(p)}${tools[p.tool]||''}</div><figcaption><span class="pt">${p.title}</span><span class="meta"><code>${camel(p.category)}[${p.idx}]</code>${projTag(p.project)}</span></figcaption></figure>`).join(''));
grid.querySelectorAll('.card').forEach(c=>c.closest('.frame').id='proj-'+c.dataset.k);
gallery.addEventListener('click',e=>{const a=e.target.closest('.ptag');if(!a)return;e.preventDefault();const f=document.getElementById('proj-'+a.dataset.proj);
  f.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});history.replaceState(null,'','#proj-'+a.dataset.proj);
  f.classList.remove('ping');void f.offsetWidth;f.classList.add('ping')});
document.addEventListener('click',e=>{const b=e.target.closest('.vt:not(.mode) button');if(!b)return;const f=b.closest('.piece'),i=[...b.parentNode.children].indexOf(b);
  b.parentNode.querySelectorAll('button').forEach((x,j)=>x.setAttribute('aria-pressed',j===i));const [v,n]=f.querySelector('.views').children;v.hidden=i!==0;n.hidden=i!==1;pop(i?n:v);i?v.pause():v.play()});
const fsel={c:'all',t:'all'};
const applyFilters=()=>{
  let k=0;gallery.querySelectorAll('.piece').forEach(p=>{const pc=pieces[+p.querySelector('.peek').dataset.i];
    const was=p.hidden;p.hidden=!((fsel.c==='all'||pc.category===fsel.c)&&(fsel.t==='all'||pc.tool===fsel.t));
    if(!p.hidden&&!calm&&p.animate)p.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:380,delay:(k++)*50,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})});
  gallery.querySelector('.none')?.remove();
  if(![...gallery.querySelectorAll('.piece')].some(p=>!p.hidden))gallery.insertAdjacentHTML('beforeend','<p class="none">no pieces match these filters yet</p>');
};
filters.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  fsel[b.dataset.k]=b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));applyFilters()});
// custom dropdown (a plain <select> can't show icons): button + list, opens/closes with a small zoom
{
  const box=document.getElementById('toolsel'),btn=box.querySelector('.fs-btn'),list=box.querySelector('.fs-list');
  const label=()=>{const o=list.querySelector('[aria-selected=true]');btn.innerHTML=o.innerHTML.replace(/<b>.*<\/b>/,'')+'<i class="fs-caret"></i>'};
  const open=on=>{btn.setAttribute('aria-expanded',on);if(on){list.hidden=false;(list.querySelector('[aria-selected=true]')).focus();if(!calm)list.animate([{opacity:0,transform:'translateY(-4px) scale(.96)'},{opacity:1,transform:'none'}],{duration:180,easing:'cubic-bezier(.16,1,.3,1)'})}
    else if(!list.hidden){const done=()=>list.hidden=true;calm?done():list.animate([{opacity:1},{opacity:0,transform:'translateY(-4px) scale(.96)'}],{duration:120}).finished.then(done)}};
  const pick=o=>{list.querySelectorAll('li').forEach(x=>x.setAttribute('aria-selected',x===o));fsel.t=o.dataset.v;label();open(false);btn.focus();applyFilters()};
  btn.addEventListener('click',()=>open(list.hidden));
  list.addEventListener('click',e=>{const o=e.target.closest('li');if(o)pick(o)});
  list.addEventListener('keydown',e=>{const items=[...list.children],i=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();items[(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus()}
    else if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(items[i])}else if(e.key==='Escape'){open(false);btn.focus()}});
  addEventListener('click',e=>{if(!box.contains(e.target))open(false)});
  label();
}

// the viewer: a big window over the page, which is dimmed behind it
let openViewer;
{
  const lb=document.createElement('dialog');lb.className='lb';lb.setAttribute('aria-label','3d viewer');
  lb.innerHTML='<div class="lbbar"><span class="pt"></span><code></code><button type="button" class="x" aria-label="close">&times;</button></div><figure class="piece"><div class="pm"></div></figure>';
  document.body.append(lb);
  const pm=lb.querySelector('.pm');
  // opens the viewer with any content; used by the 3d tab and the projects
  openViewer=({title,code,html,wide,from,kind})=>{
    lb.classList.toggle('wide',!!wide);lb.dataset.kind=kind||'';lb.querySelector('.pt').innerHTML=title;lb.querySelector('code').textContent=code||'';
    pm.innerHTML=VAULT.swap(html);
    document.documentElement.classList.add('viewing');src=from;lb.showModal();morph(true);
    // every video starts from the beginning each time the viewer opens
    pm.querySelectorAll('video').forEach(v=>{v.currentTime=0;if(!v.closest('[hidden]'))v.play().catch(()=>{})});
    if(pm.querySelector('model-viewer'))loadLib();
    const opened=performance.now();
    pm.querySelectorAll('.mv.spin').forEach(x=>{wake(x);
      // the model takes over once the pointer moves over the video (not just because the viewer opened under it)
      x.addEventListener('pointermove',()=>{if(performance.now()-opened>900)show(x)});
      x.addEventListener('pointerdown',()=>show(x));x.addEventListener('keydown',e=>{if(e.key==='Enter')show(x)})});
  };
  gallery.addEventListener('click',e=>{const b=e.target.closest('.peek');if(!b)return;const p=pieces[+b.dataset.i];
    openViewer({title:p.title,code:`${camel(p.category)}[${p.idx}]`,wide:p.wide,from:b,kind:'3d',
      html:pieceMedia(p).replace(/hover, then drag to rotate/g,'drag to rotate')+(tools[p.tool]||'')});
  });
  // open/close animation: the viewer grows out of the card you clicked and shrinks back into it
  let src=null,busy=false;
  const morph=opening=>{
    if(calm||!lb.animate)return Promise.resolve();
    const a=src.getBoundingClientRect(),d=lb.getBoundingClientRect();
    const on=a.bottom>0&&a.top<innerHeight; // card still on screen? otherwise just zoom
    const from=on?`translate(${a.left+a.width/2-(d.left+d.width/2)}px,${a.top+a.height/2-(d.top+d.height/2)}px) scale(${a.width/d.width},${a.height/d.height})`:'scale(.9)';
    const k=[{transform:from,opacity:on?.4:0},{transform:'none',opacity:1}];
    lb.classList.toggle('closing',!opening);
    return lb.animate(opening?k:k.reverse(),{duration:opening?520:380,easing:opening?'cubic-bezier(.16,1,.3,1)':'cubic-bezier(.5,0,.75,0)'}).finished.catch(()=>{});
  };
  const shut=async()=>{if(busy||!lb.open)return;busy=true;await morph(false);lb.close();lb.classList.remove('closing');busy=false};
  lb.addEventListener('cancel',e=>{e.preventDefault();shut()}); // Escape
  lb.querySelector('.x').addEventListener('click',shut);
  lb.addEventListener('click',e=>{if(e.target===lb)shut()}); // click on the dimmed page closes it
  lb.addEventListener('close',()=>{pm.innerHTML='';document.documentElement.classList.remove('viewing')}); // stops the video and frees the model
}

['vault-proj','vault-3d'].forEach(id=>{const el=document.getElementById(id);if(el)el.innerHTML=VAULT.lockBtn()});
grid.classList.remove('locked');gallery.classList.remove('locked');
}

// locked view: placeholders, plus the password box when vault/ holds something
function renderLocked(){
  const P=SITE.projects,grid=document.getElementById('grid'),gallery=document.getElementById('gallery');
  document.getElementById('vault-proj').innerHTML=VAULT.form('project details');
  document.getElementById('vault-3d').innerHTML=VAULT.form('3d pieces');
  grid.classList.add('locked');gallery.classList.add('locked');
  grid.innerHTML=P.map((p,i)=>[p,i]).reverse().map(([p,i])=>`<div class="frame" id="proj-${p.id}"><div class="slot"><span>[${i}]</span>${i===P.length-1?'<b>top</b>':''}${i===0?'<b class="bot">bottom</b>':''}</div><article class="card sealed"><div class="tabbar"><span class="tab"><i class="ico"></i>${p.tab}<b>&times;</b></span><span class="tbar-r">&#8942;</span></div><div class="seal">${VAULT.hidden('media')}</div><div class="namebar"><i class="ico"></i><h3>${p.title??'<span class="tbd">name = null</span><span class="cursor" aria-hidden="true"></span>'}</h3></div></article></div>`).join('');
  gallery.innerHTML=SITE.threeD.map(p=>`<figure class="piece sealed"><div class="pm">${VAULT.hidden('media')}</div><figcaption><span class="pt">${p.title??'unnamed piece'}</span></figcaption></figure>`).join('');
  document.getElementById('filters').innerHTML='';
}

// about: written as a Java object
{
  const A=SITE.about,el=document.getElementById('aboutme');
  if(A&&el)el.innerHTML=`<pre class="src"><span class="kwd">Developer</span> me = <span class="kwd">new</span> Developer();\n${A.fields.map(([k,v,t])=>`me.<span class="pk">${k}</span> = ${t==='num'?`<span class="num">${v}</span>`:`<span class="st">"${v}"</span>`};`).join('\n')}</pre><p class="about-text">${A.text}</p>`;
}
// education: current courses as a small transcript table
{
  const E=SITE.education,el=document.getElementById('edu');
  if(E&&el)el.innerHTML=`<div class="edu-head"><span>${E.program}</span><span>${E.term}</span></div><table><thead><tr><th>#</th><th>course</th><th>grade</th></tr></thead><tbody>${E.courses.map((c,i)=>`<tr><td>${String(i).padStart(2,'0')}</td><td>${c.name}</td><td class="${c.grade==='null'?'na':''}">${c.grade}</td></tr>`).join('')}</tbody></table>`;
}

// attributes: a game-style character sheet, each skill a level bar out of 10
{
  const A=SITE.attributes,el=document.getElementById('sheet');
  if(A&&el){
    const total=A.stats.reduce((n,x)=>n+x.lv,0);
    el.innerHTML=`<div class="sh-head"><span class="sh-name">numnum</span><span>class: <b>${A.title}</b></span><span>lv <b>${Math.round(total/A.stats.length*10)/10}</b> avg</span><span>skill points <b>${total}</b></span></div>`+
      A.stats.map(({name,tag,lv,via,note})=>`<div class="stat" style="--lv:${lv}"><span class="st-tag">${tag}</span><span class="st-name">${name}${via?`<span class="via ${via==='education'?'edu':'self'}">${via}</span>`:''}</span><span class="st-bar" role="meter" aria-valuemin="0" aria-valuemax="10" aria-valuenow="${lv}" aria-label="${name} level">${Array.from({length:10},(_,i)=>`<i${i<lv?` class="on" style="transition-delay:${i*45}ms"`:''}></i>`).join('')}</span><span class="st-lv">LV ${lv}</span><span class="st-note">${note}</span></div>`).join('');
    // bars fill up when the sheet scrolls into view
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){el.classList.add('filled');io.disconnect()}}),{threshold:.3});io.observe(el);
  }
}

// footer links: a button per profile; ones without an address yet are greyed out
{
  const el=document.getElementById('links');
  if(el&&SITE.links)el.innerHTML=SITE.links.map(({id,name,url})=>{const ic=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${(typeof ICONS!=='undefined'?ICONS:{})[id]||''}"/></svg>`;
    return url?`<a class="lk" href="${url}" target="_blank" rel="noopener me">${ic}<span>${name}</span></a>`:`<span class="lk soon" title="${name}: coming soon">${ic}<span>${name}</span></span>`}).join('');
}

// sources: written as an imports file
document.getElementById('src').innerHTML=SITE.sources.map(({group:g,items})=>`<span class="cm">// ${g}</span>\n`+items.map(([k,v])=>`<span class="kwd">import</span> <span class="pk">${k}</span>.<span class="st">"${v}"</span>;`).join('\n')).join('\n\n');

// beliefs: each one a final constant with a short explanation
document.getElementById('axioms').innerHTML=SITE.beliefs.map(({constant:c,title:t,text:d})=>`<article class="axiom"><code><b>public static final</b> boolean <i>${c}</i> = true;</code><h3>${t}</h3><p>${d}</p></article>`).join('');

function renderDiary(){
const entries=SITE.diary;
const addr=i=>'0x'+(0x3a0+i*0x28).toString(16).toUpperCase();
const arrow='<svg viewBox="0 0 12 38" aria-hidden="true"><line x1="6" y1="0" x2="6" y2="30"/><path d="M1 29 L6 38 L11 29Z"/></svg>';
document.getElementById('entries').innerHTML=entries.map(({date:d,title:t,text:p,locked},i)=>{
  const n=entries.length-1-i, tail=i===entries.length-1;
  return `<div class="link${i?'':' first'}">${arrow}</div><article class="entry${tail?' tail':''}"><div class="data"><div class="meta"><span>@${addr(n)}</span><span class="date">${d}</span></div>${locked?VAULT.hidden('text'):`<h3>${t}</h3><p>${p}</p>`}</div><div class="next"><span>next</span><i></i><code>${tail?'null':addr(n-1)}</code></div></article>`;
}).join('');
document.getElementById('size').textContent=`→ @${addr(entries.length-1)} · size = ${entries.length}`;
}
renderDiary();
renderLocked();
// once the right password is typed (or remembered on this device): add the locked details and draw everything for real
VAULT.ready(()=>{VAULT.merge(SITE);renderWork();renderDiary()});
VAULT.auto();
}

// performance: looping preview videos only play while they're on screen
{
  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { if (!v.closest('[hidden]')) v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '100px' });
  document.querySelectorAll('.thumb video').forEach(v => vio.observe(v));
}

// turntable video -> real model on the first touch inside the viewer
let lib;
function loadLib(){ return lib ||= new Promise(r => {
    if (customElements.get('model-viewer')) return r();
    self.ModelViewerElement = { meshoptDecoderLocation: 'js/meshopt_decoder.js' };
    const sc = document.createElement('script');
    sc.type = 'module'; sc.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js';
    document.head.append(sc);
    customElements.whenDefined('model-viewer').then(r);
  }); }
// The model loads quietly (hidden) as soon as the viewer opens; the moment the pointer is over the video
// it takes the video's place at the same angle, so you can start dragging right away.
async function wake(box) {
  if (box.dataset.on) return; box.dataset.on = 1;
  await loadLib();
  const v = box.querySelector('video'), d = box.dataset;
  const m = document.createElement('model-viewer');
  Object.entries({ src: d.model, alt: d.alt, 'camera-controls': '', 'interaction-prompt': 'none',
    'camera-orbit': d.orbit || '0deg 75deg auto', exposure: d.env ? 1 : 0.9,
    ...(d.env ? { 'environment-image': d.env } : {}) }).forEach(([k, x]) => m.setAttribute(k, x));
  m.addEventListener('load', () => { box.dataset.ready = 1; box.classList.remove('loading'); if (box.dataset.want) show(box); }, { once: true });
  box.append(m);
}
// mesh view: draws the model's triangles as lines. model-viewer has no switch for this,
// so it reaches into its three.js scene and turns on wireframe for every material.
function setMesh(box, on) {
  const m = box.querySelector('model-viewer'); if (!m) return;
  const sym = Object.getOwnPropertySymbols(m).find(x => x.description === 'scene'), sc = sym && m[sym];
  if (!sc) return;
  const col = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim();
  // each mesh gets a twin material that only glows along its edges; the original is kept to switch back
  const wire = mat => { const w = mat.clone();
    ['map', 'emissiveMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap', 'envMap'].forEach(k => { if (k in w) w[k] = null; });
    w.wireframe = true; w.vertexColors = false; w.color && w.color.set('#000'); w.emissive && w.emissive.set(col); w.emissiveIntensity = 1;
    if ('envMapIntensity' in w) w.envMapIntensity = 0; w.transparent = true; w.opacity = .45; w.depthWrite = false; w.alphaTest = 0; w.side = 2;
    w.needsUpdate = true; return w; };
  sc.traverse(o => { if (!o.isMesh) return;
    if (on) { o.userData.solid = o.userData.solid || o.material; o.material = o.userData.wire = o.userData.wire || (Array.isArray(o.material) ? o.material.map(wire) : wire(o.material)); }
    else if (o.userData.solid) o.material = o.userData.solid;
  });
  box.classList.toggle('meshview', on);
  // ask model-viewer for fresh frames: new materials compile in the background, so the first frame can come out dim
  const redraw = () => { sc.isDirty = true; sc.queueRender && sc.queueRender(); };
  [0, 120, 400, 900].forEach(t => setTimeout(redraw, t));
}
document.addEventListener('click', async e => {
  const b = e.target.closest('.vt.mode button'); if (!b) return;
  const g = b.parentNode, on = b.textContent === 'mesh', box = g.parentNode.querySelector('.mv.spin');
  g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
  if (!box) return;
  if (on) { show(box); await new Promise(r => { const t = () => box.dataset.ready ? r() : setTimeout(t, 100); t(); }); }
  setMesh(box, on);
});
function show(box) {
  box.dataset.want = 1;
  if (box.classList.contains('live')) return;
  if (!box.dataset.ready) { box.classList.add('loading'); return; } // switches as soon as it has loaded
  const v = box.querySelector('video'), m = box.querySelector('model-viewer'), d = box.dataset;
  const [th = '0deg', ph = '75deg'] = d.orbit.split(' ');
  const turn = v && v.duration ? 360 * v.currentTime / v.duration : 0;
  m.cameraOrbit = `${parseFloat(th) + turn}deg ${ph} auto`; m.jumpCameraToGoal(); // same angle the video shows right now
  // keep turning like the video (8 s per turn, same direction); after a drag it picks up again 1 s after letting go
  m.resetTurntableRotation(0);
  Object.assign(m, { rotationPerSecond: '-45deg', autoRotateDelay: 0, autoRotate: true });
  if (!m.dataset.held) {
    m.dataset.held = 1;
    m.addEventListener('pointerdown', () => { m.autoRotate = false; }); // stops while the model is held
    window.addEventListener('pointerup', () => { if (!m.autoRotate && m.isConnected) Object.assign(m, { autoRotateDelay: 1000, autoRotate: true }); });
  }
  box.classList.add('live');
  setTimeout(() => v && v.pause(), 400);
}
