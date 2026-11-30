/* NEXORA storefront — core, layout, home, shop, product, vendors */
(function(){
const {esc,money,icon,stars,img}=NX;
const $=s=>document.querySelector(s);
const S=window.SHOP={views:{}};

/* ---------- cart & wishlist ---------- */
S.cart={
  get(){try{return JSON.parse(NXS.getItem('nx_cart'))||[]}catch(e){return[]}},
  set(c){NXS.setItem('nx_cart',JSON.stringify(c));S.badges()},
  add(pid,qty=1,variant=null){const p=NX.product(pid);if(!p||p.stock<=0){NX.toast('This item is currently out of stock.','error');return false}
    const c=S.cart.get();const ex=c.find(i=>i.pid===pid&&i.variant===variant);const have=ex?ex.qty:0;
    if(have+qty>p.stock){NX.toast(`Only ${p.stock} available from ${(NX.vendor(p.vendorId)||{}).name||'this vendor'}.`,'error');return false}
    if(ex)ex.qty+=qty;else c.push({pid,qty,variant});S.cart.set(c);S.miniCart(p,variant);return true},
  lines(){return S.cart.get().map(i=>({...i,p:NX.product(i.pid)})).filter(i=>i.p&&NX.visibleProducts().includes(i.p))},
  count(){return S.cart.lines().reduce((a,i)=>a+i.qty,0)}
};
S.me=()=>{const id=NX.sess.get('customer');const c=id&&NX.customer(id);return c&&c.status==='active'?c:null};
S.wish={
  list(){const m=S.me();if(m)return m.wishlist;try{return JSON.parse(NXS.getItem('nx_wish'))||[]}catch(e){return[]}},
  has(pid){return S.wish.list().includes(pid)},
  toggle(pid){const m=S.me();let l=S.wish.list().slice();const on=!l.includes(pid);on?l.push(pid):l=l.filter(x=>x!==pid);
    if(m){m.wishlist=l;NX.save()}else NXS.setItem('nx_wish',JSON.stringify(l));
    S.badges();NX.toast(on?'Saved to your wishlist.':'Removed from your wishlist.');return on}
};
S.badges=()=>{
  document.querySelectorAll('[data-cart-count]').forEach(el=>{const n=S.cart.count();const prev=el.textContent;el.textContent=n;el.style.display=n?'grid':'none';if(prev!==String(n)){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}});
  document.querySelectorAll('[data-wish-count]').forEach(el=>{const n=S.wish.list().length;el.textContent=n;el.style.display=n?'grid':'none'});
};
S.miniCart=(p,variant)=>{
  document.querySelectorAll('.mini-cart').forEach(e=>e.remove());
  const d=document.createElement('div');d.className='mini-cart';d.setAttribute('role','status');
  d.innerHTML=`<div style="display:flex;align-items:center;gap:8px;font-size:13.5px;color:var(--green);font-weight:500;margin-bottom:12px">${icon('check','sm')} Added to your bag</div>
  <div style="display:flex;gap:12px;align-items:center"><img src="${esc(p.img)}" alt="" class="thumb" style="width:56px;height:68px"><div style="flex:1;min-width:0"><div style="font-weight:500;font-size:14px">${esc(p.name)}</div><div class="muted" style="font-size:12.5px">${esc(NX.vendor(p.vendorId).name)}${variant?' · '+esc(variant):''}</div><div style="font-size:14px;margin-top:2px">${money(p.price)}</div></div></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px"><a href="#/cart" class="btn btn-outline btn-sm">View bag</a><a href="#/checkout" class="btn btn-primary btn-sm">Checkout</a></div>`;
  document.body.appendChild(d);d.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>d.remove()));
  setTimeout(()=>{d.style.transition='opacity .3s';d.style.opacity='0';setTimeout(()=>d.remove(),300)},3600);
};

/* ---------- product card ---------- */
S.card=p=>{const v=NX.vendor(p.vendorId);const d=NX.disc(p);const w=S.wish.has(p.id);
  return `<article class="pcard">
   <a href="#/product/${p.id}" class="pm" aria-label="${esc(p.name)}">${img(p.img,p.name)}</a>
   ${p.stock<=0?'<span class="tagd low">Sold out</span>':d?`<span class="tagd">−${d}%</span>`:p.created>Date.now()-10*NX.DAY?'<span class="tagd low">New</span>':''}
   <button class="wish ${w?'on':''}" data-wish="${p.id}" aria-label="${w?'Remove from':'Add to'} wishlist" aria-pressed="${w}">${icon('heart','sm')}</button>
   <div class="pi"><a href="#/store/${v.id}" class="vn">${esc(v.name)}</a><a href="#/product/${p.id}" class="nm">${esc(p.name)}</a>
   <div class="pr"><b>${money(p.price)}</b>${d?`<s>${money(p.compare)}</s>`:''}</div>
   <div class="pb">${stars(p.rating)}<span class="muted" style="font-size:12.5px;margin-right:auto">(${p.reviews})</span>
   <button class="btn btn-dark add" data-add="${p.id}" ${p.stock<=0?'disabled':''} aria-label="Add ${esc(p.name)} to bag">${icon('plus','sm')}<span class="hide-xs">Add</span></button></div></div></article>`};
