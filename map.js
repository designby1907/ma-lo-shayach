{
const $=i=>document.getElementById(i),el=(n,p={},...c)=>{const e=Object.assign(document.createElement(n),p);e.append(...c);return e};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ses={get:k=>{try{return JSON.parse(sessionStorage.getItem(k))}catch{return null}},set:(k,v)=>{try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}}};
translatePage();
/* street signs and traffic lights are left out on purpose: nobody should play at the edge of a road */
const KINDS={bench:'Bench',drinking_water:'Drinking fountain',waste_basket:'Bin',fountain:'Fountain',artwork:'Artwork',memorial:'Memorial',bicycle_parking:'Bike rack',museum:'Museum',historic:'Historic place',sight:'Sight',tree:'Tree',building:'Special building',place:'A place'};
const ICON={'bench': 'M4 12h24M4 17h24M7 8v18M25 8v18M4 8h24', 'drinking_water': 'M10 28V14h10v14M7 28h18M13 14V9h8c3 0 4 2 4 5M25 18v2', 'waste_basket': 'M8 11l2 17h12l2-17M6 11h20M12 7h8M13 15v9M19 15v9', 'fountain': 'M5 22h22l-3 6H8zM16 22V9M16 9c-6-4-9 2-8 7M16 9c6-4 9 2 8 7', 'artwork': 'M10 28h12v-5H10zM16 23v-7M12 16h8l-2-5h-4zM16 4a3.5 3.5 0 1 0 .1 0z', 'memorial': 'M7 28h18M10 28V24h12v4M13 24l1-17 2-3 2 3 1 17', 'bicycle_parking': 'M9 17a5 5 0 1 0 .1 0zM23 17a5 5 0 1 0 .1 0zM9 22l4-10h7l3 10M13 12l5 10 3-8M11 10h4', 'museum': 'M4 12L16 5l12 7zM8 15v9M14 15v9M19 15v9M25 15v9M4 28h24', 'historic': 'M6 28V8h4v4h4V8h4v4h4V8h4v20zM13 28v-6a3 3 0 0 1 6 0v6', 'sight': 'M16 4l3.600 7.600 8.400 1-6.200 5.700 1.700 8.200L16 22.400 8.500 26.500l1.700-8.200L4 12.600l8.400-1z'};
ICON.tree='M16 28V17M16 4a7.5 7.5 0 0 0-6 12.500c1.500 1.800 10.500 1.800 12 0A7.500 7.500 0 0 0 16 4zM10 28h12';ICON.building='M6 28V11l10-7 10 7v17zM13 28v-7h6v7M11 15h2M19 15h2';ICON.secret='M11 12a5 5 0 1 1 7.500 4.400c-1.800 1-2.500 1.800-2.500 3.900M16 26v.1';
const icon=k=>`<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]||ICON.sight}"/></svg>`;
const ADDABLE=['bench','drinking_water','waste_basket','fountain','artwork','memorial','bicycle_parking'];
const PAINT={light:['#d8432e','#0f7f74','#8a3b8f','#c9356f','#4d7a2c'],dark:['#ff7d63','#45c2b1','#cf8fe0','#ff86b0','#a5cf6b']},theme=()=>document.documentElement.dataset.theme,INK=()=>theme()==='dark'?'#f8e8e6':'#33202e';
/* how each way of playing picks its things */
const MODES={
 sport:{key:'mls-round',stops:3,min:110,max:900,ideal:320,apart:240,near:30,box:.0105},
 tour:{key:'mls-round-tour',stops:5,min:60,max:2600,ideal:800,apart:220,near:60,box:.021},
 /* on the way: things along a walk the player is making anyway */
 way:{key:'mls-round-way',stops:5,near:30,shortest:250,longest:6000}};
for(const m of Object.values(MODES))Object.assign(m,{r:80,paint:125,gap:170,leg:350,slack:110});MODES.tour.r=270;
/* test walks: opening the site once with #test makes everything close together, on this phone only, until switched off in the menu */
/* opening the link while the game is already open changes only the hash, so start over then */
addEventListener('hashchange',()=>{if(location.hash==='#test')location.reload()});
if(location.hash==='#test'){save('mls-test',true);history.replaceState(null,'',location.pathname+location.search)}
const TEST=load('mls-test',false);
if(TEST){Object.assign(MODES.sport,{min:15,max:260,ideal:60,apart:45,r:35});Object.assign(MODES.tour,{min:15,max:700,ideal:120,apart:60,r:50,near:35});Object.assign(MODES.way,{shortest:60,gap:45,leg:80,slack:50,r:35});for(const m of Object.values(MODES))m.paint=45}
let mode=load('mls-mode',null),M=MODES[mode]||MODES.sport,sim=!!ses.get('mls-sim'),started=false;
let picking=false,goal=null,me=null,acc=0,follow=true,sel=null,busy=false,tried='',round=load(M.key,{targets:[]});
const found=load('mls-found',[]),mine=load('mls-mine',[]);
/* places people discovered. The painting stays out of rounds: it is looked up here when it is needed */
const own=t=>t&&(mine.find(p=>p.id===t.id&&p.clue)||t.photo&&clues.get(t.id)),mineLite=()=>mine.filter(p=>p.lat!==undefined).map(({clue,say,focus,part,fp,about,...p})=>p);
/* clues painted from photographs, by place */
const clues=new Map();
let placing=location.hash==='#place'?load('mls-draft',null):null;
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const dist=(a,b)=>L.latLng(a.lat,a.lon).distanceTo([b.lat,b.lon]);
const metres=m=>m<1000?tr('{n} m',{n:Math.round(m/10)*10}):tr('{n} km',{n:(m/1000).toFixed(1)});
const label=t=>t.name?(t.name[LANG]||t.name.any||tr(KINDS[t.kind])):ART[t.type]?tr(ART[t.type][0]):tr(KINDS[t.kind]||'Sight');
/* Sporty is a hunt: the map shows only an area (centre z, radius r). What hides in it is told only as a hint */
const secret=t=>!!t.z&&!t.hint&&!isFound(t),spot=t=>t.z&&!isFound(t)?t.z:t;
const AREAS=['The red area','The teal area','The purple area','The pink area','The green area'],
/* a painting to look for, or one that is still being painted. Without one the game says what to look for, such as "a sculpture", but not its name */
 pictured=t=>!!own(t)||!!t.photo&&!clues.has(t.id),word=t=>ART[t.type]?tr(ART[t.type][0]):tr(KINDS[t.kind]||'Sight'),
 title=t=>!secret(t)?label(t):pictured(t)?tr(AREAS[t.c%5]):word(t),sign=t=>secret(t)&&pictured(t)?'secret':t.kind;
/* how much fun each thing is to find; bins only when there is nothing else */
/* since the thing is where the walk leads, it has to be worth it: benches, taps and plain trees only when there is little else */
const FUN={place:4.6,artwork:3,fountain:2.7,building:2.5,historic:2.5,sight:2.5,museum:2.3,tree:.3,drinking_water:.2,bench:0,bicycle_parking:-1,waste_basket:-9};
/* places of remembrance are for the tourist route, not for a hunt */
const huntable=p=>p.kind!=='memorial';
const hash=s=>[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7),paint=f=>PAINT[theme()][(f.c??hash(f.id))%5];
let mt;function say(t,ms=5000){const m=$('msg');m.textContent=t;m.classList.remove('off');clearTimeout(mt);mt=setTimeout(()=>m.classList.add('off'),ms)}

