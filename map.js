{
const $=i=>document.getElementById(i),el=(n,p={},...c)=>{const e=Object.assign(document.createElement(n),p);e.append(...c);return e};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ses={get:k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}}};
translatePage();
/* street signs and traffic lights are left out on purpose: nobody should play at the edge of a road */
const KINDS={bench:'Bench',drinking_water:'Drinking fountain',waste_basket:'Bin',fountain:'Fountain',artwork:'Artwork',memorial:'Memorial',bicycle_parking:'Bike rack',museum:'Museum',historic:'Historic place',sight:'Sight'};
const ICON={'bench': 'M4 12h24M4 17h24M7 8v18M25 8v18M4 8h24', 'drinking_water': 'M10 28V14h10v14M7 28h18M13 14V9h8c3 0 4 2 4 5M25 18v2', 'waste_basket': 'M8 11l2 17h12l2-17M6 11h20M12 7h8M13 15v9M19 15v9', 'fountain': 'M5 22h22l-3 6H8zM16 22V9M16 9c-6-4-9 2-8 7M16 9c6-4 9 2 8 7', 'artwork': 'M10 28h12v-5H10zM16 23v-7M12 16h8l-2-5h-4zM16 4a3.5 3.5 0 1 0 .1 0z', 'memorial': 'M7 28h18M10 28V24h12v4M13 24l1-17 2-3 2 3 1 17', 'bicycle_parking': 'M9 17a5 5 0 1 0 .1 0zM23 17a5 5 0 1 0 .1 0zM9 22l4-10h7l3 10M13 12l5 10 3-8M11 10h4', 'museum': 'M4 12L16 5l12 7zM8 15v9M14 15v9M19 15v9M25 15v9M4 28h24', 'historic': 'M6 28V8h4v4h4V8h4v4h4V8h4v20zM13 28v-6a3 3 0 0 1 6 0v6', 'sight': 'M16 4l3.600 7.600 8.400 1-6.200 5.700 1.700 8.200L16 22.400 8.500 26.500l1.700-8.200L4 12.600l8.400-1z'};
const icon=k=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]||ICON.sight}"/></svg>`;
const ADDABLE=['bench','drinking_water','waste_basket','fountain','artwork','memorial','bicycle_parking'];
const PAINT={light:['#d8432e','#0f7f74','#8a3b8f','#c9356f','#4d7a2c'],dark:['#ff7d63','#45c2b1','#cf8fe0','#ff86b0','#a5cf6b']},theme=()=>document.documentElement.dataset.theme,INK=()=>theme()==='dark'?'#f8e8e6':'#33202e';
/* how each way of playing picks its things */
const MODES={
 sport:{key:'mls-round',stops:3,min:70,max:900,ideal:300,apart:120,near:30,box:.0105},
 tour:{key:'mls-round-tour',stops:5,min:60,max:2600,ideal:800,apart:220,near:60,box:.021}};
let mode=load('mls-mode',null),M=MODES[mode]||MODES.sport,sim=!!ses.get('mls-sim'),started=false;
let me=null,acc=0,follow=true,sel=null,busy=false,tried='',round=load(M.key,{targets:[]});
const found=load('mls-found',[]),mine=load('mls-mine',[]);
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const dist=(a,b)=>L.latLng(a.lat,a.lon).distanceTo([b.lat,b.lon]);
const metres=m=>m<1000?tr('{n} m',{n:Math.round(m/10)*10}):tr('{n} km',{n:(m/1000).toFixed(1)});
const label=t=>t.name?(t.name[LANG]||t.name.any||tr(KINDS[t.kind])):tr(KINDS[t.kind]||'Sight');
const hash=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),paint=f=>PAINT[theme()][(f.c??hash(f.id))%5];
let mt;function say(t,ms=5000){const m=$('msg');m.textContent=t;m.classList.remove('off');clearTimeout(mt);mt=setTimeout(()=>m.classList.add('off'),ms)}