S.skeletons=n=>Array.from({length:n},()=>`<div><div class="sk" style="aspect-ratio:4/5;border-radius:8px"></div><div class="sk" style="height:10px;width:40%;margin-top:16px"></div><div class="sk" style="height:14px;width:80%;margin-top:10px"></div><div class="sk" style="height:14px;width:30%;margin-top:10px"></div></div>`).join('');

/* global delegated actions */
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add]');
  if(a){e.preventDefault();const p=NX.product(a.dataset.add);if(!p)return;const variant=p.variant?p.variant.options[0]:null;
    if(S.cart.add(p.id,1,variant)){a.classList.add('done');a.innerHTML=icon('check','sm')+'<span class="hide-xs">Added</span>';setTimeout(()=>{a.classList.remove('done');a.innerHTML=icon('plus','sm')+'<span class="hide-xs">Add</span>'},1600)}return}
  const w=e.target.closest('[data-wish]');
  if(w){e.preventDefault();const on=S.wish.toggle(w.dataset.wish);w.classList.toggle('on',on);w.setAttribute('aria-pressed',on);if(S.route().name==='wishlist'||S.route().name==='account')S.render();return}
});

/* ---------- layout ---------- */
S.header=()=>{const r=S.route().name;const me=S.me();
 const L=[['#/','Home','home'],['#/shop','Shop','shop'],['#/categories','Categories','categories'],['#/vendors','Featured Vendors','vendors'],['#/shop?sort=new','New Arrivals','new']];
 return `<div class="topbar">Complimentary delivery on orders over ${money(NX.db().settings.freeShipping)} · Every vendor verified by Nexora</div>
 <header class="hdr"><div class="container hdr-in">
  <button class="icon-btn only-m" id="openMenu" aria-label="Open menu">${icon('menu')}</button>
  <a href="#/" aria-label="Nexora home">${NX.logo()}</a>
  <nav class="mainnav" aria-label="Primary">${L.map(l=>`<a href="${l[0]}" class="${r===l[2]||(l[2]==='new'&&S.route().q.sort==='new')?'active':''}">${l[1]}</a>`).join('')}</nav>
  <form class="hsearch" id="hsearch" role="search">${icon('search','sm')}<input class="input" name="q" placeholder="Search products, brands and vendors" aria-label="Search" value="${esc(S.route().q.q||'')}"></form>
  <div class="hacts">
   <button class="icon-btn only-m" id="toggleSearch" aria-label="Search">${icon('search')}</button>
   <a class="icon-btn" href="#/account" aria-label="${me?'Account':'Sign in'}">${icon('user')}</a>
   <a class="icon-btn" href="#/wishlist" aria-label="Wishlist">${icon('heart')}<span class="count" data-wish-count></span></a>
   <a class="icon-btn" href="#/cart" aria-label="Shopping bag">${icon('bag')}<span class="count" data-cart-count></span></a>
  </div></div>
  <form class="msearch only-m" id="msearch" role="search" style="display:none"><input class="input" name="q" placeholder="Search Nexora" aria-label="Search"></form>
 </header>`};
S.footer=()=>`<footer class="ftr"><div class="container"><div class="fgrid">
 <div><div style="color:#fff">${NX.logo(true)}</div><p style="margin-top:16px;max-width:300px;color:#A9ADA9">A unified multi-vendor commerce ecosystem connecting independent makers with customers worldwide.</p></div>
 <div><h4>Shop</h4><a href="#/shop">All products</a><a href="#/shop?sort=new">New arrivals</a><a href="#/shop?sort=best">Best sellers</a><a href="#/categories">Categories</a></div>
 <div><h4>Account</h4><a href="#/account">My account</a><a href="#/account/orders">Order tracking</a><a href="#/wishlist">Wishlist</a><a href="#/cart">Shopping bag</a></div>
 <div><h4>Business</h4><a href="/vendor" data-portal>Sell on Nexora</a><a href="/vendor" data-portal>Vendor portal</a><a href="/admin" data-portal>Admin console</a></div>
 <div><h4>Demo access</h4><div class="demo-box">Customer <code>amelia@example.com</code><br>Vendor <code>nora@ateliernora.com</code><br>Admin <code>admin@nexora.market</code><br>Password <code>demo1234</code> · admin <code>admin1234</code><br><button id="resetDemo" style="background:none;border:0;color:#C9CCC8;text-decoration:underline;padding:0;margin-top:6px;font-size:12.5px">Reset demo data</button></div></div>
 </div><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-top:48px;padding-top:24px;border-top:1px solid var(--dark-line);font-size:12.5px;color:#8b8f8b"><span>© 2026 Nexora. A conceptual demonstration by Evolve &amp; Attract.</span><span>Payments are simulated. No real transactions are processed.</span></div></div></footer>`;