/* ---------- the map is the colouring sheet: empty outlines wait for paint, and walking there fills them ---------- */
const map=L.map('map',{zoomControl:false,zoomAnimation:false,zoomSnap:.25,minZoom:12,maxZoom:19}).setView([32.0637,34.7735],15);
map.attributionControl.setPrefix(false);
/* the panel under the map grows and shrinks: tell the map, or things end up hidden behind it */
new ResizeObserver(()=>map.invalidateSize({pan:false})).observe($('map'));
function frame(points,o){map.invalidateSize({pan:false});map.fitBounds(points,{paddingTopLeft:[48,170],paddingBottomRight:[48,60],...o})}
for(const[n,z]of[['grey',200],['color',201]])map.createPane(n).style.zIndex=z;
maplibregl.setRTLTextPlugin(new URL('vendor/maplibre/mapbox-gl-rtl-text.js',location.href).href,true).catch(()=>{});
/* the sheet is always there; the painted street is added on top once something was found */
const drawn={};let mapDown=false;
function draw(pane,kind){if(drawn[pane])return;const l=drawn[pane]=L.maplibreGL({pane,interactive:false,style:mapStyle(kind,theme(),LANG),...(pane==='grey'?{attributionControl:{customAttribution:MAP_CREDIT}}:{attributionControl:false})}).addTo(map);
 l.getMaplibreMap().on('error',e=>{console.warn('map',e.error?.message);if(!mapDown&&!l.getMaplibreMap().isSourceLoaded?.('omt')){mapDown=true;say(tr('The map is not loading. The game still works, and the map will return'),7000)}})}
draw('grey','sheet');
function redraw(){for(const[p,k]of[['grey','sheet'],['color','paint']])drawn[p]?.getMaplibreMap().setStyle(mapStyle(k,theme(),LANG))}
/* one wobbly region per place, always the same shape: first an outline, later a patch of paint */
function region(p,r=p.r||130){p={...p,...p.z};const s=hash(p.id)%97,k=Math.cos(p.lat*Math.PI/180);return Array.from({length:48},(_,i)=>{const a=i*Math.PI/24,q=r*(1+.12*Math.sin(a*2+s)+.09*Math.sin(a*3+s*2.3)+.03*Math.sin(a*7+s));return[p.lat+Math.sin(a)*q/111320,p.lon+Math.cos(a)*q/(111320*k)]})}
function reveal(){if(found.length)draw('color','paint');map.getPane('color').style.clipPath='path("'+(found.map(f=>'M'+region(f,Math.max(f.r||130,M.paint)).map(c=>{const q=map.latLngToLayerPoint(c);return q.x.toFixed(1)+' '+q.y.toFixed(1)}).join('L')+'Z').join('')||'M0 0Z')+'")'}
/* 'zoom' also fires on every step of a two-finger move, so the paint stays on its street */
map.on('zoom zoomend viewreset moveend',reveal);map.on('dragstart',()=>{follow=false;$('here').hidden=!me});
const pins=L.layerGroup().addTo(map),dot=L.marker([0,0],{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[34,46]}),interactive:false,zIndexOffset:900});
const isFound=t=>found.some(f=>f.id===t.id&&f.t>=(round.t||0));
function pinsNow(){pins.clearLayers();
 if(placing){if(placing.lat!==undefined){const e=el('div',{className:'pin on',innerHTML:icon('sight')});e.style.setProperty('--c',PAINT[theme()][0]);L.marker([placing.lat,placing.lon],{icon:L.divIcon({className:'',html:e,iconSize:[42,42]}),interactive:false}).addTo(pins)}return}
 for(const f of found){const c=paint(f);L.polygon(region(f,Math.max(f.r||130,M.paint)),{color:INK(),weight:2.5,fillColor:c,fillOpacity:.04,interactive:false}).addTo(pins);
  const e=el('div',{className:'pic'});e.style.setProperty('--c',c);const ok=/^data:image\/jpeg;base64,[\w+/=]+$/.test(f.pic||'');if(ok)e.style.backgroundImage=`url(${f.pic})`;
  const b=el('div',{dir:DIR});if(ok)b.append(el('img',{src:f.pic,alt:''}));b.append(label(f)+', '+new Date(f.t).toLocaleDateString(LANG==='en'?'en-GB':LANG));const src=/^([nwr])(\d+)$/.exec(f.id);if(src)b.append(el('a',{className:'src',textContent:tr('Where is this from?'),href:`https://www.openstreetmap.org/${{n:'node',w:'way',r:'relation'}[src[1]]}/${src[2]}`,target:'_blank',rel:'noopener'}));
  L.marker([f.lat,f.lon],{icon:L.divIcon({className:'',html:e,iconSize:[54,54]}),alt:label(f)}).bindPopup(b,{minWidth:220}).addTo(pins)}
 round.targets.forEach((t,i)=>{if(isFound(t))return;const c=paint(t),on=t.id===sel;L.polygon(region(t),{color:c,weight:on?3.5:2.5,dashArray:'2 8',lineCap:'round',fillColor:theme()==='dark'?'#231a26':'#fff',fillOpacity:on?.55:.35,interactive:false}).addTo(pins);
  const e=el('div',{className:'pin'+(on?' on':''),innerHTML:icon(sign(t))});e.style.setProperty('--c',c);const q=spot(t);L.marker([q.lat,q.lon],{icon:L.divIcon({className:'',html:e,iconSize:[42,42]}),alt:title(t),zIndexOffset:on?500:200}).on('click',()=>pick(t.id)).addTo(pins)});
 destNow();reveal()}
const FLAG='<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 28V5M9 6h15l-4 5 4 5H9"/></svg>';
function destNow(){const d=picking?goal:round.dest;if(mode!=='way'||!d)return;
 const line=[...(me?[me]:[]),...round.targets.filter(t=>!isFound(t)).map(spot),d];if(!picking)L.polyline(line.map(p=>[p.lat,p.lon]),{color:INK(),weight:3,dashArray:'1 9',lineCap:'round',interactive:false}).addTo(pins);
 L.marker([d.lat,d.lon],{icon:L.divIcon({className:'',html:`<div class="pin goal">${FLAG}</div>`,iconSize:[42,42]}),alt:tr('Destination'),zIndexOffset:400}).addTo(pins)}
function pickDest(){picking=true;goal=null;follow=false;if(me)map.setView([me.lat,me.lon],15);pinsNow();panel();say(tr('Where are you going? Tap the place on the map'),9000)}
map.on('click',e=>{const p={lat:e.latlng.lat,lon:e.latlng.lng};if(placing){Object.assign(placing,p);pinsNow();panel()}else if(picking&&me){goal=p;pinsNow();panel();const d=dist(me,p);if(d<M.shortest)say(tr('That is very close. Choose a place a little further'));else if(d>M.longest)say(tr('That is too far for a walk. Choose something closer'))}else if(sim&&started)at(p.lat,p.lon,5,Date.now())});
function pick(id){sel=id;pinsNow();panel();$('targets').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})}

