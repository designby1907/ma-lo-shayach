/* Rewards: paint drops, encouraging words, and the collage that ends a walk. Used by the map and the camera. */
const POTS=['#d8432e','#0f7f74','#8a3b8f','#f58fae','#ff9d86','#7fb069','#ffd48a'];
/* drops of paint flying out of the middle of a box */
function splash(box){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const s=document.createElement('div');s.className='splash';s.setAttribute('aria-hidden','true');
 for(let i=0;i<26;i++){const d=document.createElement('i'),a=i*2.4,r=70+(i*53)%130,z=9+(i*7)%20;d.style.cssText=`width:${z}px;height:${z*(.8+(i%3)*.25)}px;background:${POTS[i%POTS.length]};--x:${Math.cos(a)*r}px;--y:${Math.sin(a)*r*.8}px;animation-delay:${(i%5)*35}ms`;s.append(d)}
 box.append(s);setTimeout(()=>s.remove(),1700);
 try{navigator.vibrate?.([40,60,40])}catch{}}
/* distances worth a cheer, once each per day */
const MARKS=[[500,'Half a kilometre already'],[1000,'A whole kilometre on foot'],[2000,'Two kilometres. The shoes are earning their colours'],[3000,'Three kilometres. You are on a roll'],[5000,'Five kilometres. That is a real walk'],[7500,'Seven and a half kilometres. Impressive'],[10000,'Ten kilometres! Time for some water and a rest']];
const CHEERS=['Sharp eye!','Another corner in colour','Spot on!','The street looks better already','Well found!'];
const TOTALS={1:'Your very first painting!',5:'Five paintings already!',10:'Ten paintings. You are an artist!',25:'Twenty-five paintings. A real collection!',50:'Fifty paintings. That is a museum!',100:'One hundred paintings. Incredible!'};
const cheerFor=total=>tr(TOTALS[total]||CHEERS[total%CHEERS.length]);

/* ---------- styles earned by walking (never sold): opened by finishing rounds or painting enough ---------- */
const kept=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const LOCKED={3:{name:'Pencil',how:'After your first round',ok:()=>kept('mls-rounds',0)>=1},4:{name:'Neon',how:'After 10 paintings',ok:()=>kept('mls-total',0)>=10}};
const styleOpen=i=>!LOCKED[i]||kept('mls-test',false)===true||LOCKED[i].ok();
const STYLES=['Impressionism','Cubism','Anime','Pencil','Neon'].map(n=>tr(n)),SWATCH=['repeating-linear-gradient(100deg,#ff9d86 0 5px,#ffcdb8 5px 9px,#8a5a9c 9px 13px,#7fb069 13px 18px)','conic-gradient(from 20deg at 40% 60%,#d8432e 0 70deg,#ffcdb8 0 150deg,#0f7f74 0 220deg,#f58fae 0 300deg,#8a5a9c 0)','linear-gradient(90deg,#f58fae 0 33%,#ffe2cf 0 66%,#7fb069 0)','repeating-linear-gradient(120deg,#55555f 0 1px,#fbf8f1 1px 5px)','linear-gradient(90deg,#140a26 0 12%,#ff2a8c 0 18%,#140a26 0 42%,#1fe0ff 0 48%,#140a26 0 74%,#45ff8d 0 80%,#140a26 0)'];
/* the same picker in the menu and in the camera; the choice is kept */
function fillStyles(box,chosen,explain){box.replaceChildren(...STYLES.map((n,i)=>{const b=document.createElement('button'),sw=document.createElement('i');b.type='button';sw.style.background=SWATCH[i];b.append(sw,n);b.setAttribute('aria-pressed',i===kept('mls-style',0));
 if(!styleOpen(i)){b.classList.add('locked');b.setAttribute('aria-label',n+'. '+tr(LOCKED[i].how))}
 b.onclick=()=>{if(!styleOpen(i))return explain(tr(LOCKED[i].how));try{localStorage.setItem('mls-style',i)}catch{}for(const c of box.children)c.setAttribute('aria-pressed',c===b);b.scrollIntoView({block:'nearest',inline:'center'});chosen(i)};return b}))}
/* names of styles that were just earned, told once */
function freshStyles(){const told=kept('mls-told',[]),now=Object.keys(LOCKED).filter(i=>LOCKED[i].ok()&&!told.includes(i));if(now.length)try{localStorage.setItem('mls-told',JSON.stringify([...told,...now]))}catch{}return now.map(i=>tr(LOCKED[i].name))}