S.drawer=()=>{const o=document.createElement('div');o.className='overlay';o.style.justifyContent='flex-start';o.style.padding='0';
 o.innerHTML=`<nav class="drawer" aria-label="Mobile"><div style="display:flex;justify-content:space-between;align-items:center;padding:16px 20px;border-bottom:1px solid var(--line)">${NX.logo()}<button class="icon-btn" data-x aria-label="Close menu">${icon('x')}</button></div>
 <div style="padding:12px 12px;display:flex;flex-direction:column;font-size:16px">${[['#/','Home'],['#/shop','Shop all'],['#/categories','Categories'],['#/vendors','Featured Vendors'],['#/shop?sort=new','New Arrivals'],['#/shop?sort=best','Best Sellers'],['#/account','Account'],['#/wishlist','Wishlist'],['#/cart','Shopping bag']].map(l=>`<a href="${l[0]}" style="padding:13px 10px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between">${l[1]}${icon('right','sm')}</a>`).join('')}</div>
 <div style="margin-top:auto;padding:20px;display:grid;gap:8px"><a href="/vendor" data-portal class="btn btn-outline">Sell on Nexora</a></div></nav>`;
 const close=()=>{document.removeEventListener('nx:esc',close);o.remove()};
 document.addEventListener('nx:esc',close);
 o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-x]')||e.target.closest('a'))close()});document.body.appendChild(o);setTimeout(()=>{const x=o.querySelector('[data-x]');x&&x.focus()},40)};

