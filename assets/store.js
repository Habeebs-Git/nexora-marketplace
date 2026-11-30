/* NEXORA shared marketplace data layer.
   Simulates the shared backend (Supabase/Postgres in production) with a single
   browser-persisted store, so storefront, vendor portal and admin read/write the same records. */
(function(){
function safe(get){const mem={};let st=null;try{st=get();const k='__nx';st.setItem(k,'1');st.removeItem(k)}catch(e){st=null}
 return{getItem:k=>{try{return st?st.getItem(k):(k in mem?mem[k]:null)}catch(e){return k in mem?mem[k]:null}},setItem:(k,v)=>{mem[k]=String(v);try{st&&st.setItem(k,v)}catch(e){}},removeItem:k=>{delete mem[k];try{st&&st.removeItem(k)}catch(e){}}}}
window.NXS=safe(()=>window.localStorage);window.NXSS=safe(()=>window.sessionStorage);
const U='/api/v2/images/ref/';
const IMG={
  hero:U+'e34f54e5-a4a7-4bd1-84e1-eea2b56bdf7d?v=42e8825044520b1b',
  fashion:U+'15aca54e-472b-4376-800d-f3e36a895974?v=97027cbbc2d1bd35',
  electronics:U+'920bcaa7-ce99-459e-bc10-752b00ec9f55?v=07d018cea65238a0',
  home:U+'a2be6255-5303-47ca-a4a8-e0d2e7bc9634?v=04c63bffa9c7a11d',
  beauty:U+'a931a7c7-7345-4890-bff2-d987603ef3dc?v=2e60c81e299ece6a',
  accessories:U+'b74cc90a-3ed2-4b5c-bbb5-ffee659f8efd?v=0bea4cdb37d3448e',
  sports:U+'915d47e3-364b-41f6-992f-64328bd4eb5d?v=e349bd3880afaa50',
  lifestyle:U+'85a7b56d-7572-400a-92a3-75c2c686e644?v=355332e7e686b62d',
  tote:U+'ed690292-142a-44e0-bfe9-551f28f7bc75?v=ff98d649fec09907',
  headphones:U+'2980ce25-58a5-48ca-a20d-e2e104429cd8?v=0cf70457e0950d3e',
  vase:U+'7d348cf5-64b5-46f6-9cf2-96e381131d46?v=c951f3621d50fa4e',
  serum:U+'fe9dd6bd-0300-4df8-9603-1f00daed67de?v=4002cfecfd604f0d',
  watch:U+'939beee5-8be7-46f0-8598-01fd62931760?v=bb346387c1fc3501',
  sneakers:U+'9a37bd5b-0695-420d-b256-a38fc57224be?v=1339cc83e23daf05',
  sweater:U+'40e0df2f-9258-44a4-89fe-5945119e8ec9?v=a6176a935e6bfc69',
  speaker:U+'bdd7f7f3-8815-48c2-9da8-7a4116d55d36?v=5943d894d47e54c5',
  candle:U+'f027ee17-5df1-437e-9ccb-8b523d6c7dce?v=759418f4d1cc4b7f',
  sunglasses:U+'241ba848-65cf-469a-a2d2-3d874188bacc?v=9d6da69c2a3904e8',
  mat:U+'d5ea2ad5-88c8-4b6a-8f84-20be80c92580?v=6939a80ae5667a64',
  pourover:U+'6fcfa29d-9810-442d-9f47-e54a9ac617cd?v=f6360877b7d1fb9e'
};
/* resolve hosted image URLs from the page's image manifest */
const REMAP={};document.querySelectorAll('#nx-imgs img').forEach(im=>{const k=im.dataset.k;const r=im.getAttribute('src');if(IMG[k]&&r&&r!==IMG[k]){REMAP[IMG[k]]=r;IMG[k]=r}});
const KEY='nexora_db_v4', DAY=864e5;
const STATUSES=['New','Processing','Shipped','Delivered','Cancelled'];

function seed(){
  const now=Date.now();
  const categories=[
    {id:'fashion',name:'Fashion',parent:null,img:IMG.fashion},
    {id:'electronics',name:'Electronics',parent:null,img:IMG.electronics},
    {id:'home',name:'Home & Living',parent:null,img:IMG.home},
    {id:'beauty',name:'Beauty',parent:null,img:IMG.beauty},
    {id:'accessories',name:'Accessories',parent:null,img:IMG.accessories},
    {id:'sports',name:'Sports',parent:null,img:IMG.sports},
    {id:'lifestyle',name:'Lifestyle',parent:null,img:IMG.lifestyle},
    {id:'knitwear',name:'Knitwear',parent:'fashion',img:IMG.sweater},
    {id:'audio',name:'Audio',parent:'electronics',img:IMG.headphones},
    {id:'ceramics',name:'Ceramics',parent:'home',img:IMG.vase}
  ];
  const vendors=[
    {id:'v1',name:'Atelier Nora',owner:'Nora Lindqvist',email:'nora@ateliernora.com',password:'demo1234',desc:'Considered wardrobe pieces and leather goods, made in small batches in Porto.',color:'#174B3A',status:'approved',rating:4.9,joined:now-410*DAY,phone:'+351 21 555 0142',city:'Porto, Portugal',open:true},
    {id:'v2',name:'Volt & Ash',owner:'Daniel Okafor',email:'daniel@voltash.io',password:'demo1234',desc:'Precision-tuned personal audio and desk electronics with a quiet design language.',color:'#202124',status:'approved',rating:4.8,joined:now-380*DAY,phone:'+44 20 5550 1188',city:'London, UK',open:true},
    {id:'v3',name:'Kiln House',owner:'Aiko Tanaka',email:'aiko@kilnhouse.co',password:'demo1234',desc:'Hand-thrown stoneware and natural home objects from a two-person studio.',color:'#87977A',status:'approved',rating:4.9,joined:now-300*DAY,phone:'+81 3 5550 7731',city:'Kyoto, Japan',open:true},
    {id:'v4',name:'Lumen Botanics',owner:'Sofia Marín',email:'sofia@lumenbotanics.com',password:'demo1234',desc:'Clinical-grade botanical skincare with clean, minimal formulations.',color:'#8A5E1F',status:'approved',rating:4.7,joined:now-260*DAY,phone:'+34 91 555 0199',city:'Madrid, Spain',open:true},
    {id:'v5',name:'Northfield Supply',owner:'Marcus Hale',email:'marcus@northfield.supply',password:'demo1234',desc:'Performance essentials and slow-living goods for active everyday routines.',color:'#2F5C7A',status:'approved',rating:4.8,joined:now-200*DAY,phone:'+1 415 555 0123',city:'San Francisco, USA',open:true},
    {id:'v6',name:'Maison Verde',owner:'Camille Roux',email:'camille@maisonverde.fr',password:'demo1234',desc:'Natural linen home textiles woven in Normandy.',color:'#5E6C52',status:'pending',rating:0,joined:now-2*DAY,phone:'+33 1 55 50 21 40',city:'Rouen, France',open:true},
    {id:'v7',name:'Brightline Gadgets',owner:'Leo Park',email:'leo@brightline.shop',password:'demo1234',desc:'Discount phone accessories.',color:'#747474',status:'suspended',rating:3.6,joined:now-150*DAY,phone:'+1 212 555 0170',city:'New York, USA',open:false}
  ];
  const P=(id,vendorId,name,cat,price,compare,stock,rating,reviews,img,desc,variant,sold,age)=>({id,vendorId,name,cat,price,compare,stock,rating,reviews,img,imgs:[img],desc,variant,status:'approved',created:now-age*DAY,sold});
  const products=[
    P('p1','v1','Pebbled Leather Tote','accessories',248,310,24,4.9,128,IMG.tote,'A structured everyday tote cut from full-grain pebbled leather, with a suede-lined interior, inner zip pocket and reinforced shoulder straps that soften beautifully with wear.',{label:'Colour',options:['Bone','Forest','Black']},212,40),
    P('p2','v2','Arc ANC Headphones','audio',329,null,38,4.8,342,IMG.headphones,'Adaptive noise cancellation, 40-hour battery and memory-foam cushions wrapped in protein leather. Tuned for natural, fatigue-free listening.',{label:'Finish',options:['Graphite','Stone']},540,60),
    P('p3','v3','Speckled Stoneware Vase','ceramics',86,null,9,4.9,64,IMG.vase,'Wheel-thrown from iron-flecked clay and finished with a satin sand glaze. Each piece varies slightly in form and speckle. Watertight.',{label:'Size',options:['Small','Medium']},148,20),
    P('p4','v4','Renewal Facial Serum','beauty',64,78,52,4.7,219,IMG.serum,'A lightweight niacinamide and bakuchiol serum that refines texture and supports the skin barrier. Fragrance-free, 30 ml.',{label:'Size',options:['30 ml','50 ml']},390,12),
    P('p5','v1','Field Automatic Watch','accessories',585,null,6,4.9,47,IMG.watch,'A 38 mm stainless steel automatic with a sunburst forest-green dial, sapphire crystal and 80-hour power reserve.',{label:'Bracelet',options:['Steel','Leather']},63,90),
    P('p6','v5','Court Leather Sneaker','sports',159,189,31,4.6,176,IMG.sneakers,'Minimal low-top sneakers in smooth Italian leather on a natural gum rubber sole. Cushioned cork footbed.',{label:'Size',options:['39','40','41','42','43','44']},288,8),
    P('p7','v1','Merino Crewneck','knitwear',138,null,44,4.8,93,IMG.sweater,'Extra-fine Italian merino in a relaxed crew silhouette. Breathable, temperature-regulating, and soft enough to wear against the skin.',{label:'Size',options:['XS','S','M','L','XL']},205,5),
    P('p8','v2','Pocket Fabric Speaker','audio',119,149,3,4.7,258,IMG.speaker,'360° sound in a palm-sized, water-resistant body wrapped in recycled knit. 14-hour playback and pairing for stereo.',{label:'Colour',options:['Charcoal','Sand']},610,30),
    P('p9','v4','Amber Soy Candle','lifestyle',42,null,70,4.8,141,IMG.candle,'Hand-poured soy wax with notes of fig leaf, cedar and smoked vetiver. 50-hour burn in reusable amber glass with oak lid.',{label:'Scent',options:['Fig & Cedar','Neroli']},330,3),
    P('p10','v1','Round Acetate Sunglasses','accessories',172,215,18,4.7,88,IMG.sunglasses,'Hand-polished tortoiseshell acetate frames with polarised green lenses and 100% UV protection.',null,120,15),
    P('p11','v5','Grip Yoga Mat','sports',96,null,27,4.8,112,IMG.mat,'A 5 mm natural rubber mat with a dense grip surface and full-grain leather carry strap.',{label:'Colour',options:['Forest','Clay']},176,2),
    P('p12','v3','Ceramic Pour-Over Set','home',74,92,15,4.9,73,IMG.pourover,'A porcelain dripper paired with a heat-resistant borosilicate carafe. Brews 1–4 cups.',null,154,25)
  ];
  const customers=[
    {id:'c1',name:'Amelia Grant',email:'amelia@example.com',password:'demo1234',phone:'+44 7700 900123',status:'active',joined:now-180*DAY,addresses:[{id:'a1',label:'Home',line1:'14 Marlowe Street',city:'London',zip:'N1 7GU',country:'United Kingdom',default:true}],wishlist:['p5','p3']},
    {id:'c2',name:'Jonas Weber',email:'jonas@example.com',password:'demo1234',phone:'+49 30 555 0142',status:'active',joined:now-120*DAY,addresses:[{id:'a2',label:'Home',line1:'Torstraße 88',city:'Berlin',zip:'10119',country:'Germany',default:true}],wishlist:[]},
    {id:'c3',name:'Priya Nair',email:'priya@example.com',password:'demo1234',phone:'+1 646 555 0110',status:'active',joined:now-75*DAY,addresses:[{id:'a3',label:'Home',line1:'210 W 18th St, Apt 5',city:'New York',zip:'10011',country:'United States',default:true}],wishlist:[]},
    {id:'c4',name:'Lucas Moreau',email:'lucas@example.com',password:'demo1234',phone:'+33 6 55 50 11 22',status:'active',joined:now-40*DAY,addresses:[{id:'a4',label:'Home',line1:'5 Rue Oberkampf',city:'Paris',zip:'75011',country:'France',default:true}],wishlist:[]},
    {id:'c5',name:'Hana Sato',email:'hana@example.com',password:'demo1234',phone:'+81 90 5550 3344',status:'suspended',joined:now-20*DAY,addresses:[],wishlist:[]}
  ];
  // deterministic order history
  const orders=[]; let n=1040; const pick=(a,i)=>a[i%a.length];
  const plan=[[58,'c1',['p2'],'Delivered'],[52,'c2',['p1','p9'],'Delivered'],[47,'c3',['p4'],'Delivered'],[43,'c4',['p6','p11'],'Delivered'],[38,'c1',['p3','p12'],'Delivered'],[33,'c2',['p8'],'Delivered'],[29,'c3',['p7','p4'],'Delivered'],[25,'c4',['p5'],'Delivered'],[21,'c1',['p10'],'Cancelled'],[18,'c2',['p2','p9'],'Delivered'],[14,'c3',['p1'],'Delivered'],[11,'c4',['p12','p3'],'Shipped'],[8,'c1',['p7'],'Shipped'],[6,'c2',['p6'],'Processing'],[4,'c3',['p8','p4'],'Processing'],[2,'c4',['p1','p2'],'New'],[1,'c2',['p9','p11'],'New'],[0.3,'c3',['p7','p10'],'New']];
  plan.forEach((o,i)=>{
    const c=customers.find(x=>x.id===o[1]);
    const items=o[2].map((pid,j)=>{const p=products.find(x=>x.id===pid);return{pid,vendorId:p.vendorId,name:p.name,img:p.img,price:p.price,qty:1+((i+j)%3===0?1:0),variant:p.variant?pick(p.variant.options,i+j):null}});
    const vs={}; items.forEach(it=>vs[it.vendorId]=o[3]);
    const sub=items.reduce((s,it)=>s+it.price*it.qty,0);
    const ship=sub>=150?0:Object.keys(vs).length*8;
    orders.push({id:'NX-'+(n++),customerId:c.id,customerName:c.name,email:c.email,created:now-o[0]*DAY,items,vendorStatus:vs,history:[{at:now-o[0]*DAY,text:'Order placed'}],address:c.addresses[0]||null,payment:i%3?'Card •••• 4242':'PayPal (simulated)',shippingMethod:'Standard',subtotal:sub,shipping:ship,total:sub+ship,tracking:o[3]==='Shipped'||o[3]==='Delivered'?'NXT'+(482910+i*37):null});
  });
  orders.reverse();
  const notifications=[
    {id:'n1',to:'admin',type:'vendor',text:'New vendor application from Maison Verde.',at:now-2*DAY,read:false},
    {id:'n2',to:'vendor:v1',type:'order',text:'New order NX-1055 received.',at:now-2*DAY,read:false},
    {id:'n3',to:'vendor:v1',type:'stock',text:'Field Automatic Watch is running low (6 left).',at:now-1*DAY,read:false},
    {id:'n4',to:'vendor:v1',type:'admin',text:'Platform update: holiday shipping cut-off is 18 December.',at:now-3*DAY,read:true},
    {id:'n5',to:'vendor:v2',type:'stock',text:'Pocket Fabric Speaker is running low (3 left).',at:now-1*DAY,read:false}
  ];
  return {v:4,categories,vendors,products,customers,orders,notifications,
    settings:{name:'Nexora',tagline:'A Unified Multi-Vendor Commerce Ecosystem',support:'support@nexora.market',currency:'USD',commission:12,freeShipping:150,shippingFee:8,autoApprove:true,acceptVendors:true,maintenance:false,payoutCycle:'Weekly'},
    admin:{email:'admin@nexora.market',password:'admin1234',name:'Elena Vasquez'}};
}

let db;
function load(){try{let raw=NXS.getItem(KEY);if(raw)for(const k in REMAP)raw=raw.split(k).join(REMAP[k]);db=JSON.parse(raw)}catch(e){db=null}if(!db||db.v!==4){db=seed();persist()}return db}
function persist(){try{NXS.setItem(KEY,JSON.stringify(db))}catch(e){console.warn(e)}}
load();
window.addEventListener('storage',e=>{if(e.key===KEY){load();document.dispatchEvent(new CustomEvent('nx:sync'))}});

const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>'$'+Number(v).toLocaleString('en-US',{minimumFractionDigits:Number(v)%1?2:0,maximumFractionDigits:2});
const money2=v=>'$'+Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fdate=t=>new Date(t).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
const ago=t=>{const s=(Date.now()-t)/1000;if(s<60)return'Just now';if(s<3600)return Math.floor(s/60)+'m ago';if(s<86400)return Math.floor(s/3600)+'h ago';return Math.floor(s/86400)+'d ago'};
const uid=p=>p+Date.now().toString(36).slice(-4)+Math.random().toString(36).slice(2,5);

/* Icons (Lucide-style) */
const I={
search:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
user:'<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
x:'<path d="M18 6 6 18M6 6l12 12"/>',
star:'<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
check:'<path d="M20 6 9 17l-5-5"/>',
arrow:'<path d="M5 12h14M12 5l7 7-7 7"/>',
left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',down:'<path d="m6 9 6 6 6-6"/>',
truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
grid:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
box:'<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="M3.29 7 12 12l8.71-5"/><path d="M12 22V12"/>',
orders:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h6"/>',
layers:'<path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
store:'<path d="M3 9 4.5 4h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0Z"/><path d="M5 13v8h14v-8"/><path d="M10 21v-5h4v5"/>',
chart:'<path d="M3 3v18h18"/><path d="M7 16v-5M12 16V7M17 16v-3"/>',
bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
tag:'<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
upload:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
alert:'<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
filter:'<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
ext:'<path d="M7 17 17 7M7 7h10v10"/>',
folder:'<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/>',
refresh:'<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M8 16H3v5"/>',
mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
ban:'<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>',
home:'<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 22V12h6v10"/>'
};
const icon=(n,c='')=>`<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]||''}</svg>`;
const stars=r=>`<span style="display:inline-flex;align-items:center;gap:4px;font-size:13px"><svg class="ico sm" viewBox="0 0 24 24" style="fill:#174B3A;stroke:#174B3A">${I.star}</svg>${Number(r).toFixed(1)}</span>`;
const logo=(dark)=>`<span style="display:inline-flex;align-items:center;gap:10px;font-family:Manrope;font-weight:800;letter-spacing:.22em;font-size:17px"><svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true"><rect x="1" y="1" width="26" height="26" rx="6" fill="${dark?'#F8F8F6':'#174B3A'}"/><path d="M9 20V8l10 12V8" stroke="${dark?'#174B3A':'#F8F8F6'}" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>NEXORA</span>`;
const vlogo=(v,size=44)=>`<span style="width:${size}px;height:${size}px;border-radius:8px;background:${v.color||'#174B3A'};color:#fff;display:inline-grid;place-items:center;font-family:Manrope;font-weight:700;font-size:${Math.round(size*.36)}px;flex:none;letter-spacing:.02em">${esc((v.name||'?').split(/\s+/).filter(w=>/[A-Za-z]/.test(w[0])).slice(0,2).map(w=>w[0]).join('').toUpperCase())}</span>`;
const img=(src,alt,cls='',style='')=>`<div class="media ${cls}" style="${style}"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')"></div>`;

/* Toasts */
function toast(msg,type='ok'){
  let w=document.getElementById('nx-toasts');if(!w){w=document.createElement('div');w.id='nx-toasts';w.setAttribute('role','status');w.setAttribute('aria-live','polite');document.body.appendChild(w)}
  const t=document.createElement('div');t.className='toast '+(type==='error'?'error':'');
  t.innerHTML=`<span class="dot">${icon(type==='error'?'x':'check','sm')}</span><span>${esc(msg)}</span>`;
  w.appendChild(t);setTimeout(()=>{t.classList.add('out');setTimeout(()=>t.remove(),300)},3200);
}
/* Modal */
function modal(title,body,footer,opts={}){
  close();const o=document.createElement('div');o.className='overlay';o.id='nx-modal';
  o.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}" style="max-width:${opts.w||560}px"><div class="modal-h"><h3 style="font-size:18px;font-weight:700">${esc(title)}</h3><button class="icon-btn" data-close aria-label="Close">${icon('x')}</button></div><div class="modal-b">${body}</div>${footer?`<div class="modal-f">${footer}</div>`:''}</div>`;
  o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-close]'))close()});
  document.body.appendChild(o);setTimeout(()=>{const f=o.querySelector('input,select,textarea,button:not([data-close])');f&&f.focus()},50);
  return o;
  function close(){const m=document.getElementById('nx-modal');m&&m.remove()}
}
modal.close=()=>{const m=document.getElementById('nx-modal');m&&m.remove()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){modal.close();document.dispatchEvent(new Event('nx:esc'))}});
function confirmBox(title,text,label,danger,fn){
  const o=modal(title,`<p class="muted">${esc(text)}</p>`,`<button class="btn btn-outline" data-close>Cancel</button><button class="btn ${danger?'btn-dark':'btn-primary'}" id="nx-ok">${esc(label)}</button>`,{w:440});
  o.querySelector('#nx-ok').onclick=()=>{modal.close();fn()};
}
/* async feel for form submissions (simulated network latency) */
function busy(btn,fn,ms=550){if(btn)btn.classList.add('is-loading');setTimeout(()=>{if(btn)btn.classList.remove('is-loading');fn()},ms)}