/* ---------- panel ---------- */
const TICK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13l5 5L20 6"/></svg>';
function panel(){
 $('fresh').textContent=mode==='way'?tr('New place'):mode==='sport'&&round.targets.some(t=>!isFound(t))?tr('Another area'):tr('New round');
 if(picking){for(const k of['targets','nav','read','hint','fresh'])$(k).hidden=true;const d=me&&goal?dist(me,goal):0,ok=d>=M.shortest&&d<=M.longest;$('cam').disabled=!ok||busy;$('cam').textContent=busy?tr('Looking for things on the way'):!me?tr('Finding your location'):ok?tr('Walk there, {d}',{d:metres(d)}):tr('Tap your destination on the map');return}
 const at0=placing&&placing.lat!==undefined;if(placing){for(const k of['targets','nav','read','hint'])$(k).hidden=true;const o=mine.find(p=>p.id===placing.move);$('clue').hidden=!o;if(o&&clueKey!==o.id){clueKey=o.id;$('clue').querySelector('b').textContent=o.name?.any||tr('A place');$('clueSay').textContent=tr('Tap where it stands on the map');drawClue($('clue').firstChild,o,true)}$('fresh').textContent=tr('Cancel');$('cam').disabled=!at0;$('cam').textContent=at0?tr('Save it here'):tr('Tap where it stands on the map');return}
 $('fresh').hidden=false;
 const R=round.targets,box=$('targets'),x=box.scrollLeft;box.hidden=!R.length;box.classList.toggle('many',R.length>3);
 box.replaceChildren(...R.map((t,i)=>{const ok=isFound(t),p=el('span',{className:'pot'+(ok?' in':'')});p.innerHTML=ok?TICK:icon(sign(t));
  const b=el('button',{onclick:()=>choosePlace(t)},p,el('b',{textContent:title(t)}),el('small',{textContent:ok?tr('Painted'):me?metres(dist(me,spot(t))):''}));b.style.setProperty('--c',paint(t));b.setAttribute('aria-pressed',t.id===sel);return b}));
 /* areas still to come in this round */
 if(mode==='sport'&&R.length)for(let i=R.length;i<round.n;i++){const e=el('div',{className:'later',textContent:tr('Later')});box.append(e)}box.scrollLeft=x;
 const t=R.find(t=>t.id===sel),c=$('cam'),left=R.filter(t=>!isFound(t));
 $('nav').hidden=!t||isFound(t);$('read').hidden=!t?.wiki||secret(t);$('hint').hidden=!t||isFound(t)||!t.z||!nextHint(t);showClue(t);
 if(t)$('nav').href=`https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${spot(t).lat.toFixed(5)},${spot(t).lon.toFixed(5)}`;
 if(mode==='way'&&round.dest){const at5=p=>p.lat.toFixed(5)+','+p.lon.toFixed(5);$('nav').hidden=false;$('nav').href=`https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${at5(round.dest)}`+(left.length?'&waypoints='+encodeURIComponent(left.map(t=>at5(spot(t))).join('|')):'')}
 if(t?.wiki){const[l,...n]=t.wiki.split(':');$('read').href=`https://${l}.wikipedia.org/wiki/${encodeURIComponent(n.join(':').replace(/ /g,'_'))}`}
 let txt,on=false;
 if(!me)txt=tr('Finding your location');else if(busy)txt=tr('Looking for things nearby');else if(!R.length)txt=mode==='way'?tr('Nothing to find on this way'):tr('Nothing here yet');
 else if(!left.length)txt=mode==='sport'&&!complete()?tr('Choosing the next area'):tr('Round complete');else if(!t||isFound(t))txt=tr('Choose one');
 else{const d=dist(me,spot(t)),ok=(t.z?t.r:M.near)+Math.min(acc,t.z?15:25);on=d<=ok;txt=on?tr('Open the camera'):tr('{d} until the camera opens',{d:metres(Math.max(10,d-ok))})}
 c.dataset.act='';if(me&&!busy&&!on&&(complete()||round.arrived&&painted().length)){c.dataset.act='collage';txt=tr('See your collage');on=true}
 c.textContent=txt;c.disabled=!on}
function choosePlace(t){pick(t.id);follow=false;$('here').hidden=!me;me?frame([[me.lat,me.lon],[spot(t).lat,spot(t).lon]],{paddingTopLeft:[48,100],maxZoom:18}):map.setView([spot(t).lat,spot(t).lon],17)}
/* hints come one at a time and never give more than was asked for: a smaller area, then more about the thing, and only then the exact spot */
const nextHint=t=>{const o=own(t);return!t.nearer?'nearer':o&&!t.photo?o.part&&!t.whole?'whole':o.say&&!t.said?'said':!t.exact?'exact':null:!t.hint&&(t.name||t.photo)?'hint':!t.exact?'exact':null};
$('hint').onclick=()=>{const t=round.targets.find(t=>t.id===sel),k=t&&nextHint(t);if(!k)return;t[k]=1;
 if(k==='nearer'){t.r=Math.max(20,t.off||0,t.r*.5);Object.assign(t,hide(t,t.r))}if(k==='exact'){t.z={lat:t.lat,lon:t.lon};t.r=Math.max(t.road?60:20,Math.min(own(t)?.near||25,40))}if(me&&t.best)t.best=dist(me,t.z);
 save(M.key,round);pinsNow();panel();say({nearer:tr('The area is smaller now'),whole:tr('Now you can see the whole painting'),said:own(t)?.say,hint:tr('Hint: {thing}',{thing:label(t)}),exact:t.photo||!own(t)?tr('According to the map it is here. The map can be a little off'):tr('This is the exact spot')}[k],7000)};
let clueKey='';
function showClue(t){if(t&&!isFound(t))paintClue(t);const o=t&&!isFound(t)&&own(t);$('clue').hidden=!o;$('targets').classList.toggle('slim',!!o);if(!o)return;$('clue').querySelector('b').textContent=secret(t)?tr('Where is this?'):label(t);$('clueSay').textContent=t.said?o.say:t.z?tr('It hides somewhere in the outlined area'):'';const k=o.id+(t.whole||'');if(k===clueKey)return;clueKey=k;drawClue($('clue').firstChild,o,t.whole)}
$('clue').onclick=()=>{const t=placing?{id:placing.move,whole:1}:round.targets.find(t=>t.id===sel),o=own(t);if(!o)return;drawClue($('look').firstChild,o,t.whole,true);$('look').children[1].textContent=t.said?o.say:'';const q=$('credit');q.replaceChildren();if(o.photo){const a=(t,h)=>el('a',{textContent:t,href:h,target:'_blank',rel:'noopener'});q.append(tr('Painted after a photo by {name}',{name:o.photo.by||'Wikimedia Commons'})+', ',o.photo.url?a(o.photo.lic,o.photo.url):o.photo.lic,'. ',a(tr('The photo (gives the answer away)'),'https://commons.wikimedia.org/?curid='+o.photo.page))}$('look').showModal()};$('look').lastElementChild.onclick=()=>$('look').close();
$('cam').onclick=()=>{if(placing)return savePlace();if(picking)return newRound(true);if($('cam').dataset.act==='collage')return showCollage();ses.set('mls-at',{...me,acc});ses.set('mls-clue',clues.get(sel)||null);if(sim)ses.set('mls-sim-at',me);location.href='camera.html#'+encodeURIComponent(sel)};
$('here').onclick=()=>{follow=true;$('here').hidden=true;map.setView([me.lat,me.lon],17)};