/* ---------- the map is the colouring sheet: empty outlines wait for paint, and walking there fills them ---------- */
const map=L.map('map',{zoomControl:false,zoomAnimation:false,minZoom:12,maxZoom:19}).setView([32.0637,34.7735],15);
map.attributionControl.setPrefix(false);
for(const[n,z]of[['grey',200],['color',201]])map.createPane(n).style.zIndex=z;
for(const pane of['grey','color'])L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{pane,maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
/* one wobbly region per place, always the same shape: first an outline, later a patch of paint */
function region(p,r=p.r||130){const s=hash(p.id)%97,k=Math.cos(p.lat*Math.PI/180);return Array.from({length:48},(_,i)=>{const a=i*Math.PI/24,q=r*(1+.12*Math.sin(a*2+s)+.09*Math.sin(a*3+s*2.3)+.03*Math.sin(a*7+s));return[p.lat+Math.sin(a)*q/111320,p.lon+Math.cos(a)*q/(111320*k)]})}
function reveal(){map.getPane('color').style.clipPath='path("'+(found.map(f=>'M'+region(f).map(c=>{const q=map.latLngToLayerPoint(c);return q.x.toFixed(1)+' '+q.y.toFixed(1)}).join('L')+'Z').join('')||'M0 0Z')+'")'}
map.on('zoomend viewreset moveend',reveal);map.on('dragstart',()=>{follow=false;$('here').hidden=!me});
const pins=L.layerGroup().addTo(map),dot=L.marker([0,0],{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[34,46]}),interactive:false,zIndexOffset:900});
const isFound=t=>found.some(f=>f.id===t.id&&f.t>=(round.t||0));
function pinsNow(){pins.clearLayers();
 for(const f of found){const c=paint(f);L.polygon(region(f),{color:INK(),weight:2,fillColor:c,fillOpacity:.22,interactive:false}).addTo(pins);
  const e=el('div',{className:'pic'});e.style.setProperty('--c',c);const ok=/^data:image\/jpeg;base64,[\w+/=]+$/.test(f.pic||'');if(ok)e.style.backgroundImage=`url(${f.pic})`;
  const b=el('div',{dir:DIR});if(ok)b.append(el('img',{src:f.pic,alt:''}));b.append(label(f)+', '+new Date(f.t).toLocaleDateString(LANG==='en'?'en-GB':LANG));
  L.marker([f.lat,f.lon],{icon:L.divIcon({className:'',html:e,iconSize:[54,54]}),alt:label(f)}).bindPopup(b,{minWidth:220}).addTo(pins)}
 round.targets.forEach((t,i)=>{if(isFound(t))return;const c=paint(t),on=t.id===sel;L.polygon(region(t),{color:c,weight:on?3.5:2.5,dashArray:'2 8',lineCap:'round',fillColor:theme()==='dark'?'#231a26':'#fff',fillOpacity:on?.55:.35,interactive:false}).addTo(pins);
  const e=el('div',{className:'pin'+(on?' on':''),innerHTML:icon(t.kind)});e.style.setProperty('--c',c);L.marker([t.lat,t.lon],{icon:L.divIcon({className:'',html:e,iconSize:[42,42]}),alt:label(t),zIndexOffset:on?500:200}).on('click',()=>pick(t.id)).addTo(pins)});
 reveal()}
function pick(id){sel=id;pinsNow();panel();$('targets').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}