/* Validation: inputs with data-req / type=email / data-min */
function validate(form){
  let ok=true;form.querySelectorAll('[data-err]').forEach(e=>e.textContent='');
  form.querySelectorAll('input,select,textarea').forEach(el=>{
    el.classList.remove('invalid');let m='';const v=(el.value||'').trim();
    if(el.dataset.req!==undefined&&!v)m='This field is required.';
    else if(el.type==='email'&&v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))m='Enter a valid email address.';
    else if(el.dataset.min&&v.length<+el.dataset.min)m=`Must be at least ${el.dataset.min} characters.`;
    else if(el.type==='number'&&v!==''&&el.min!==''&&+v<+el.min)m=`Must be ${el.min} or more.`;
    else if(el.dataset.match&&v!==form.querySelector(el.dataset.match).value)m='Passwords do not match.';
    if(m){ok=false;el.classList.add('invalid');const e=form.querySelector(`[data-err="${el.name}"]`);if(e)e.textContent=m}
  });
  if(!ok){const f=form.querySelector('.invalid');f&&f.focus()}
  return ok;
}
const formData=f=>Object.fromEntries(new FormData(f).entries());

/* Sessions per role */
const sess={get:r=>NXS.getItem('nx_sess_'+r),set:(r,id)=>NXS.setItem('nx_sess_'+r,id),clear:r=>NXS.removeItem('nx_sess_'+r)};