/* ---------- cheers and the collage ---------- */
let ct;function cheer(big,text){if(!$('menu').hidden||document.querySelector('dialog[open]'))return;const c=$('cheer');c.hidden=true;void c.offsetWidth;c.firstChild.textContent=big;c.lastChild.textContent=text;c.hidden=false;splash($('stage'));clearTimeout(ct);ct=setTimeout(()=>c.hidden=true,5000)}
$('cheer').onclick=()=>$('cheer').hidden=true;
const painted=()=>round.targets.filter(isFound).map(t=>({...t,...found.find(f=>f.id===t.id)}));
const complete=()=>round.targets.length>0&&round.targets.every(isFound)&&(mode!=='sport'||round.targets.length>=round.n);
let picURL=null;
async function showCollage(){const L1=painted();if(!L1.length)return;const n=L1.length,m=round.m||0,facts=[n===1?tr('One place'):tr('{n} places',{n}),...(m>=50?[metres(m)]:[])];
 const c=await makeCollage(L1.map(f=>({pic:f.big||f.pic,text:label(f),color:PAINT.light[(f.c??0)%5]})),facts,new Date(Math.max(...L1.map(f=>f.t))).toLocaleDateString(LANG==='en'?'en-GB':LANG,{day:'numeric',month:'long',year:'numeric'}));
 const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));if(picURL)URL.revokeObjectURL(picURL);picURL=URL.createObjectURL(blob);keptReset($('keep'),$('keepNote'));$('sheetPic').src=picURL;$('keep').href=picURL;
 $('doneText').textContent=complete()?tr('Every place on this walk is painted. Well done!'):tr('You arrived, and painted {n} on the way',{n});
 const file=new File([blob],'paint-by-walking.jpg',{type:'image/jpeg'});$('share').hidden=!navigator.canShare?.({files:[file]});$('share').onclick=()=>navigator.share({files:[file],title:'Paint by Walking'}).catch(()=>{});
 $('after').textContent=mode==='way'?tr('New place'):tr('New round');$('after').onclick=()=>{$('done').close();$('fresh').onclick()};$('shut').onclick=()=>$('done').close();
 const got=freshStyles();if(got.length)$('doneText').textContent+=' '+got.map(n=>tr('New style: {name}. Choose it in the camera',{name:n})).join(' ');
 $('cheer').hidden=true;if(!$('done').open)$('done').showModal();splash($('done'))}

keptNote($('keep'),$('keepNote'));

/* ---------- walking ---------- */
let last=null;const w0=load('mls-walk',{});let walk=w0.day===day()?w0.m:0;
const showWalk=()=>$('walk').replaceChildren(sim?tr('Trial'):walk<1000?tr('{n} m',{n:Math.round(walk)}):tr('{n} km',{n:(walk/1000).toFixed(1)}),...(sim?[]:[el('small',{textContent:TEST?tr('test distances'):tr('walked today')})]));
function step(p,t){ /* count real walking only: good fixes, real movement, walking speed */
 if(sim||acc>25)return;if(!last){last={...p,t};return}const d=dist(last,p),s=(t-last.t)/1000;if(d<Math.max(10,acc*.7))return;if(d/s<3){const was=walk;walk+=d;save('mls-walk',{day:day(),m:walk});showWalk();if(round.targets.length){round.m=(round.m||0)+d;save(M.key,round)}const mark=MARKS.findLast(k=>was<k[0]&&walk>=k[0]);if(mark)cheer(tr('{n} km',{n:mark[0]/1000}),tr(mark[1]))}last={...p,t}}
function at(lat,lon,a,t){const first=!me;me={lat,lon};acc=a;step(me,t);follows(me,a);dot.setLatLng([lat,lon]);if(placing){if(first){dot.addTo(map);if(placing.lat===undefined&&!placing.about)map.setView([lat,lon],17)}return}if(first){dot.addTo(map);map.setView([lat,lon],mode==='tour'?15:16)}else if(follow)map.panTo([lat,lon],{animate:false});
 if(mode==='way'){if(first&&(!round.dest||round.day!==day()))pickDest();else if(!picking&&round.dest){if(!round.arrived&&dist(me,round.dest)<40+Math.min(acc,25)){round.arrived=1;save(M.key,round);const n=round.targets.filter(isFound).length;if(n){save('mls-rounds',load('mls-rounds',0)+1);showCollage()}else say(tr('You arrived'),9000);panel()}pinsNow()}}
 else if(mode==='sport'){if(round.v!==4||!round.targets.length&&!round.start||round.day!==day()||round.targets.length&&dist(me,spot(round.targets.at(-1)))>M.max*2.5)newRound(false);
  else if(!round.targets.length)giveStop({auto:true,text:tr('Somewhere in the outlined area, one thing stayed real. Go and look')});
  else if(round.targets.every(isFound)){if(!complete())giveStop({auto:true,text:tr('Well done. The next one is further along')})}else strayed()}
 else if(!round.targets.length||round.day!==day()&&(mode!=='tour'||round.targets.every(isFound))||round.targets.every(t=>dist(me,t)>M.max*2.5))newRound(false);
 panel()}
function locate(){if(sim)return simulate();
 if(!navigator.geolocation){say(tr("This browser doesn't share location"),9000);return}
 navigator.geolocation.watchPosition(p=>at(p.coords.latitude,p.coords.longitude,p.coords.accuracy,p.timestamp),e=>{if(!me)say(e.code===1?tr("No location access. Allow location in your browser's site settings and reload"):tr('No location yet. Step into the open and try again'),12000)},{enableHighAccuracy:true,maximumAge:3000,timeout:30000})}
function simulate(){const p=ses.get('mls-sim-at')||{lat:32.0637,lon:34.7735};at(p.lat,p.lon,5,Date.now());if(!picking)say(tr('Tap the map to move there. Take yourself to one of the things'),9000)}

/* ---------- things around, from OpenStreetMap ---------- */
const SERVERS=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter'];
/* ask for a wide square snapped to a half-kilometre grid, so the exact spot is not sent */
const cell=v=>Math.round(v/.005)*.005;
const YOUNG=b=>`(nwr[amenity~"^(school|kindergarten|childcare)$"](${b});nwr[leisure=playground](${b}););out bb 700;way[junction~"^(roundabout|circular)$"](${b});out bb 400;`;
function query(b){return mode==='tour'
 ?`[out:json][timeout:25];(nwr[tourism~"^(attraction|artwork|museum|gallery)$"][name](${b});nwr[historic][name][historic!~"^(district|road|railway|yes|battlefield)$"](${b});nwr[amenity=fountain](${b}););out center 900;${YOUNG(b)}`
 /* no schools, playgrounds, homes or places of worship: nobody there should find a camera pointed at them */
 :`[out:json][timeout:25];(nwr[tourism~"^(artwork|attraction|museum|gallery)$"](${b});nwr[historic][name][historic!~"^(district|road|railway|yes|battlefield)$"](${b});nwr[amenity~"^(fountain|library|theatre|arts_centre|townhall|clock)$"](${b});nwr[man_made~"^(water_tower|lighthouse|windmill|obelisk)$"](${b});node[natural=tree][name](${b});node[natural=tree][denotation~"landmark|monument"](${b}););out center 500;node[natural=tree](${b});out 300;(nwr[amenity~"^(bench|drinking_water|waste_basket|bicycle_parking)$"][access!~"^(private|no)$"](${b}););out center 900;${YOUNG(b)}`}