/* ---------- panel ---------- */
const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>';
function panel(){
 const R=round.targets,box=$('targets'),x=box.scrollLeft;box.hidden=!R.length;box.classList.toggle('many',R.length>3);
 box.replaceChildren(...R.map((t,i)=>{const ok=isFound(t),p=el('span',{className:'pot'+(ok?' in':'')});p.innerHTML=ok?TICK:icon(t.kind);
  const b=el('button',{onclick:()=>choosePlace(t)},p,el('b',{textContent:label(t)}),el('small',{textContent:ok?tr('Painted'):me?metres(dist(me,t)):''}));b.style.setProperty('--c',paint(t));b.setAttribute('aria-pressed',t.id===sel);return b}));box.scrollLeft=x;
 const t=R.find(t=>t.id===sel),c=$('cam'),left=R.filter(t=>!isFound(t));
 $('nav').hidden=!t||isFound(t);$('read').hidden=!t?.wiki;
 if(t)$('nav').href=`https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${t.lat},${t.lon}`;
 if(t?.wiki){const[l,...n]=t.wiki.split(':');$('read').href=`https://${l}.wikipedia.org/wiki/${encodeURIComponent(n.join(':').replace(/ /g,'_'))}`}
 let txt,on=false;
 if(!me)txt=tr('Finding your location');else if(busy)txt=tr('Looking for things nearby');else if(!R.length)txt=tr('Nothing here yet');
 else if(!left.length)txt=tr('Round complete');else if(!t||isFound(t))txt=tr('Choose one');
 else{const d=dist(me,t),ok=M.near+Math.min(acc,25);on=d<=ok;txt=on?tr('Open the camera'):tr('{d} until the camera opens',{d:metres(Math.max(10,d-ok))})}
 c.textContent=txt;c.disabled=!on}
function choosePlace(t){pick(t.id);follow=false;$('here').hidden=!me;me?map.fitBounds([[me.lat,me.lon],[t.lat,t.lon]],{paddingTopLeft:[50,90],paddingBottomRight:[50,50],maxZoom:18}):map.setView([t.lat,t.lon],17)}
$('cam').onclick=()=>{if(sim)ses.set('mls-sim-at',me);location.href='camera.html#'+encodeURIComponent(sel)};
$('here').onclick=()=>{follow=true;$('here').hidden=true;map.setView([me.lat,me.lon],17)};

/* ---------- walking ---------- */
let last=null;const w0=load('mls-walk',{});let walk=w0.day===day()?w0.m:0;
const showWalk=()=>$('walk').replaceChildren(sim?tr('Trial'):walk<1000?tr('{n} m',{n:Math.round(walk)}):tr('{n} km',{n:(walk/1000).toFixed(1)}),...(sim?[]:[el('small',{textContent:tr('walked today')})]));
function step(p,t){ /* count real walking only: good fixes, real movement, walking speed */
 if(sim||acc>25)return;if(!last){last={...p,t};return}const d=dist(last,p),s=(t-last.t)/1000;if(d<Math.max(10,acc*.7))return;if(d/s<3){walk+=d;save('mls-walk',{day:day(),m:walk});showWalk()}last={...p,t}}
function at(lat,lon,a,t){const first=!me;me={lat,lon};acc=a;step(me,t);dot.setLatLng([lat,lon]);if(first){dot.addTo(map);map.setView([lat,lon],mode==='tour'?15:16)}else if(follow)map.panTo([lat,lon],{animate:false});
 if(!round.targets.length||round.day!==day()&&(mode!=='tour'||round.targets.every(isFound))||round.targets.every(t=>dist(me,t)>M.max*2.5))newRound(false);
 panel()}
function locate(){if(sim)return simulate();
 if(!navigator.geolocation){say(tr("This browser doesn't share location"),9000);return}
 navigator.geolocation.watchPosition(p=>at(p.coords.latitude,p.coords.longitude,p.coords.accuracy,p.timestamp),e=>{if(!me)say(e.code===1?tr("No location access. Allow location in your browser's site settings and reload"):tr('No location yet. Step into the open and try again'),12000)},{enableHighAccuracy:true,maximumAge:3000,timeout:30000})}
function simulate(){map.on('click',e=>at(e.latlng.lat,e.latlng.lng,5,Date.now()));const p=ses.get('mls-sim-at')||{lat:32.0637,lon:34.7735};at(p.lat,p.lon,5,Date.now());say(tr('Tap the map to move there. Take yourself to one of the things'),9000)}