/* Domain helpers */
const D={
  db:()=>db,save:persist,reset(){NXS.removeItem(KEY);load()},
  cat:id=>db.categories.find(c=>c.id===id),
  catName:id=>{const c=db.categories.find(c=>c.id===id);return c?c.name:id},
  rootCat:id=>{const c=db.categories.find(c=>c.id===id);return c&&c.parent?c.parent:id},
  vendor:id=>db.vendors.find(v=>v.id===id),
  product:id=>db.products.find(p=>p.id===id),
  customer:id=>db.customers.find(c=>c.id===id),
  order:id=>db.orders.find(o=>o.id===id),
  visibleProducts(){return db.products.filter(p=>p.status==='approved'&&(D.vendor(p.vendorId)||{}).status==='approved'&&(D.vendor(p.vendorId)||{}).open!==false)},
  disc:p=>p.compare&&p.compare>p.price?Math.round((1-p.price/p.compare)*100):0,
  notify(to,type,text){db.notifications.unshift({id:uid('n'),to,type,text,at:Date.now(),read:false})},
  vendorItems:(o,vid)=>o.items.filter(i=>i.vendorId===vid),
  overall(o){const s=Object.values(o.vendorStatus);const live=s.filter(x=>x!=='Cancelled');if(!live.length)return'Cancelled';const idx=Math.min(...live.map(x=>STATUSES.indexOf(x)));const all=live.every(x=>x===live[0]);if(all)return live[0];return idx===2?'Partially shipped':STATUSES[idx]==='New'?'Processing':STATUSES[idx]},
  statusBadge(s){const m={New:'b-blue',Processing:'b-amber',Shipped:'b-olive','Partially shipped':'b-olive',Delivered:'b-green',Cancelled:'b-red',approved:'b-green',active:'b-green',pending:'b-amber',rejected:'b-red',suspended:'b-red','In stock':'b-green','Low stock':'b-amber','Out of stock':'b-red',draft:'b-grey'};const label={approved:'Approved',active:'Active',pending:'Pending',rejected:'Rejected',suspended:'Suspended',draft:'Draft'}[s]||s;return `<span class="badge ${m[s]||'b-grey'}">${esc(label)}</span>`},
  stockState:p=>p.stock<=0?'Out of stock':p.stock<=10?'Low stock':'In stock',
  STATUSES
};

