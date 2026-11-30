/* Shared dashboard shell for vendor portal and admin console */
(function(){
const {esc,icon}=NX;const $=s=>document.querySelector(s);
const DS=window.DASH={};
DS.route=()=>{const h=location.hash.replace(/^#\/?/,'')||'';const [p,qs]=h.split('?');const parts=p.split('/').filter(Boolean);return{name:parts[0]||'',parts,q:Object.fromEntries(new URLSearchParams(qs||''))}};
DS.shell=({brand,side,nav,user,active,content,mobile})=>`<div class="dash">
 <aside class="side ${side}" id="side"><div style="padding:4px 10px 16px;display:flex;justify-content:space-between;align-items:center;flex:none">${brand}<button class="icon-btn mob-x" id="closeSide" aria-label="Close menu" style="display:none">${icon('x')}</button></div>
  <nav class="nav" aria-label="Dashboard">${nav.map(n=>n.label?`<div class="nav-label">${esc(n.label)}</div>`:`<a href="#/${n.k}" class="${active===n.k?'active':''}">${icon(n.i)} ${esc(n.t)}${n.c?`<span class="pill-n">${n.c}</span>`:''}</a>`).join('')}</nav>
  <div style="flex:none;margin-top:auto;padding:12px 10px 0;border-top:1px solid ${side==='dark'?'#2C312F':'#E8E9E6'}">
   <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">${user.avatar}<div style="min-width:0;flex:1"><div style="font-weight:500;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(user.name)}</div><div style="font-size:12px;opacity:.6">${esc(user.role)}</div></div></div>
   <div style="display:flex;gap:6px"><a href="/" data-portal class="btn btn-sm" style="flex:1;border:1px solid ${side==='dark'?'#2C312F':'#E8E9E6'};color:inherit">${icon('store','sm')} Storefront</a><button class="btn btn-sm" id="logout" style="border:1px solid ${side==='dark'?'#2C312F':'#E8E9E6'};color:inherit;background:none" aria-label="Sign out">${icon('logout','sm')}</button></div></div>
 </aside>
 <div class="dmain"><header class="dtop"><button class="icon-btn" id="openSide" aria-label="Open menu" style="display:none">${icon('menu')}</button><div id="crumb" style="font-weight:600;font-family:Manrope;font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></div><div style="margin-left:auto;display:flex;gap:6px;align-items:center;flex:none" id="topActs"></div><button class="icon-btn" id="topLogout" aria-label="Sign out" title="Sign out">${icon('logout','sm')}</button></header>
 <main class="dcontent nx-view" id="dc">${content}</main></div>
 ${mobile?`<nav class="mobile-bar" aria-label="Quick">${mobile.map(n=>`<a href="#/${n.k}" class="${active===n.k?'active':''}">${icon(n.i)}${esc(n.t)}</a>`).join('')}</nav>`:''}
</div>`;
DS.bindShell=onLogout=>{const side=$('#side');const mq=matchMedia('(max-width:1023px)');
 const sync=()=>{$('#openSide').style.display=mq.matches?'inline-grid':'none';$('#closeSide').style.display=mq.matches?'inline-grid':'none'};sync();mq.onchange=sync;
 $('#openSide').onclick=()=>side.classList.add('open');$('#closeSide').onclick=()=>side.classList.remove('open');
 side.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>side.classList.remove('open')));
 $('#logout').onclick=onLogout;$('#topLogout').onclick=onLogout;};
document.addEventListener('nx:esc',()=>{const s=$('#side');s&&s.classList.remove('open')});
DS.head=(title,sub,actions='')=>`<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:24px"><div><h1 style="font-size:26px;font-weight:700">${esc(title)}</h1>${sub?`<p class="muted" style="margin-top:2px">${sub}</p>`:''}</div><div style="display:flex;gap:8px;flex-wrap:wrap">${actions}</div></div>`;
DS.kpi=(label,value,delta,ic)=>`<div class="card kpi"><div style="display:flex;justify-content:space-between;align-items:center"><span class="muted" style="font-size:13px">${esc(label)}</span><span class="muted">${icon(ic,'sm')}</span></div><div class="v">${value}</div>${delta?`<div class="d muted">${delta}</div>`:''}</div>`;
DS.kgrid=items=>`<div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:24px" class="stagger">${items.join('')}</div>`;
DS.panel=(title,body,action='',pad=true)=>`<section class="card" style="overflow:hidden"><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:18px 20px;border-bottom:1px solid var(--line)"><h2 style="font-size:15.5px;font-weight:700">${esc(title)}</h2>${action}</div><div style="${pad?'padding:20px':''}">${body}</div></section>`;
DS.empty=(ic,title,text,btn='')=>`<div class="empty"><div class="ei">${icon(ic)}</div><h3 style="color:var(--ink);font-size:16px">${esc(title)}</h3><p style="margin:4px 0 14px;font-size:14px">${esc(text)}</p>${btn}</div>`;
DS.search=(id,ph,val='')=>`<div style="position:relative;min-width:min(220px,100%);flex:1;max-width:340px"><span style="position:absolute;left:12px;top:11px;color:var(--muted)">${icon('search','sm')}</span><input class="input" id="${id}" placeholder="${esc(ph)}" value="${esc(val)}" style="height:38px;padding-left:36px"></div>`;
/* image upload → downscaled data URL (simulates Supabase Storage) */
DS.readImage=(file,cb)=>{if(!file)return;if(!/^image\//.test(file.type)){NX.toast('Please choose an image file.','error');return}
 const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,640/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.82))};im.src=r.result};r.readAsDataURL(file)};
/* auth card layout */
DS.authWrap=(dark,inner,aside)=>`<div style="min-height:100vh;display:grid;grid-template-columns:1fr" class="authgrid"><style>@media(min-width:960px){.authgrid{grid-template-columns:1fr 1fr!important}}</style>
 <div style="background:${dark?'#171A19':'#174B3A'};color:#E7E9E6;padding:40px;display:flex;flex-direction:column;justify-content:space-between;gap:28px;min-height:260px">${NX.logo(true)}<div style="max-width:440px">${aside}</div><p style="font-size:12.5px;opacity:.55">© 2026 Nexora · Conceptual demonstration by Evolve &amp; Attract</p></div>
 <div style="display:flex;align-items:center;justify-content:center;padding:40px 20px;background:var(--bg)"><div style="width:100%;max-width:420px" class="nx-view">${inner}</div></div></div>`;
})();