/* schools, kindergartens and playgrounds: nothing beside them is ever a destination */
const young=e=>/^(school|kindergarten|childcare)$/.test(e.tags?.amenity||'')?25:e.tags?.leisure==='playground'?12:0;
function beside(p,e){const b=e.bounds||{minlat:e.lat,maxlat:e.lat,minlon:e.lon,maxlon:e.lon},y=Math.max(b.minlat-p.lat,0,p.lat-b.maxlat)*111320,x=Math.max(b.minlon-p.lon,0,p.lon-b.maxlon)*111320*Math.cos(p.lat*Math.PI/180);return Math.hypot(x,y)<=young(e)}
/* sculptures often stand on a roundabout: those are found from the pavement, never from the middle of the road */
let rings=[];
const inRing=p=>rings.some(([a,b,c,d])=>p.lat>=a&&p.lat<=c&&p.lon>=b&&p.lon<=d);
function ringed(t){if(!t.road&&inRing(t)){t.road=1;if(t.near)t.near=Math.max(t.near+30,90)}return t}
const PAVEMENT=()=>tr('This one is on a roundabout. Look for it and take it from the pavement, and never walk onto the road');
function read(e){if(young(e)||e.tags?.traffic_sign||e.tags?.highway)return null;const g=e.tags||{},lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;if(typeof lat!=='number'||typeof lon!=='number'||/^(private|no)$/.test(g.access||''))return null;
 const kind=/^(memorial|monument)$/.test(g.historic||'')?'memorial':g.tourism==='artwork'?'artwork':g.amenity&&ADDABLE.includes(g.amenity)?g.amenity:/^(museum|gallery)$/.test(g.tourism||'')?'museum':g.natural==='tree'?'tree':/^(library|theatre|arts_centre|townhall|clock)$/.test(g.amenity||'')||g.man_made?'building':g.historic?'historic':g.tourism?'sight':null;if(!kind)return null;
 const p={id:e.type[0]+Number(e.id),kind,lat,lon};if(kind==='artwork'){const a=String(g.artwork_type||'').split(';')[0].trim();if(ART[a])p.type=a;else if(!g.name&&!g.wikidata&&!g.image)p.bare=1}if(g.denotation&&/landmark|monument/.test(g.denotation))p.big=1;if(g.name){p.name={any:String(g.name)};for(const l in LANGUAGES)if(g['name:'+l])p.name[l]=String(g['name:'+l])}
 if(/^[a-z-]{2,12}:.+/.test(g.wikipedia||''))p.wiki=g.wikipedia;if(/^Q\d+$/.test(g.wikidata||''))p.q=g.wikidata;const f=commonsFile(g.wikimedia_commons)||commonsFile(g.image);if(f)p.file=f;if(g.memorial||[g.name,g.description,g.inscription].some(v=>v&&REMEMBER.test(v)))p.kind='memorial';return p}
const missing=new Set(load('mls-missing',[]));
async function around(){
 const la=cell(me.lat),lo=cell(me.lon),dy=M.box,dx=dy/Math.cos(la*Math.PI/180),g=.005,out=(f,a,b,m)=>f((f===Math.floor?Math.min(a,b)-m:Math.max(a,b)+m)/g)*g;
 const box=(mode==='way'?[out(Math.floor,me.lat,goal.lat,.0015),out(Math.floor,me.lon,goal.lon,.0015),out(Math.ceil,me.lat,goal.lat,.0015),out(Math.ceil,me.lon,goal.lon,.0015)]:[la-dy,lo-dx,la+dy,lo+dx]).map(v=>v.toFixed(4)).join(','),key='6'+mode+box,old=load('mls-places-'+mode,{});
 if((old.key===key||mode==='sport'&&old.key?.[0]==='6'&&old.at&&dist(me,old.at)<450)&&Date.now()-old.t<7*864e5){rings=old.rings||[];/* the photographs were not answered last time: ask again, but not all the time */if(old.dry&&Date.now()-old.dry>6e5){old.dry=Date.now();try{await photos(old.list);old.dry=0}catch(e){console.warn('photos',e)}save('mls-places-'+mode,old)}return old.list.filter(p=>!missing.has(p.id))}
 const q=query(box);
 let err;for(const s of SERVERS)try{const c=new AbortController(),k=setTimeout(()=>c.abort(),28000);const send=data=>fetch(s,{method:'POST',body:new URLSearchParams({data}),signal:c.signal});let r=await send(q);/* 400 means the server did not understand the question: ask the shorter one, without schools */if(r.status===400)r=await send(q.replace(YOUNG(box),''));clearTimeout(k);if(!r.ok)throw Error(r.status);
  const seen=new Set();const E=(await r.json()).elements,Y=E.filter(young);rings=E.filter(e=>e.tags?.junction&&e.bounds).map(({bounds:b})=>[b.minlat,b.minlon,b.maxlat,b.maxlon].map(v=>+v.toFixed(5)));let list=E.map(read).filter(p=>p&&!seen.has(p.id)&&seen.add(p.id)&&!Y.some(e=>beside(p,e)));/* without photographs the game still works, with hints in words */let dry=0;try{list=await photos(list)}catch(e){console.warn('photos',e);dry=Date.now()}save('mls-places-'+mode,{key,rings,dry,at:{lat:la,lon:lo},t:Date.now(),list});return list.filter(p=>!missing.has(p.id))}catch(e){err=e}
 throw err}
/* photographs of the places, and a second opinion about where they stand. A photograph counts only when a person linked it to this very place,
   its licence is free, and the sources agree: Wikidata puts the place within 150 m of the map, and the photo was taken within 250 m of it */