/* Simple SVG charts (no external dependency) */
const chart={
  bars(data,{h=200,color='#174B3A',fmt=money,labelEvery=1}={}){
    const max=Math.max(1,...data.map(d=>d.v));const w=100/data.length;
    return `<div style="position:relative;height:${h}px;display:flex;align-items:flex-end;gap:6px;padding-top:18px">${data.map((d,i)=>`<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;height:100%;justify-content:flex-end" title="${esc(d.l)}: ${fmt(d.v)}"><div style="width:100%;max-width:38px;height:${Math.max(2,d.v/max*(h-40))}px;background:${d.hi?color:'#C9D2C4'};border-radius:3px 3px 0 0;transition:height .6s"></div><span style="font-size:11px;color:#747474;white-space:nowrap">${i%labelEvery===0?esc(d.l):'&nbsp;'}</span></div>`).join('')}</div>`;
  },
  line(data,{h=220,color='#174B3A',fmt=money}={}){
    const W=600,H=h,pad=28;const max=Math.max(1,...data.map(d=>d.v))*1.15;
    const pts=data.map((d,i)=>[pad+i*(W-pad*2)/Math.max(1,data.length-1),H-pad-(d.v/max)*(H-pad*2)]);
    const path=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
    const grid=[0,.25,.5,.75,1].map(g=>{const y=H-pad-g*(H-pad*2);return `<line x1="${pad}" x2="${W-pad}" y1="${y}" y2="${y}" stroke="#E8E9E6"/><text x="0" y="${y+4}" font-size="10" fill="#9a9a9a">${g?fmt(Math.round(max*g)).replace('.00',''):''}</text>`}).join('');
    const lbl=data.map((d,i)=>i%Math.ceil(data.length/7)===0?`<text x="${pts[i][0]}" y="${H-6}" font-size="10" fill="#9a9a9a" text-anchor="middle">${esc(d.l)}</text>`:'').join('');
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Trend chart">${grid}<path d="${path} L${pts[pts.length-1][0]} ${H-pad} L${pts[0][0]} ${H-pad}Z" fill="${color}" opacity=".07"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#fff" stroke="${color}" stroke-width="1.6"><title>${esc(data[i].l)}: ${fmt(data[i].v)}</title></circle>`).join('')}${lbl}</svg>`;
  },
  hbars(data,{fmt=money,color='#174B3A'}={}){
    const max=Math.max(1,...data.map(d=>d.v));
    return data.map(d=>`<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:6px"><span>${esc(d.l)}</span><span style="font-weight:500">${fmt(d.v)}</span></div><div style="height:6px;background:#EEF0EC;border-radius:3px"><div style="height:100%;width:${d.v/max*100}%;background:${color};border-radius:3px"></div></div></div>`).join('');
  },
  /* revenue buckets over last N days (or weeks) */
  series(orders,valueFn,days=30,bucket=1){
    const out=[];const now=Date.now();
    for(let i=days-bucket;i>=0;i-=bucket){const s=now-(i+bucket)*DAY,e=now-i*DAY;const d=new Date(e);
      out.push({l:bucket>=7?d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}):d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}),v:orders.filter(o=>o.created>s&&o.created<=e).reduce((a,o)=>a+valueFn(o),0)})}
    return out;
  }
};