/* ---------- things around, from OpenStreetMap ---------- */
const SERVERS=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'];
/* ask for a wide square snapped to a half-kilometre grid, so the exact spot is not sent */
const cell=v=>Math.round(v/.005)*.005;
function query(b){return mode==='tour'
 ?`[out:json][timeout:25];(nwr[tourism~"^(attraction|artwork|museum|gallery)$"][name](${b});nwr[historic][name][historic!~"^(district|road|railway|yes|battlefield)$"](${b});nwr[amenity=fountain](${b}););out center 900;`
 :`[out:json][timeout:20];(nwr[amenity~"^(bench|drinking_water|waste_basket|fountain|bicycle_parking)$"][access!~"^(private|no)$"](${b});nwr[tourism=artwork](${b});nwr[historic~"^(memorial|monument)$"](${b}););out center 1500;`}
function read(e){const g=e.tags||{},lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;if(typeof lat!=='number'||typeof lon!=='number'||/^(private|no)$/.test(g.access||''))return null;
 const kind=/^(memorial|monument)$/.test(g.historic||'')?'memorial':g.tourism==='artwork'?'artwork':g.amenity&&ADDABLE.includes(g.amenity)?g.amenity:/^(museum|gallery)$/.test(g.tourism||'')?'museum':g.historic?'historic':g.tourism?'sight':null;if(!kind)return null;
 const p={id:e.type[0]+Number(e.id),kind,lat,lon};if(g.name){p.name={any:String(g.name)};for(const l in LANGUAGES)if(g['name:'+l])p.name[l]=String(g['name:'+l])}
 if(/^[a-z-]{2,12}:.+/.test(g.wikipedia||''))p.wiki=g.wikipedia;return p}
async function around(){
 const la=cell(me.lat),lo=cell(me.lon),key=mode+la.toFixed(3)+','+lo.toFixed(3),old=load('mls-places-'+mode,{});
 if(old.key===key&&Date.now()-old.t<7*864e5)return old.list;
 const dy=M.box,dx=dy/Math.cos(la*Math.PI/180),q=query([la-dy,lo-dx,la+dy,lo+dx].map(v=>v.toFixed(4)).join(','));
 let err;for(const s of SERVERS)try{const c=new AbortController(),k=setTimeout(()=>c.abort(),28000);const r=await fetch(s,{method:'POST',body:new URLSearchParams({data:q}),signal:c.signal});clearTimeout(k);if(!r.ok)throw Error(r.status);
  const list=(await r.json()).elements.map(read).filter(Boolean);save('mls-places-'+mode,{key,t:Date.now(),list});return list}catch(e){err=e}
 throw err}
/* things unlike each other and apart, so a round is a real walk; what was found long ago may come back */
function choose(all){
 const ago=new Map(found.map(f=>[f.id,f.t])),old=new Set(round.targets.map(t=>t.id)),count={};for(const p of all)count[p.kind]=(count[p.kind]||0)+1;
 const pool=all.map(p=>({...p,d:dist(me,p)})).filter(p=>p.d>M.min&&p.d<M.max&&!(Date.now()-(ago.get(p.id)||0)<14*864e5));
 const out=[];while(out.length<M.stops){let best=null,bs=-1e9;for(const p of pool){if(out.some(o=>o.id===p.id||dist(o,p)<M.apart))continue;
   const s=(out.some(o=>o.kind===p.kind)?mode==='tour'?-.7:-3:0)+(mode==='tour'?(p.wiki?2:0)+(p.name?.5:-1):1.6/Math.sqrt(count[p.kind]))-Math.abs(p.d-M.ideal)/M.ideal-(old.has(p.id)?1.5:0)+Math.random()*1.4;if(s>bs){bs=s;best=p}}if(!best)break;out.push(best)}
 /* list them in walking order: always the nearest next */
 const line=[];let p=me;while(out.length){out.sort((a,b)=>dist(p,a)-dist(p,b));p=out.shift();line.push(p)}
 return line.map(({d,...t},i)=>({...t,c:i,...(mode==='tour'?{r:270}:{})}))}