/* ---------- router ---------- */
S.route=()=>{const h=location.hash.replace(/^#/,'')||'/';const [path,qs]=h.split('?');const parts=path.split('/').filter(Boolean);
 return {name:parts[0]||'home',parts,q:Object.fromEntries(new URLSearchParams(qs||''))}};
S.render=(scroll)=>{
 const r=S.route();const v=S.views[r.name]||S.views.notfound;
 $('#hdr').innerHTML=S.header();
 const m=$('#main');m.classList.remove('nx-view');void m.offsetWidth;m.innerHTML=v(r);m.classList.add('nx-view');
 S.badges();
 document.title=(S.title||'Nexora')+' — Nexora Marketplace';
 if(scroll)window.scrollTo({top:0,behavior:'instant'});
 S.after&&S.after(r);S.after=null;
 const hs=$('#hsearch'),ms=$('#msearch');[hs,ms].forEach(f=>f&&(f.onsubmit=e=>{e.preventDefault();location.hash='#/shop?q='+encodeURIComponent(f.q.value.trim())}));
 $('#openMenu').onclick=S.drawer;$('#toggleSearch').onclick=()=>{ms.style.display=ms.style.display==='none'?'block':'none';ms.q.focus()};
};
window.addEventListener('hashchange',()=>S.render(true));
document.addEventListener('nx:sync',()=>S.render(false));

/* ---------- HOME ---------- */
S.views.home=()=>{S.title='Curated independent commerce';const db=NX.db();const vis=NX.visibleProducts();
 const feat=[...vis].sort((a,b)=>b.rating*b.reviews-a.rating*a.reviews).slice(0,8);
 const roots=db.categories.filter(c=>!c.parent);
 const vend=db.vendors.filter(v=>v.status==='approved').slice(0,4);
 const newest=[...vis].sort((a,b)=>b.created-a.created).slice(0,4);
 return `<section class="hero"><div class="hero-copy stagger">
   <span class="eyebrow">Winter Edit · ${vend.length+' independent vendors'}</span>
   <h1>Independent makers. <em>One trusted</em> marketplace.</h1>
   <p>Discover considered goods from verified studios and brands around the world, with a single bag, one checkout and delivery tracked from every vendor.</p>
   <div style="display:flex;gap:12px;margin-top:32px;flex-wrap:wrap"><a href="#/shop" class="btn btn-primary" style="height:50px;padding:0 28px">Shop the collection ${icon('arrow','sm')}</a><a href="#/vendors" class="btn btn-outline" style="height:50px;padding:0 24px">Meet the vendors</a></div>
   <div class="hero-stats"><div><b>${db.vendors.filter(v=>v.status==='approved').length*48}+</b><span>curated products</span></div><div><b>4.8/5</b><span>average vendor rating</span></div><div><b>32</b><span>countries served</span></div></div>
  </div>${img(NX.IMG.hero,'Curated still life of products from Nexora vendors','hero-img')}</section>

 <section class="sec"><div class="container"><div class="sec-h"><div><span class="eyebrow">Browse</span><h2>Shop by category</h2></div><a href="#/categories" class="link-arrow">All categories ${icon('arrow','sm')}</a></div>
  <div class="cats stagger">${roots.map(c=>`<a class="cat" href="#/shop?cat=${c.id}">${img(c.img,c.name)}<div class="t">${esc(c.name)}<small>${vis.filter(p=>NX.rootCat(p.cat)===c.id).length}</small></div></a>`).join('')}</div></div></section>

 <section class="sec" style="padding-top:0"><div class="container"><div class="sec-h"><div><span class="eyebrow">Most loved</span><h2>Featured products</h2></div><a href="#/shop" class="link-arrow">Shop all ${icon('arrow','sm')}</a></div>
  <div class="pgrid g4">${feat.map(S.card).join('')}</div></div></section>

 <section class="sec band"><div class="container"><div class="sec-h"><div><span class="eyebrow" style="color:#9aa69a">The makers</span><h2>Featured vendors</h2></div><a href="#/vendors" class="link-arrow" style="color:#fff">All vendors ${icon('arrow','sm')}</a></div>
  <div class="vgrid stagger">${vend.map(v=>S.vendorCard(v,true)).join('')}</div></div></section>

 <section class="sec"><div class="container"><div class="sec-h"><div><span class="eyebrow">Just landed</span><h2>New arrivals</h2></div><a href="#/shop?sort=new" class="link-arrow">See what's new ${icon('arrow','sm')}</a></div>
  <div class="pgrid g4">${newest.map(S.card).join('')}</div></div></section>

 <section style="border-top:1px solid var(--line);padding:48px 0"><div class="container trust">
  ${[['shield','Verified vendors','Every store is reviewed and approved by Nexora.'],['truck','Tracked delivery','Follow each vendor shipment from one order page.'],['lock','Protected checkout','Secure payments with buyer protection.'],['refresh','30-day returns','Simple returns, handled for you.']].map(t=>`<div><span style="color:var(--green)">${icon(t[0],'lg')}</span><div><b>${t[1]}</b><span>${t[2]}</span></div></div>`).join('')}
 </div></section>`};

S.vendorCard=(v,dark)=>{const n=NX.visibleProducts().filter(p=>p.vendorId===v.id).length;
 return `<div class="card vcard" style="${dark?'background:#202423;border-color:#2C312F;color:#E7E9E6':''}">
  <div style="display:flex;align-items:center;gap:14px">${NX.vlogo(v,48)}<div><div style="font-weight:600;font-family:Manrope;font-size:16px">${esc(v.name)}</div><div style="font-size:12.5px;opacity:.65">${esc(v.city)}</div></div></div>
  <p style="${dark?'color:#B7BBB7':''}">${esc(v.desc)}</p>
  <div class="vmeta" style="${dark?'color:#A9ADA9':''}"><span>${n} products</span><span style="display:inline-flex;align-items:center;gap:4px"><svg class="ico sm" viewBox="0 0 24 24" style="fill:${dark?'#87977A':'#174B3A'};stroke:none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>${v.rating.toFixed(1)}</span></div>
  <a href="#/store/${v.id}" class="btn ${dark?'btn-outline':'btn-outline'} btn-sm" style="${dark?'color:#fff;border-color:#3a403d':''}">View store</a></div>`};

/* ---------- CATEGORIES ---------- */
S.views.categories=()=>{S.title='Categories';const db=NX.db();const vis=NX.visibleProducts();
 return `<div class="container sec"><span class="eyebrow">Browse</span><h1 style="font-size:40px;font-weight:700;margin:8px 0 36px">All categories</h1>
 <div class="cats stagger" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">${db.categories.filter(c=>!c.parent).map(c=>{const subs=db.categories.filter(s=>s.parent===c.id);
  return `<a class="cat" href="#/shop?cat=${c.id}">${img(c.img,c.name)}<div class="t" style="flex-direction:column;align-items:flex-start;gap:2px">${esc(c.name)}<small>${vis.filter(p=>NX.rootCat(p.cat)===c.id).length} products${subs.length?' · '+subs.map(s=>esc(s.name)).join(', '):''}</small></div></a>`}).join('')}</div></div>`};

/* ---------- SHOP ---------- */
S.views.shop=r=>{const q=r.q;const db=NX.db();S.title=q.q?`Search: ${q.q}`:'Shop';
 const roots=db.categories.filter(c=>!c.parent);const vis=NX.visibleProducts();
 const head=q.q?`Results for “${esc(q.q)}”`:q.cat?esc(NX.catName(q.cat)):q.sort==='new'?'New arrivals':q.sort==='best'?'Best sellers':q.vendor?esc((NX.vendor(q.vendor)||{}).name||'Store'):'All products';
 S.after=()=>{S.applyShop()};
 const fopt=(k,v,label,n)=>`<button class="fopt ${(q[k]||'')===v?'active':''}" data-f="${k}" data-v="${v}">${label}<small>${n}</small></button>`;
 return `<div class="container" style="padding-top:36px;padding-bottom:80px">
  <nav class="muted" style="font-size:13px;margin-bottom:12px"><a href="#/">Home</a> / Shop</nav>
  <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:28px"><h1 style="font-size:clamp(28px,3.4vw,40px);font-weight:700">${head}</h1>
  <div style="display:flex;gap:10px;align-items:center"><button class="btn btn-outline btn-sm only-m" id="showF">${icon('filter','sm')} Filters</button><label class="muted" for="sort" style="font-size:13.5px">Sort</label><select class="select" id="sort" style="height:38px;width:auto"><option value="featured">Featured</option><option value="new">Newest</option><option value="best">Best selling</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option><option value="rating">Top rated</option></select></div></div>
  <div class="shop-l"><aside class="filters" id="filters">
   <div class="grp"><h4>Search</h4><input class="input" id="fq" placeholder="Refine results" value="${esc(q.q||'')}" style="height:40px"></div>
   <div class="grp"><h4>Category</h4>${fopt('cat','','All',vis.length)}${roots.map(c=>fopt('cat',c.id,esc(c.name),vis.filter(p=>NX.rootCat(p.cat)===c.id).length)).join('')}</div>
   <div class="grp"><h4>Price</h4><div style="display:flex;gap:8px;align-items:center"><input class="input" id="pmin" type="number" min="0" placeholder="Min" value="${esc(q.min||'')}" style="height:40px"><span class="muted">–</span><input class="input" id="pmax" type="number" min="0" placeholder="Max" value="${esc(q.max||'')}" style="height:40px"></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">${[[0,100],[100,250],[250,0]].map(([a,b])=>`<button class="chip" data-price="${a}-${b}">${b?money(a)+'–'+money(b):money(a)+'+'}</button>`).join('')}</div></div>
   <div class="grp"><h4>Vendor</h4>${fopt('vendor','','All vendors','')}${db.vendors.filter(v=>v.status==='approved').map(v=>fopt('vendor',v.id,esc(v.name),vis.filter(p=>p.vendorId===v.id).length)).join('')}</div>
   <div class="grp"><label class="check"><input type="checkbox" id="fsale" ${q.sale?'checked':''}> On sale</label><label class="check" style="margin-top:10px"><input type="checkbox" id="fstock" ${q.stock?'checked':''}> In stock only</label></div>
  </aside>
  <div><div id="activeF" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px"></div><p class="muted" id="rcount" style="font-size:13.5px;margin-bottom:18px" aria-live="polite"></p><div class="pgrid" id="grid">${S.skeletons(6)}</div></div></div></div>`};
S.applyShop=()=>{const r=S.route();const q=r.q;const sort=$('#sort');sort.value=q.sort||'featured';
 const setQ=(k,v)=>{const n={...S.route().q};if(v===''||v==null)delete n[k];else n[k]=v;history.replaceState(null,'','#/shop'+(Object.keys(n).length?'?'+new URLSearchParams(n):''));S.applyShop()};
 const f=$('#filters');
 if(!f.dataset.bound){f.dataset.bound=1;
  f.addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b){f.querySelectorAll(`[data-f="${b.dataset.f}"]`).forEach(x=>x.classList.toggle('active',x===b));setQ(b.dataset.f,b.dataset.v);if(window.innerWidth<1024)f.style.display='none';return}
   const c=e.target.closest('[data-price]');if(c){const [a,bb]=c.dataset.price.split('-');$('#pmin').value=a||'';$('#pmax').value=+bb?bb:'';const n={...S.route().q,min:a};if(+bb)n.max=bb;else delete n.max;if(!+a)delete n.min;history.replaceState(null,'','#/shop?'+new URLSearchParams(n));S.applyShop()}});
  let t;$('#fq').addEventListener('input',e=>{clearTimeout(t);t=setTimeout(()=>setQ('q',e.target.value.trim()),300)});
  $('#pmin').addEventListener('change',e=>setQ('min',e.target.value));$('#pmax').addEventListener('change',e=>setQ('max',e.target.value));
  $('#fsale').addEventListener('change',e=>setQ('sale',e.target.checked?'1':''));$('#fstock').addEventListener('change',e=>setQ('stock',e.target.checked?'1':''));
  sort.addEventListener('change',e=>setQ('sort',e.target.value==='featured'?'':e.target.value));
  $('#showF').onclick=()=>{f.style.display=f.style.display==='block'?'':'block'};
  if(window.innerWidth<1024)f.style.display='none';
 }
 let list=NX.visibleProducts();const term=(q.q||'').toLowerCase();
 if(term)list=list.filter(p=>(p.name+' '+p.desc+' '+NX.vendor(p.vendorId).name+' '+NX.catName(p.cat)+' '+NX.catName(NX.rootCat(p.cat))).toLowerCase().includes(term));
 if(q.cat)list=list.filter(p=>p.cat===q.cat||NX.rootCat(p.cat)===q.cat);
 if(q.vendor)list=list.filter(p=>p.vendorId===q.vendor);
 if(q.min)list=list.filter(p=>p.price>=+q.min);if(q.max)list=list.filter(p=>p.price<=+q.max);
 if(q.sale)list=list.filter(p=>NX.disc(p));if(q.stock)list=list.filter(p=>p.stock>0);
 const s=q.sort||'featured';const fn={featured:(a,b)=>b.rating*b.reviews-a.rating*a.reviews,new:(a,b)=>b.created-a.created,best:(a,b)=>b.sold-a.sold,low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,rating:(a,b)=>b.rating-a.rating}[s];list.sort(fn);
 const chips=[];if(q.q)chips.push(['q','“'+q.q+'”']);if(q.cat)chips.push(['cat',NX.catName(q.cat)]);if(q.vendor)chips.push(['vendor',(NX.vendor(q.vendor)||{}).name||'Vendor']);if(q.min||q.max)chips.push(['price',(q.min?money(q.min):'$0')+' – '+(q.max?money(q.max):'any')]);if(q.sale)chips.push(['sale','On sale']);if(q.stock)chips.push(['stock','In stock']);
 $('#activeF').innerHTML=chips.map(c=>`<button class="chip" data-clear="${c[0]}">${esc(c[1])} ${icon('x','sm')}</button>`).join('')+(chips.length>1?'<button class="chip" data-clear="all" style="border:0;text-decoration:underline">Clear all</button>':'');
 $('#activeF').onclick=e=>{const b=e.target.closest('[data-clear]');if(!b)return;const k=b.dataset.clear;if(k==='all'){location.hash='#/shop';return}const n={...S.route().q};if(k==='price'){delete n.min;delete n.max}else delete n[k];location.hash='#/shop'+(Object.keys(n).length?'?'+new URLSearchParams(n):'')};
 const g=$('#grid');g.innerHTML=S.skeletons(Math.min(6,Math.max(3,list.length)));$('#rcount').textContent='Loading…';
 clearTimeout(S._t);S._t=setTimeout(()=>{ // simulated query latency
  $('#rcount').textContent=`${list.length} product${list.length===1?'':'s'}`;
  g.innerHTML=list.length?list.map(S.card).join(''):`<div class="empty" style="grid-column:1/-1"><div class="ei">${icon('search')}</div><h3 style="color:var(--ink);font-size:18px">No products match these filters</h3><p style="margin:6px 0 18px">Try a broader search or remove a filter.</p><a href="#/shop" class="btn btn-outline btn-sm">Clear filters</a></div>`;
  g.classList.remove('stagger');void g.offsetWidth;g.classList.add('stagger')},240);
};