/* Loader: shown on first visit of the session; dismissed as soon as the page is ready (no artificial delay). */
function loader(dark){
  const seen=NXSS.getItem('nx_loaded');
  const el=document.getElementById('nx-loader');if(!el)return;
  if(seen){el.remove();return}
  if(dark)el.classList.add('dark');
  const done=()=>{NXSS.setItem('nx_loaded','1');el.classList.add('done');setTimeout(()=>el.remove(),600)};
  const start=performance.now();
  const ready=()=>{const t=performance.now()-start;const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;setTimeout(done,reduce?0:Math.max(0,700-t))};
  // the reveal completes in ~0.9s; if the page is still loading we wait for it, never longer
  if(document.readyState!=='loading')ready();else document.addEventListener('DOMContentLoaded',ready,{once:true});
  setTimeout(done,2500);
}
/* Cross-portal transitions: fade out before navigating to another portal */
document.addEventListener('click',e=>{
  const a=e.target.closest('a[data-portal]');if(!a||e.metaKey||e.ctrlKey)return;
  e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=a.getAttribute('href'),200);
});
window.addEventListener('pageshow',()=>document.body.classList.remove('leaving'));

window.NX=Object.assign(D,{IMG,esc,money,money2,fdate,ago,uid,icon,stars,logo,vlogo,img,toast,modal,confirmBox,busy,validate,formData,sess,chart,loader,DAY,reload:load});
})();