async function ask(host,o){const r=await fetch(`https://${host}/w/api.php?`+new URLSearchParams({format:'json',origin:'*',...o}),{signal:AbortSignal.timeout?.(12000)});if(!r.ok)throw Error(host+' '+r.status);return r.json()}
const lots=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,i*n+n)),plain=h=>new DOMParser().parseFromString(String(h||''),'text/html').body.textContent.replace(/\s+/g,' ').trim();
async function photos(list){
 const val=(e,k)=>(e.claims?.[k]||[]).map(c=>c.mainsnak?.datavalue?.value).filter(Boolean);
 for(const some of lots(list.filter(p=>p.q),50)){const E=(await ask('www.wikidata.org',{action:'wbgetentities',ids:some.map(p=>p.q).join('|'),props:'claims|labels',languages:'he|en'})).entities||{};
  for(const p of some){const e=E[p.q];if(!e)continue;const c=val(e,'P625')[0];if(c)p.off=Math.round(dist(p,{lat:c.latitude,lon:c.longitude}));p.file??=val(e,'P18')[0];
   const names=Object.entries(e.labels||{}).map(([l,v])=>[l,v.value]);if(!p.name&&names.length)p.name=Object.assign({any:names[0][1]},Object.fromEntries(names));
   /* made to commemorate, or a memorial by type */
   if(val(e,'P547').length||val(e,'P31').some(v=>/^(Q5003624|Q575759|Q721747)$/.test(v.id))||names.some(n=>REMEMBER.test(n[1])))p.kind='memorial'}}
 const want=list.filter(p=>p.file&&!(p.off>150));
 for(const some of lots(want,50)){const d=(await ask('commons.wikimedia.org',{action:'query',titles:some.map(p=>'File:'+p.file).join('|'),prop:'imageinfo|coordinates',iiprop:'url|mime|extmetadata',iiextmetadatafilter:'LicenseShortName|LicenseUrl|Artist',iiurlwidth:500,colimit:'max'})).query||{};
  const back=new Map((d.normalized||[]).map(n=>[n.from,n.to])),by=new Map(Object.values(d.pages||{}).map(p=>[p.title,p]));
  for(const p of some){const f=by.get(back.get('File:'+p.file)||'File:'+p.file),i=f?.imageinfo?.[0],m=i?.extmetadata||{},lic=plain(m.LicenseShortName?.value),c=f?.coordinates?.[0];
   if(!i||i.mime!=='image/jpeg'||!FREE.test(lic)||!/^https:\/\/(thumb|upload)\.wikimedia\.org\//.test(i.thumburl||'')||c&&dist(p,{lat:c.lat,lon:c.lon})>250)continue;
   p.photo={u:i.thumburl,by:plain(m.Artist?.value).slice(0,60),lic,url:/^https?:\/\//.test(m.LicenseUrl?.value||'')?m.LicenseUrl.value:'',page:Number(f.pageid)};
   /* the less the sources agree, the larger the area and the more forgiving the arrival */
   p.off??=0;p.near=(/^(building|museum|historic|sight)$/.test(p.kind)?120:60)+p.off;if(p.off>15)p.hr=Math.min(160,M.r+p.off)}}
 for(const p of list){delete p.file;delete p.q}return list}
/* paint the photograph in the player's own style; the painting is the clue */
let painter=null,painting='';
async function paintClue(t){if(!t?.photo||clues.has(t.id)||painting===t.id)return;painting=t.id;
 try{const i=new Image();i.crossOrigin='anonymous';i.src=t.photo.u;await i.decode();const f=Math.min(1,640/Math.max(i.width,i.height)),w=Math.round(i.width*f),h=Math.round(i.height*f),c=el('canvas',{width:w,height:h}),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,w,h);
  const s=el('canvas',{width:64,height:64}),sg=s.getContext('2d');sg.drawImage(c,0,0,64,64);const out=el('canvas',{width:2,height:2});painter=painter||{c:out,p:Painter(out)};if(!painter.p)throw Error('no webgl');let st=load('mls-style',0);if(!styleOpen(st))st=0;painter.p.paint(c,st,0,0,1,openUp(sg.getImageData(0,0,64,64).data));
  clues.set(t.id,{id:t.id,clue:painter.c.toDataURL('image/jpeg',.8),near:t.near,photo:t.photo})}catch(e){console.warn('clue',e);clues.set(t.id,null)}
 painting='';panel()}
const rested=p=>TEST||!(Date.now()-(found.find(f=>f.id===p.id)?.t||0)<14*864e5);
/* sights for a tourist: many random sets are tried, and the one that is both interesting and walkable in one line wins */
function route(set){const left=[...set],line=[];let p=me,len=0;while(left.length){left.sort((a,b)=>dist(p,a)-dist(p,b));len+=dist(p,left[0]);p=left.shift();line.push(p)}return{line,len}}
function choose(all){
 const old=new Set(round.targets.map(t=>t.id)),pool=all.map(p=>({...p,d:dist(me,p)})).filter(p=>p.d>M.min&&p.d<M.max&&rested(p)).map(p=>({...p,s:(p.wiki?2:0)+(p.kind==='memorial'?-1.2:p.photo?3:0)+(p.name?.5:-1)-(old.has(p.id)?1.5:0)}));
 let best=null,bs=-1e9;for(let k=0;k<120;k++){const set=[];let p=me;
  while(set.length<M.stops){let b=null,v=-1e9;for(const c of pool){if(set.some(o=>o.id===c.id||dist(o,c)<M.apart))continue;const x=c.s-(set.some(o=>o.kind===c.kind)?.7:0)-dist(p,c)/M.ideal+Math.random()*2.2;if(x>v){v=x;b=c}}if(!b)break;set.push(b);p=b}
  if(!set.length)break;const r=route(set),v=set.reduce((a,c)=>a+c.s,0)+set.length*1.5-r.len/M.ideal*1.3;if(v>bs){bs=v;best=r.line}}
 return(best||[]).map(({d,s,...t},i)=>({...t,c:i,r:M.r}))}

/* ---------- Sporty: one area at a time, each chosen from where the player is and where they are heading ---------- */
/* the last stretch of the walk, kept while the camera page is open */
let trail=ses.get('mls-trail')||[];
function follows(p,a){if(a>35)return;const l=trail.at(-1);if(l&&dist(l,p)<Math.max(8,a*.5))return;trail=[...trail,{lat:p.lat,lon:p.lon,t:Date.now()}].filter(q=>Date.now()-q.t<9e5).slice(-14);ses.set('mls-trail',trail)}
const to=(a,b)=>[(b.lon-a.lon)*Math.cos(a.lat*Math.PI/180),b.lat-a.lat],toward=(v,w)=>{const n=Math.hypot(...v)*Math.hypot(...w);return n?(v[0]*w[0]+v[1]*w[1])/n:0};
/* direction of walking: from where the player was some 40 to 100 metres ago to where they are now */
function heading(){const far=TEST?25:45,from=[...trail].reverse().find(q=>dist(q,me)>=far);return from?to(from,me):null}
function nextStop(all,{skip=[],ahead=false}={}){
 const h=heading(),R=round.targets,last=R.length>=round.n-1,start=round.start||me,used=new Set([...R.map(t=>t.id),...skip]);
 /* places with a painting come first. The others fill in when there is none within a walk, or only by turning back */
 const painting=p=>p.photo||p.kind==='place',pick1=(bins,only)=>{let best=null,bs=-1e9;for(const p of all){if(only&&!painting(p))continue;if(used.has(p.id)||!bins&&p.kind==='waste_basket'||!rested(p))continue;const d=dist(me,p);if(d<M.min||d>M.max||R.some(o=>dist(o,p)<M.apart*.6))continue;
   const way=h?toward(h,to(me,p)):0;if(ahead&&way<.35||only&&way<-.35)continue;const home=dist(p,start);
   const s=(FUN[p.kind]??0)*.9+(p.kind==='tree'&&(p.name||p.big)?1:0)+(p.photo?1.5:0)-(p.bare?4:0)-(R.some(o=>o.kind===p.kind)?1.6:0)-Math.abs(d-M.ideal)/M.ideal*1.3+way*(last&&!ahead?.6:1.6)-Math.max(0,-.35-way)*(last?5:9)-(last?home/M.ideal*1.7:Math.max(0,home-1.8*M.ideal)/M.ideal)+Math.random();if(s>bs){bs=s;best=p}}return best};
 const p=pick1(false,true)||pick1(false)||(R.length?null:pick1(true));return p&&{id:p.id,kind:p.kind,lat:p.lat,lon:p.lon,...(p.name?{name:p.name}:{}),...(p.type?{type:p.type}:{}),...(p.wiki?{wiki:p.wiki}:{}),...(p.big?{big:p.big}:{}),...(p.near?{near:p.near}:{}),...(p.photo?{photo:p.photo,off:p.off}:{}),...hide(p)}}
/* place: which of the round's areas is being filled; used for the next one, for another one, and when the player goes elsewhere */
let deciding=false,quietUntil=0;
async function giveStop({skip=[],ahead=false,text,auto=false}={}){if(deciding||!me||auto&&Date.now()<quietUntil)return false;deciding=true;
 try{const all=[...await around(),...mineLite()].filter(huntable),open=round.targets.filter(isFound),was=round.targets.find(t=>!isFound(t));const keep=round.targets;round.targets=open;const t=nextStop(all,{skip:[...(round.no||[]),...skip],ahead});
  if(!t){quietUntil=Date.now()+45000;round.targets=keep;if(!was&&open.length){round.n=open.length;save(M.key,round);showCollage()}return false}
  ringed(t);round.targets=[...open,{...t,c:open.length,best:dist(me,t.z)}];save(M.key,round);pick(t.id);frame([[me.lat,me.lon],...region(t)],{maxZoom:17.5});follow=false;$('here').hidden=false;const what=pictured(t)?'':tr('This time: {thing}',{thing:word(t)});text=[t.road?PAVEMENT():text,what].filter(Boolean).join('. ');if(text)say(text,t.road?11000:8000);return true}
 catch(e){console.warn(e);quietUntil=Date.now()+30000;say(tr('The map server is busy. Try a new round in a minute'),9000);return false}finally{deciding=false;panel()}}
/* an area never moves while the player is walking to it. Only when they clearly leave it behind is it exchanged for one ahead */
function strayed(){const t=round.targets.find(t=>!isFound(t));if(!t?.z||deciding||busy||acc>35)return;const d=dist(me,t.z);if(d<(t.best??1e9)){t.best=d;return}
 const h=heading();if(d<=t.r+20||d-t.best<(TEST?40:100)||!h||toward(h,to(me,t.z))>-.1)return;t.best=d-(TEST?15:40);giveStop({auto:true,skip:[t.id],ahead:true,text:tr('Going another way? Here is something in your direction')})}
/* a search area around the thing, but never centred on it */
function hide(t,r=t.hr?TEST?Math.min(t.hr,45):t.hr:M.r){const a=Math.random()*6.283,q=r*(.2+Math.random()*.35);return{r,z:{lat:t.lat+Math.sin(a)*q/111320,lon:t.lon+Math.cos(a)*q/(111320*Math.cos(t.lat*Math.PI/180))}}}
/* along the walk: one area for each stretch of it, and never a real detour */
function chooseWay(all){
 const D=dist(me,goal),n=Math.max(1,Math.min(M.stops,Math.round(D/M.leg))),room=Math.max(M.slack,D*.14),ago=new Map(found.map(f=>[f.id,f.t])),out=[];
 const pool=all.filter(p=>p.kind!=='waste_basket'&&(TEST||!(Date.now()-(ago.get(p.id)||0)<14*864e5))).map(p=>{const a=dist(me,p),b=dist(p,goal);return{...p,extra:a+b-D,f:(a*a-b*b+D*D)/(2*D*D)}}).filter(p=>p.extra<room&&p.f>.08&&p.f<.97);
 for(let i=0;i<n;i++){let best=null,bs=-1e9;for(const p of pool){if(p.f<i/n||p.f>=(i+1)/n||out.some(o=>dist(o,p)<M.gap))continue;
   const s=(FUN[p.kind]??0)*.9+(p.kind==='tree'&&(p.name||p.big)?1:0)+(p.photo||p.kind==='place'?6:0)-(p.bare?4:0)-(out.some(o=>o.kind===p.kind)?1.6:0)-p.extra/room+Math.random()*1.4;if(s>bs){bs=s;best=p}}if(best)out.push(best)}
 return out.sort((a,b)=>a.f-b.f).map(({f,extra,...t},i)=>({...t,c:i,...hide(t)}))}
async function newRound(byHand){if(busy||!me)return;const k=mode+cell(me.lat)+','+cell(me.lon);if(!byHand&&tried===k)return;tried=k;busy=true;panel();
 if(mode==='sport'){round={v:4,n:M.stops,test:TEST,day:day(),t:Date.now(),start:{...me},targets:[]};sel=null;if(!await giveStop({text:tr('Somewhere in the outlined area, one thing stayed real. Go and look')})&&!round.targets.length){save(M.key,round);pick(null);say(tr('Nothing is mapped nearby. Add a place of your own from the menu'),9000)}busy=false;panel();return}
 try{const t=mode==='way'?chooseWay([...await around(),...mineLite()].filter(huntable)):choose(await around());t.forEach(ringed);const extra=mode==='way'?{dest:goal}:{};picking=false;round={...extra,test:TEST,v:3,day:day(),t:Date.now(),targets:t};
  if(!t.length)say(mode==='way'?tr('Nothing is mapped along this way. Have a good walk, or choose another destination'):mode==='tour'?tr('No sights are mapped around here. Try the sporty walk'):tr('Nothing is mapped nearby. Add a place of your own from the menu'),9000);
  else say(mode!=='tour'?tr('Somewhere in each outlined area, one thing stayed real. Go and look'):t.length===1?tr('One thing is waiting nearby'):tr('{n} things are waiting nearby. Start with the closest',{n:t.length}));
  save(M.key,round);sel=null;pick(t[0]?.id??null);if(t.length||round.dest)busy=false,panel(),frame([[me.lat,me.lon],...(round.dest?[[round.dest.lat,round.dest.lon]]:[]),...t.map(p=>[spot(p).lat,spot(p).lon])],{maxZoom:17}),follow=false,$('here').hidden=false
 }catch(e){console.warn(e);if(byHand||!round.targets.length)say(tr('The map server is busy. Try a new round in a minute'),9000)}
 finally{busy=false;panel()}}
$('fresh').onclick=()=>{if(placing)return leavePlacing();if(!me)return say(tr('Waiting for your location'));if(mode==='way')return pickDest();const t=mode==='sport'&&round.targets.find(t=>!isFound(t));
 if(t){round.no=[...(round.no||[]),t.id];giveStop({text:tr('Another area. One thing in it stayed real')}).then(ok=>{if(!ok&&round.targets.some(q=>q.id===t.id))say(tr('There is nothing else nearby'))})}else newRound(true)};
/* ---------- places people discover ---------- */
const store=()=>{try{localStorage.setItem('mls-mine',JSON.stringify(mine));return true}catch{return false}};
function leavePlacing(){try{localStorage.removeItem('mls-draft')}catch{}ses.set('mls-menu',1);history.replaceState(null,'',location.pathname+location.search);location.reload()}
/* a place already here gets its pin for the first time, or a better one */
function movePlace(p){save('mls-draft',{move:p.id,...(p.lat!==undefined?{lat:p.lat,lon:p.lon}:p.about?{about:p.about}:{})});location.hash='#place';location.reload()}
function savePlace(){const old=mine.find(p=>p.id===placing.move);if(old){old.lat=placing.lat;old.lon=placing.lon;delete old.about;store();ses.set('mls-placed',1);return leavePlacing()}
 const{acc:_,...d}=placing;mine.push({id:'m'+Date.now(),kind:'place',...d});try{localStorage.removeItem('mls-draft')}catch{}
 if(!store()){mine.pop();save('mls-draft',placing);return say(tr('There is no room left on this phone. Delete a place first'),8000)}ses.set('mls-placed',1);leavePlacing()}
function showMine(){const L1=mine.filter(p=>p.clue);$('mineNote').textContent=L1.length?tr('They join your walks. They are kept only in this browser, so save them to a file too'):tr('Nothing here yet');$('mineOut').disabled=!L1.length;$('mineGps').hidden=!L1.some(p=>p.lat===undefined&&p.fp);
 $('mineList').replaceChildren(...L1.map(p=>{const c=el('canvas',{width:160,height:160}),b=el('button',{textContent:tr('Delete')});let sure=false;b.onclick=()=>{if(!sure){sure=true;b.textContent=tr('Really delete?');return}mine.splice(mine.indexOf(p),1);store();showMine()};drawClue(c,p,true);const m=el('button',{textContent:p.lat===undefined?tr('Mark on the map'):tr('Move the pin'),className:p.lat===undefined?'main':'',onclick:()=>movePlace(p)});return el('div',{className:'mineRow'},c,el('b',{textContent:p.name?.any||tr('A place')}),m,b)}));
 const n=L1.filter(p=>p.lat===undefined).length;if(n)$('mineNote').textContent=n===1?tr('One place still needs its spot on the map'):tr('{n} places still need their spot on the map',{n})}
$('mineOpen').onclick=()=>{showMine();$('mineBox').showModal()};$('mineShut').onclick=()=>$('mineBox').close();
$('mineOut').onclick=()=>{const u=URL.createObjectURL(new Blob([JSON.stringify({paintByWalking:1,places:mine.filter(p=>p.clue)})],{type:'application/json'}));el('a',{href:u,download:'paint-by-walking-places.json'}).click();setTimeout(()=>URL.revokeObjectURL(u),9000)};
/* the photos these places were made from still know where they were taken: match them by how they look and take the location */
$('mineGps').onclick=()=>$('mineShots').click();
$('mineShots').onchange=async e=>{const F=[...e.target.files];e.target.value='';if(!F.length)return;$('mineGps').disabled=true;let blind=0,other=0;const got=new Map();
 for(const[i,f]of F.entries()){$('mineNote').textContent=tr('Looking at photo {n} of {m}',{n:i+1,m:F.length});try{const g=await gpsOf(f);if(!g){blind++;continue}const l=await looks(f);let best=null,b=60;for(const p of mine)for(const[k,q]of(p.fp||[]).entries()){const d=unlike(l,q);if(d<b){b=d;best=[p,k]}}if(!best){other++;continue}const was=got.get(best[0]);if(!was||best[1]<was.k)got.set(best[0],{...g,k:best[1]})}catch{other++}}
 let n=0;for(const[p,g]of got)if(p.lat===undefined){p.lat=+g.lat.toFixed(6);p.lon=+g.lon.toFixed(6);delete p.about;n++}store();$('mineGps').disabled=false;showMine();
 const left=mine.filter(p=>p.clue&&p.lat===undefined).length;$('mineNote').textContent=[n?tr('{n} places got their location from the photos',{n}):'',blind?tr('In {n} photos the phone hid the location. Try choosing them through My files, or mark on the map',{n:blind}):'',other?tr('{n} photos did not match a place',{n:other}):'',left?tr('{n} places still need their spot on the map',{n:left}):''].filter(Boolean).join('. ')};
$('mineIn').onclick=()=>$('mineFile').click();
/* a file may come from someone else: take only what a place is made of */
const num=(v,a,b)=>typeof v==='number'&&v>=a&&v<=b,clean=p=>p&&/^m\d{1,16}$/.test(p.id)&&(num(p.lat,-90,90)&&num(p.lon,-180,180)||p.lat===undefined)&&CLUE.test(p.clue||'')&&p.clue.length<4e5?{id:p.id,kind:'place',...(p.lat!==undefined?{lat:p.lat,lon:p.lon}:Array.isArray(p.about)&&num(p.about[0],-90,90)&&num(p.about[1],-180,180)?{about:p.about.slice(0,2)}:{}),clue:p.clue,part:p.part===true,hr:num(p.hr,20,300)?p.hr:90,near:num(p.near,20,300)?p.near:60,...(Array.isArray(p.focus)&&p.focus.length===3&&p.focus.every(v=>num(v,0,1))&&p.focus[2]>.05?{focus:p.focus}:{part:false}),...(Array.isArray(p.fp)&&p.fp.length<7&&p.fp.every(f=>/^[0-9a-f]{64}$/.test(f))?{fp:p.fp}:{}),...(typeof p.name?.any==='string'?{name:{any:p.name.any.slice(0,40)}}:{}),...(typeof p.say==='string'?{say:p.say.slice(0,120)}:{})}:null;
$('mineFile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let n=0,full=false;try{for(const q of JSON.parse(await f.text()).places){const p=clean(q);if(!p||mine.some(m=>m.id===p.id))continue;mine.push(p);if(!store()){mine.pop();full=true;break}n++}showMine();const more=mine.some(p=>p.clue&&p.lat===undefined)?'. '+$('mineNote').textContent:'';$('mineNote').textContent=full?tr('There is no room left on this phone. Delete a place first'):tr('{n} new places were added',{n})+more}catch{$('mineNote').textContent=tr('This file does not hold places')}};

/* ---------- menu: language and way of playing, asked once and kept ---------- */
function openMenu(){$('styleNote').hidden=true;fillStyles($('styles'),()=>$('styleNote').hidden=true,t=>{$('styleNote').textContent=t;$('styleNote').hidden=false});$('menu').hidden=false;$('testRow').hidden=!TEST;$('back').hidden=!started;$('sim').checked=sim;for(const m in MODES)$(m).classList.toggle('on',m===mode);drawHero($('hero'))}
$('open').onclick=openMenu;$('back').onclick=()=>$('menu').hidden=true;
$('langs').append(...Object.entries(LANGUAGES).map(([k,l])=>{const b=el('button',{textContent:l.name,lang:k,onclick:()=>{if(k===LANG)return;setLanguage(k);ses.set('mls-menu',1);location.reload()}});b.setAttribute('aria-pressed',k===LANG);return b}));
function showTheme(){for(const k of['light','dark'])$(k).setAttribute('aria-pressed',k===theme())}showTheme();
for(const k of['light','dark'])$(k).onclick=()=>{setTheme(k,true);showTheme();redraw();drawHero($('hero'));if(started){pinsNow();panel()}};
/* someone who never played sees a short example first, then lands in the mode they chose */
const novice=()=>!TEST&&!load('mls-learned',false)&&!found.length;
$('now').onclick=()=>{setLanguage(LANG);location.href='camera.html#here'};
for(const m in MODES)$(m).onclick=()=>{if(novice()){save('mls-mode',m);ses.set('mls-sim',$('sim').checked);setLanguage(LANG);location.href='camera.html#learn';return}const same=m===mode&&$('sim').checked===sim;save('mls-mode',m);ses.set('mls-sim',$('sim').checked);setLanguage(LANG);if(started){if(same)return $('menu').hidden=true;return location.reload()}begin(m,$('sim').checked)};
function begin(m,s){started=true;mode=m;sim=s;M=MODES[m];round=load(M.key,{targets:[]});if(m==='sport'&&round.v!==4)round={targets:[]};if(!!round.test!==TEST)round={targets:[]};$('menu').hidden=true;if(ses.get('mls-dropped')){ses.set('mls-dropped',0);setTimeout(()=>say(tr('Thanks. That place is off your map')),600)}
 round.targets=round.targets.map((t,i)=>({...t,c:t.c??i}));sel=round.targets.find(t=>!isFound(t))?.id??null;showWalk();pinsNow();panel();
 if(complete()){if(location.hash==='#collage')showCollage();else say(tr('The whole round is painted. You can start a new one'))}if(location.hash)history.replaceState(null,'',location.pathname+location.search);locate()}
$('test').onchange=()=>{save('mls-test',false);ses.set('mls-menu',1);location.reload()};
const again=ses.get('mls-menu')||location.hash==='#menu';ses.set('mls-menu',0);if(location.hash==='#menu')history.replaceState(null,'',location.pathname+location.search);
if(placing){started=true;mode??='sport';$('walk').hidden=true;if(placing.lat!==undefined)map.setView([placing.lat,placing.lon],18);else if(placing.about)map.setView(placing.about,17);pinsNow();panel();locate();say(placing.lat!==undefined?tr('Is the pin where it stands? Tap the map to correct it'):tr('Tap the exact place where it stands'),9000)}
else if(mode&&!again)begin(mode,sim);else openMenu();
if(ses.get('mls-placed')){ses.set('mls-placed',0);$('mineOpen').onclick()}
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
}