/* ---------- PRODUCT ---------- */
S.views.product=r=>{const p=NX.product(r.parts[1]);if(!p||!NX.visibleProducts().includes(p))return S.views.notfound();
 S.title=p.name;const v=NX.vendor(p.vendorId);const d=NX.disc(p);const st=NX.stockState(p);
 const related=NX.visibleProducts().filter(x=>x.id!==p.id&&(NX.rootCat(x.cat)===NX.rootCat(p.cat)||x.vendorId===p.vendorId)).slice(0,4);
 const rootCatObj=NX.cat(NX.rootCat(p.cat));const gallery=[p.img,...(p.imgs||[]).filter(x=>x!==p.img),...(rootCatObj&&rootCatObj.img!==p.img?[rootCatObj.img]:[])];
 S.pd={variant:p.variant?p.variant.options[0]:null,qty:1};
 S.after=()=>{const root=$('#pd');
  root.addEventListener('click',e=>{
   const t=e.target.closest('[data-img]');if(t){root.querySelectorAll('[data-img]').forEach(x=>x.classList.toggle('on',x===t));const im=$('#mainImg');im.classList.remove('is-loaded');im.src=t.dataset.img;return}
   const o=e.target.closest('[data-opt]');if(o){root.querySelectorAll('[data-opt]').forEach(x=>x.classList.toggle('on',x===o));S.pd.variant=o.dataset.opt;$('#selVar').textContent=o.dataset.opt;return}
   const q=e.target.closest('[data-q]');if(q){S.pd.qty=Math.max(1,Math.min(p.stock,S.pd.qty+(+q.dataset.q)));$('#qv').textContent=S.pd.qty;return}
  });
  $('#addBtn').onclick=e=>{const b=e.currentTarget;NX.busy(b,()=>{if(S.cart.add(p.id,S.pd.qty,S.pd.variant)){b.innerHTML=icon('check','sm')+' Added to bag';setTimeout(()=>b.innerHTML=icon('bag','sm')+' Add to bag',1800)}},350)};
  $('#buyBtn').onclick=()=>{if(S.cart.add(p.id,S.pd.qty,S.pd.variant)){document.querySelectorAll('.mini-cart').forEach(x=>x.remove());location.hash='#/checkout'}};
 };
 return `<div class="container" style="padding-top:28px;padding-bottom:80px" id="pd">
  <nav class="muted" style="font-size:13px;margin-bottom:24px"><a href="#/">Home</a> / <a href="#/shop?cat=${NX.rootCat(p.cat)}">${esc(NX.catName(NX.rootCat(p.cat)))}</a> / <span style="color:var(--ink)">${esc(p.name)}</span></nav>
  <div class="pd"><div class="gal"><div class="th">${gallery.map((g,i)=>`<button data-img="${esc(g)}" class="${i?'':'on'}" aria-label="View image ${i+1}"><img src="${esc(g)}" alt=""></button>`).join('')}</div>
   <div class="main media"><img id="mainImg" src="${esc(p.img)}" alt="${esc(p.name)}" onload="this.classList.add('is-loaded')"></div></div>
  <div class="stagger">
   <a href="#/store/${v.id}" class="eyebrow" style="color:var(--green)">${esc(v.name)}</a>
   <h1 style="font-size:clamp(28px,3vw,38px);font-weight:700;margin:10px 0 12px;line-height:1.1">${esc(p.name)}</h1>
   <div style="display:flex;align-items:center;gap:12px;font-size:14px">${stars(p.rating)}<span class="muted">${p.reviews} reviews · ${p.sold} sold</span></div>
   <div style="display:flex;align-items:baseline;gap:12px;margin:22px 0 6px"><span style="font-size:28px;font-family:Manrope;font-weight:700">${money(p.price)}</span>${d?`<s class="muted" style="font-size:17px">${money(p.compare)}</s><span class="badge b-green plain">Save ${d}%</span>`:''}</div>
   <div style="margin-bottom:24px">${NX.statusBadge(st)} <span class="muted" style="font-size:13.5px;margin-left:6px">${p.stock>0?p.stock+' available · ships in 1–2 business days':'Currently unavailable'}</span></div>
   <p style="color:#4a4c4a;margin-bottom:26px">${esc(p.desc)}</p>
   ${p.variant?`<div style="margin-bottom:22px"><div class="label" style="margin-bottom:10px">${esc(p.variant.label)}: <span id="selVar" class="muted">${esc(p.variant.options[0])}</span></div><div style="display:flex;gap:8px;flex-wrap:wrap">${p.variant.options.map((o,i)=>`<button class="opt ${i?'':'on'}" data-opt="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>`:''}
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px"><div class="qty" aria-label="Quantity"><button data-q="-1" aria-label="Decrease">${icon('minus','sm')}</button><span id="qv">1</span><button data-q="1" aria-label="Increase">${icon('plus','sm')}</button></div>
    <button class="btn btn-primary" id="addBtn" style="flex:1;min-width:180px" ${p.stock<=0?'disabled':''}>${icon('bag','sm')} Add to bag</button>
    <button class="icon-btn wish ${S.wish.has(p.id)?'on':''}" data-wish="${p.id}" style="border:1px solid var(--line);width:44px;height:44px;background:#fff" aria-label="Wishlist">${icon('heart')}</button></div>
   <button class="btn btn-dark btn-block" id="buyBtn" ${p.stock<=0?'disabled':''}>Buy now</button>
   <a href="#/store/${v.id}" class="card" style="display:flex;align-items:center;gap:14px;padding:16px;margin:28px 0 8px">${NX.vlogo(v,44)}<div style="flex:1"><div style="font-size:12px" class="muted">Sold and shipped by</div><div style="font-weight:600">${esc(v.name)}</div><div class="muted" style="font-size:12.5px">${esc(v.city)} · ${v.rating.toFixed(1)} rating</div></div>${icon('right')}</a>
   <div class="acc"><details open><summary>Delivery &amp; returns ${icon('down','sm')}</summary><p>Standard delivery ${money(NX.db().settings.shippingFee)} per vendor, free on orders over ${money(NX.db().settings.freeShipping)}. Free returns within 30 days.</p></details><details><summary>Category ${icon('down','sm')}</summary><p>${esc(NX.catName(NX.rootCat(p.cat)))}${NX.rootCat(p.cat)!==p.cat?' / '+esc(NX.catName(p.cat)):''}</p></details></div>
  </div></div>
  ${related.length?`<section style="margin-top:88px"><div class="sec-h"><div><span class="eyebrow">You may also like</span><h2>Related products</h2></div></div><div class="pgrid g4">${related.map(S.card).join('')}</div></section>`:''}
 </div>`};

/* ---------- VENDORS ---------- */
S.views.vendors=()=>{S.title='Featured vendors';const vs=NX.db().vendors.filter(v=>v.status==='approved');
 return `<div class="container sec"><span class="eyebrow">The makers</span><h1 style="font-size:40px;font-weight:700;margin:8px 0 10px">Featured vendors</h1><p class="muted" style="max-width:560px;margin-bottom:36px">Every store on Nexora is reviewed and approved before it can sell. Meet the independent studios behind the collection.</p>
 <div class="vgrid stagger">${vs.map(v=>S.vendorCard(v)).join('')}</div>
 <div class="card" style="margin-top:48px;padding:32px;display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap"><div><h3 style="font-size:22px;font-weight:700">Run an independent brand?</h3><p class="muted">Apply to sell on Nexora. Applications are reviewed within 48 hours.</p></div><a href="/vendor#/register" data-portal class="btn btn-primary">Apply to sell</a></div></div>`};
S.views.store=r=>{const v=NX.vendor(r.parts[1]);if(!v||v.status!=='approved')return S.views.notfound();S.title=v.name;
 const ps=NX.visibleProducts().filter(p=>p.vendorId===v.id);
 return `<div style="background:#fff;border-bottom:1px solid var(--line)"><div class="container" style="padding-top:48px;padding-bottom:40px;display:flex;gap:24px;align-items:center;flex-wrap:wrap">${NX.vlogo(v,84)}<div style="flex:1;min-width:240px"><span class="eyebrow">Verified vendor · ${esc(v.city)}</span><h1 style="font-size:36px;font-weight:700;margin:6px 0">${esc(v.name)}</h1><p class="muted" style="max-width:600px">${esc(v.desc)}</p></div>
 <div style="display:flex;gap:32px"><div><b style="font-family:Manrope;font-size:22px">${ps.length}</b><div class="muted" style="font-size:13px">Products</div></div><div><b style="font-family:Manrope;font-size:22px">${v.rating.toFixed(1)}</b><div class="muted" style="font-size:13px">Rating</div></div><div><b style="font-family:Manrope;font-size:22px">${new Date(v.joined).getFullYear()}</b><div class="muted" style="font-size:13px">Joined</div></div></div></div></div>
 <div class="container sec">${ps.length?`<div class="pgrid g4">${ps.map(S.card).join('')}</div>`:`<div class="empty"><div class="ei">${icon('box')}</div>This store has no products listed yet.</div>`}</div>`};
S.views.notfound=()=>{S.title='Not found';return `<div class="container empty" style="padding:120px 20px"><div class="ei">${icon('search')}</div><h1 style="color:var(--ink);font-size:28px">We couldn't find that page</h1><p style="margin:8px 0 22px">It may have been moved, or the item is no longer available.</p><a class="btn btn-primary" href="#/shop">Continue shopping</a></div>`};
})();