/* ---------- the collage: one sheet divided like the logo, each part holding the painting from one place ---------- */
const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
const SHEETS={
 1:[[[0,0],[1,0],[1,1],[0,1]]],
 2:[[[0,0],[1,0],[1,.44],[0,.56]],[[0,.56],[1,.44],[1,1],[0,1]]],
 3:[[[0,0],[1,0],[1,.48],[0,.57]],[[0,.57],mix([0,.57],[1,.48],.46),[.55,1],[0,1]],[mix([0,.57],[1,.48],.46),[1,.48],[1,1],[.55,1]]],
 4:[[[0,0],[.45,0],mix([0,.47],[1,.54],.54),[0,.47]],[[.45,0],[1,0],[1,.54],mix([0,.47],[1,.54],.54)],[[0,.47],mix([0,.47],[1,.54],.43),[.54,1],[0,1]],[mix([0,.47],[1,.54],.43),[1,.54],[1,1],[.54,1]]],
 5:[[[0,0],[.55,0],mix([0,.37],[1,.31],.46),[0,.37]],[[.55,0],[1,0],[1,.31],mix([0,.37],[1,.31],.46)],[[0,.37],[1,.31],[1,.68],[0,.64]],[[0,.64],mix([0,.64],[1,.68],.45),[.55,1],[0,1]],[mix([0,.64],[1,.68],.45),[1,.68],[1,1],[.55,1]]]};