async function newRound(byHand){if(busy||!me)return;const k=mode+cell(me.lat)+','+cell(me.lon);if(!byHand&&tried===k)return;tried=k;busy=true;panel();
 try{const t=choose([...await around(),...(mode==='tour'?[]:mine)]);round={day:day(),t:Date.now(),targets:t};
  if(!t.length)say(mode==='tour'?tr('No sights are mapped around here. Try the sporty walk'):tr('Nothing is mapped nearby. Next to a bench or a drinking fountain, press Add a thing'),9000);
  else say(t.length===1?tr('One thing is waiting nearby'):tr('{n} things are waiting nearby. Start with the closest',{n:t.length}));
  save(M.key,round);sel=null;pick(t[0]?.id??null);if(t.length)map.fitBounds([[me.lat,me.lon],...t.map(p=>[p.lat,p.lon])],{paddingTopLeft:[50,100],paddingBottomRight:[50,50],maxZoom:17}),follow=false,$('here').hidden=false
 }catch(e){console.warn(e);if(byHand||!round.targets.length)say(tr('The map server is busy. Try a new round in a minute'),9000)}
 finally{busy=false;panel()}}
$('fresh').onclick=()=>me?newRound(true):say(tr('Waiting for your location'));
$('add').onclick=()=>{if(!me)return say(tr('Waiting for your location'));if(acc>40)return say(tr("Your location isn't precise enough yet. Wait a moment in the open"));$('adder').showModal()};
$('kinds').append(...ADDABLE.map(k=>el('button',{textContent:tr(KINDS[k]),onclick:()=>addThing(k)})),el('button',{textContent:tr('Cancel'),onclick:()=>$('adder').close()}));
function addThing(k){$('adder').close();const p={id:'m'+Date.now(),kind:k,...me};mine.push(p);save('mls-mine',mine);
 round.day=day();round.targets=[p,...round.targets.filter(t=>!isFound(t))].slice(0,M.stops).map((t,i)=>({...t,c:i}));save(M.key,round);pick(p.id);say(tr('Added to your map. You can open the camera'))}

/* ---------- menu: language and way of playing, asked once and kept ---------- */
function openMenu(){$('menu').hidden=false;$('back').hidden=!started;$('sim').checked=sim;for(const m in MODES)$(m).classList.toggle('on',m===mode);drawHero($('hero'))}
$('open').onclick=openMenu;$('back').onclick=()=>$('menu').hidden=true;
$('langs').append(...Object.entries(LANGUAGES).map(([k,l])=>{const b=el('button',{textContent:l.name,lang:k,onclick:()=>{if(k===LANG)return;setLanguage(k);ses.set('mls-menu',1);location.reload()}});b.setAttribute('aria-pressed',k===LANG);return b}));
function showTheme(){for(const k of['light','dark'])$(k).setAttribute('aria-pressed',k===theme())}showTheme();
for(const k of['light','dark'])$(k).onclick=()=>{setTheme(k,true);showTheme();drawHero($('hero'));if(started){pinsNow();panel()}};
for(const m in MODES)$(m).onclick=()=>{const same=m===mode&&$('sim').checked===sim;save('mls-mode',m);ses.set('mls-sim',$('sim').checked);setLanguage(LANG);if(started){if(same)return $('menu').hidden=true;return location.reload()}begin(m,$('sim').checked)};
function begin(m,s){started=true;mode=m;sim=s;M=MODES[m];round=load(M.key,{targets:[]});if(m==='tour'){const g=document.querySelector('.go');g.classList.add('three');g.append($('fresh'));document.querySelector('.more').hidden=true}$('menu').hidden=true;
 round.targets=round.targets.map((t,i)=>({...t,c:t.c??i}));sel=round.targets.find(t=>!isFound(t))?.id??null;showWalk();pinsNow();panel();
 if(round.targets.length&&round.targets.every(isFound))say(tr('The whole round is painted. You can start a new one'));locate()}
const again=ses.get('mls-menu');ses.set('mls-menu',0);
if(mode&&!again)begin(mode,sim);else openMenu();
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