/* the same gentle wave bends every seam, so neighbouring parts always meet */
const bend=([x,y])=>[x+.034*Math.sin(y*8+1)*4*x*(1-x),y+.03*Math.sin(x*7.5+.6)*4*y*(1-y)];
function cellPath(poly,X,Y,W,H){const p=new Path2D();poly.forEach((a,i)=>{const b=poly[(i+1)%poly.length];for(let k=0;k<16;k++){const[x,y]=bend(mix(a,b,k/16));i||k?p.lineTo(X+x*W,Y+y*H):p.moveTo(X+x*W,Y+y*H)}});p.closePath();return p}
const picture=src=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src});
/* items: [{pic, text, color}], facts: line of text. Returns a canvas. No location is written on it. */
async function makeCollage(items,facts,date){
 await Promise.all(['600 40px Fredoka','700 40px Fredoka','600 30px Assistant'].map(f=>document.fonts.load(f,'Paint אבג').catch(()=>{})));
 const c=document.createElement('canvas');c.width=1080;c.height=1350;const g=c.getContext('2d'),INK='#33202e',M=44,W=1080-2*M,H=1060;
 g.fillStyle='#fff';g.fillRect(0,0,1080,1350);
 const list=items.slice(0,5),cells=SHEETS[list.length],pics=await Promise.all(list.map(i=>i.pic?picture(i.pic):null));
 g.save();const frame=new Path2D();frame.roundRect?frame.roundRect(M,M,W,H,46):frame.rect(M,M,W,H);g.clip(frame);
 const box=poly=>{const q=poly.flatMap((a,i)=>[0,.25,.5,.75].map(k=>bend(mix(a,poly[(i+1)%poly.length],k)))),x=q.map(p=>p[0]),y=q.map(p=>p[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]};
 cells.forEach((poly,i)=>{const p=cellPath(poly,M,M,W,H),[x0,y0,x1,y1]=box(poly),w=(x1-x0)*W,h=(y1-y0)*H;g.save();g.clip(p);g.fillStyle=list[i].color;g.fill(p);
  if(pics[i]){const s=Math.max(w,h)*1.02;g.imageSmoothingQuality='high';g.drawImage(pics[i],M+x0*W+(w-s)/2,M+y0*H+(h-s)/2,s,s)}g.restore()});
 g.strokeStyle=INK;g.lineWidth=11;g.lineJoin='round';for(const poly of cells)g.stroke(cellPath(poly,M,M,W,H));g.restore();g.strokeStyle=INK;g.lineWidth=12;g.stroke(frame);
 /* a small tag naming each thing, inside its own part */
 g.font='600 30px Fredoka,Arial,sans-serif';g.textBaseline='middle';g.textAlign='center';g.direction=DIR;
 cells.forEach((poly,i)=>{const ctr=poly.reduce((s,p)=>[s[0]+p[0]/poly.length,s[1]+p[1]/poly.length],[0,0]),[,,,y1]=box(poly),[,y0]=box(poly);let t=list[i].text;const max=W*(cells.length>2?.4:.7);while(g.measureText(t).width>max&&t.length>4)t=t.slice(0,-2).trimEnd()+'…';
  const x=M+ctr[0]*W,w=g.measureText(t).width+44,p=cellPath(poly,M,M,W,H);
  /* the lowest spot where the whole tag fits inside its part */
  let y=M+y1*H-46;const fits=()=>[-1,0,1].every(k=>g.isPointInPath(p,x+k*(w/2+10),y+42)&&g.isPointInPath(p,x+k*(w/2+10),y-42));while(!fits()&&y>M+y0*H+46)y-=8;g.beginPath();g.roundRect?g.roundRect(x-w/2,y-27,w,54,27):g.rect(x-w/2,y-27,w,54);g.fillStyle='#fff';g.fill();g.lineWidth=5;g.stroke();g.fillStyle=INK;g.fillText(t,x,y+2)});
 const logo=await picture('icons/logo.svg');if(logo)g.drawImage(logo,M,1136,137,180);
 g.fillStyle=INK;g.direction='ltr';g.textAlign='left';g.font='700 66px Fredoka,Arial,sans-serif';g.fillText('Paint by',M+158,1194);g.fillText('Walking',M+158,1262);
 g.textAlign='right';g.direction=DIR;g.font='600 40px Fredoka,Arial,sans-serif';facts.forEach((f,i)=>g.fillText(f,1080-M,1186+i*50));g.font='600 32px Assistant,Arial,sans-serif';g.fillText(date,1080-M,1186+facts.length*50);
 return c}

/* ---------- places people discovered: the painting is the clue ---------- */
const CLUE=/^data:image\/jpeg;base64,[\w+/=]+$/;
/* draws the clue into a canvas: the whole painting, or only a detail of the thing when the place asks for a riddle */
async function drawClue(c,p,whole,fit){const i=await picture(p.clue);if(!i)return;const g=c.getContext('2d');
 /* photographs are rarely square: fill the small frame, and show all of it in the large one */
 if(fit)c.height=c.width;if(i.width!==i.height){if(fit)c.height=Math.round(c.width*Math.min(1.3,i.height/i.width));const z=Math[fit?'min':'max'](c.width/i.width,c.height/i.height),w=i.width*z,h=i.height*z;g.clearRect(0,0,c.width,c.height);g.drawImage(i,(c.width-w)/2,(c.height-h)/2,w,h);return}
 const [x,y,s]=!whole&&p.part&&p.focus||[.5,.5,1],n=i.width*s,l=Math.max(0,Math.min(i.width-n,i.width*x-n/2)),t=Math.max(0,Math.min(i.height-n,i.height*y-n/2));g.imageSmoothingQuality='high';g.drawImage(i,l,t,n,n,0,0,c.width,c.height)}
/* how hard it is to notice: the size of the search area, and how close one has to stand */
const EASE={miss:{hr:45,near:35},usual:{hr:90,near:60},far:{hr:150,near:170}};
/* ---------- photographs of mapped places, from Wikimedia ---------- */
/* a place of remembrance is often mapped as plain artwork; its name gives it away */
const REMEMBER=/אנדרט|זיכרון|זכרון|לזכר|נופלים|חללי(?!ת)|שואה|נרצח|יד ל|יזכור|גבורה|memorial|commemorat|holocaust|remembrance|victims|fallen|cenotaph/i;
const FREE=/^(cc0|public domain|pd\b|cc by(-sa)? [\d.]+)/i;
/* the file behind an OpenStreetMap picture tag, only when it is on Wikimedia Commons */
function commonsFile(v){try{v=String(v||'').split(';')[0].trim();if(/^File:/i.test(v))return v.slice(5).replace(/_/g,' ');const u=new URL(v);if(!/^(upload|commons)\.wikimedia\.org$/.test(u.hostname))return null;const s=u.pathname.split('/').map(decodeURIComponent);if(s[1]==='wiki')return/^File:/i.test(s[2])?s.slice(2).join('/').slice(5).replace(/_/g,' '):null;return(s.includes('thumb')?s.at(-2):s.at(-1)).replace(/_/g,' ')}catch{return null}}
/* where a photo was taken, if the phone left that in the file */
async function gpsOf(f){try{const d=new DataView(await f.slice(0,262144).arrayBuffer());if(d.getUint16(0)!==0xffd8)return null;let o=2;while(o<d.byteLength-10&&d.getUint16(o)!==0xffe1){if(d.getUint8(o)!==0xff)return null;o+=2+d.getUint16(o+2)}
 const b=o+10,le=d.getUint16(b)===0x4949,u2=p=>d.getUint16(p,le),u4=p=>d.getUint32(p,le),dir=p=>{const m={};for(let i=0,n=u2(p);i<n;i++)m[u2(p+2+i*12)]=p+10+i*12;return m};
 const g=dir(b+u4(b+4))[0x8825];if(!g)return null;const t=dir(b+u4(g));if(!t[2]||!t[4])return null;const deg=e=>{const q=b+u4(e),r=k=>u4(q+k*8)/(u4(q+k*8+4)||1);return r(0)+r(1)/60+r(2)/3600};
 const lat=deg(t[2])*(d.getUint8(t[1])===83?-1:1),lon=deg(t[4])*(d.getUint8(t[3])===87?-1:1);return Math.abs(lat)<=90&&Math.abs(lon)<=180&&(lat||lon)?{lat,lon,acc:20}:null}catch{return null}}
/* a small fingerprint of how a photo looks: the same photo gives nearly the same one at any size */
async function looks(src){const i=new Image(),own=typeof src!=='string',u=own?URL.createObjectURL(src):src;i.src=u;try{await i.decode();const c=document.createElement('canvas');c.width=136;c.height=128;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(i,0,0,136,128);
 const d=g.getImageData(0,0,136,128).data,v=new Float32Array(17*16);for(let y=0;y<128;y++)for(let x=0;x<136;x++){const k=(y*136+x)*4;v[(y>>3)*17+(x>>3)]+=d[k]*.3+d[k+1]*.59+d[k+2]*.11}
 let s='';for(let y=0;y<16;y++)for(let x=0;x<16;x+=4){let n=0;for(let b=0;b<4;b++)n=n*2+(v[y*17+x+b]>v[y*17+x+b+1]?1:0);s+=n.toString(16)}return s}finally{if(own)URL.revokeObjectURL(u)}}
const unlike=(a,b)=>{let n=0;for(let i=0;i<64;i++){let x=parseInt(a[i],16)^parseInt(b[i],16);while(x){n+=x&1;x>>=1}}return n};
/* what kind of artwork the map says it is: a better hint than just "artwork" */
const ART={sculpture:['A sculpture','the sculpture'],statue:['A statue','the statue'],mural:['A wall painting','the wall painting'],graffiti:['A wall painting','the wall painting'],painting:['A painting','the painting'],mosaic:['A mosaic','the mosaic'],relief:['A relief','the relief'],installation:['An installation','the installation']};
/* a download gives no sign of its own inside the game: say that it was sent, and what to do if it does not turn up */
function keptNote(link,note){link.addEventListener('click',()=>{face(link,'check',tr('Sent to downloads'));note.hidden=false;note.textContent=tr('In the Downloads folder. Not there? Try Share')})}
function keptReset(link,note){face(link,'photo',tr('Save picture'));note.hidden=true}
/* buttons speak with a picture and a word */
const GLYPH={nav:'M12 3l7 17-7-4-7 4z',hint:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.500.9 1.300 1 2.100h5c.1-.8.4-1.600 1-2.100A6 6 0 0 0 12 3z',swap:'M4 8h13l-3-3M20 16H7l3 3',plus:'M12 5v14M5 12h14',book:'M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',camera:'M3 8h4l2-3h6l2 3h4v12H3zM12 10a3.500 3.500 0 1 0 .1 0z',map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',x:'M6 6l12 12M18 6L6 18',check:'M4 13l5 5L20 6',brush:'M14 4l6 6-8 7-5-5zM7 12l5 5c-1 3-5 4-9 3 2-1 1-3 2-5 .4-1.500 1-2.500 2-3z',pin:'M12 21c-4-5-7-8-7-12a7 7 0 0 1 14 0c0 4-3 7-7 12zM12 6.500v5M9.500 9h5',grid:'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',palette:'M12 3a9 9 0 1 0 0 18c2 0 2-1.500 1.500-2.500-.8-1.700.3-3 2-3H18c2 0 3-1.500 3-3.500C21 7 17 3 12 3zM7.500 11v.1M11 7.500v.1M15.500 8v.1',help:'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 17.500v.1M12 2.500a9.500 9.500 0 1 0 .1 0z',gear:'M4 7h7M17 7h3M4 17h3M13 17h7M14 4.500a2.500 2.500 0 1 0 .1 0zM10 14.500a2.500 2.500 0 1 0 .1 0z',here:'M12 7a5 5 0 1 0 .1 0zM12 2v4M12 18v4M2 12h4M18 12h4',flag:'M6 21V4h12l-3 4 3 4H6',photo:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M8.500 8.500v.1',wait:'M12 3a9 9 0 1 0 9 9'};
const glyph=n=>`<svg class="g${n==='wait'?' spin':''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${GLYPH[n]}"/></svg>`;
function face(e,g,t){if(e.dataset.face===g+t)return e;e.dataset.face=g+t;e.innerHTML=glyph(g);const s=document.createElement('span');s.textContent=t;e.append(s);return e}
function dress(){for(const e of document.querySelectorAll('[data-g]'))face(e,e.dataset.g,e.textContent)}
