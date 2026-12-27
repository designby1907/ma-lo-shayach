/* The menu picture: one street half colouring sheet, half painting: colour reaches exactly as far as the walker has come. */
function drawHero(box){
 const night=document.documentElement.dataset.theme==='dark',INK=night?'#f8e8e6':'#33202e';
 const C=night?['#8d7aa6','#2a2147','#4a2e63','#fff0c9','#c9573a','#b43d2c','#a94d78','#35264d','#0f5d56','#4b7d50','#6d4c62','#ffd48a','#573436']:['#fff8f2','#ff9d86','#ffcdb8','#ffe3a6','#ef7a4d','#d8432e','#f58fae','#8a5a9c','#0f7f74','#7fb069','#ffe2cf','#5a3d63','#7a4a3a'];
 const R=[];const a=(d,c)=>R.push([d,c]); /* outline, colour */
 const circle=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
 a('M0 0H600V120C500 90 420 130 300 104C190 80 100 124 0 96Z',1);
 a('M0 96C100 124 190 80 300 104C420 130 500 90 600 120V260H0Z',2);
 a(circle(452,92,46),3);
 a('M70 66c4-20 34-24 42-6c14-12 38-2 34 16c14 4 12 24-4 24H62c-20 0-18-30 8-34Z',0);
 a('M330 46c4-16 28-18 34-4c12-8 30 0 27 14c10 4 8 18-4 18h-62c-16 0-14-24 5-28Z',0);
 a('M0 230C70 168 130 178 190 214C260 150 330 160 392 210C450 168 530 170 600 214V300H0Z',7);
 const house=(x,w,y,wall,roof,n)=>{a(`M${x} ${y}H${x+w}V300H${x}Z`,wall);a(`M${x-7} ${y}L${x+w/2} ${y-38}L${x+w+7} ${y}Z`,roof);for(let i=0;i<n;i++)for(let j=0;j<2;j++)a(`M${x+w*(j?.6:.16)} ${y+16+i*36}h${w*.24}v22h${-w*.24}Z`,i%2?3:11)};
 house(20,74,168,6,5,3);house(100,66,196,3,7,2);house(172,80,150,4,11,3);house(318,70,186,6,5,2);house(394,78,154,10,8,3);house(482,72,190,3,7,2);
 const tree=(x,y,s,c)=>{a(`M${x-5*s} ${y}L${x-4*s} ${y-50*s}H${x+4*s}L${x+5*s} ${y}Z`,12);a(circle(x-18*s,y-58*s,20*s),c);a(circle(x+17*s,y-60*s,21*s),9);a(circle(x,y-82*s,22*s),c===8?9:8)};
 a('M0 292H600V440H0Z',9);a('M0 330C120 300 200 306 300 300V440H0Z',8);
 a('M-10 440C80 350 240 352 330 330C420 310 520 318 610 296V350C520 356 470 380 420 440Z',10);
 tree(56,322,.95,8);tree(286,312,.8,8);tree(566,322,.9,8);
 /* a bench waiting ahead, and a lamp */
 a('M438 300h88v9h-88ZM438 314h88v9h-88ZM434 330h96v9h-96Z',4);a('M444 339h8v22h-8ZM512 339h8v22h-8Z',12);
 a('M391 214h6v128h-6Z',11);a('M382 190h24l-4 26h-16Z',3);
 const walker=`<g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M-2 -46L-24 -20L-34 2L-20 6L-8 -14L6 -30Z" fill="#5a3d63"/><path d="M-6 -46L14 -24L18 4H33L30 -30L12 -50Z" fill="#6d4a78"/><path d="M-34 0l-9 7 5 7 20-5zM17 2v10h25c0-7-8-8-11-12z" fill="#fff"/><path d="M-12 -92C-4 -102 12 -100 14 -88L14 -46H-10Z" fill="#0f7f74"/><path d="M-6 -86L-22 -66L-12 -52" fill="none" stroke-width="12"/><path d="M-6 -86L-22 -66L-12 -52" fill="none" stroke="#0f7f74" stroke-width="7"/><path d="M8 -86L20 -68L36 -74" fill="none" stroke-width="12"/><path d="M8 -86L20 -68L36 -74" fill="none" stroke="#0f7f74" stroke-width="7"/><circle cx="5" cy="-113" r="14" fill="#b5703f"/><path d="M-10 -114C-12 -134 18 -136 20 -118L30 -115L18 -113C8 -118 0 -118 -10 -114Z" fill="#d8432e"/></g>`;
 box.innerHTML=`<svg viewBox="0 0 600 440" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Paint by Walking">
 <g style="fill:var(--board);stroke:var(--line)" stroke-width="1.6">${R.map(r=>`<path d="${r[0]}"/>`).join('')}</g>
 <clipPath id="wet"><path/></clipPath><g clip-path="url(#wet)"><g stroke="${INK}" stroke-width="2" stroke-linejoin="round">${R.map(r=>`<path d="${r[0]}" fill="${C[r[1]]}"/>`).join('')}</g></g>
 <g id="walker">${walker}</g></svg>`;
 const wet=box.querySelector('#wet path'),w=box.querySelector('#walker');
 const at=x=>{let d=`M-10 -10H${x-34}`;for(let y=0;y<=440;y+=40)d+=`Q${x-34+(y/40%2?34:-14)+Math.sin(y)*8} ${y+20} ${x-30+Math.sin(y*1.7)*14} ${y+40}`;wet.setAttribute('d',d+'H-10Z');w.setAttribute('transform',`translate(${x} ${366-Math.abs(Math.sin(x/16))*4}) scale(1.05)`)};
 const end=330;if(matchMedia('(prefers-reduced-motion:reduce)').matches)return at(end);
 const t0=performance.now();at(190);(function go(t){const k=Math.min(1,Math.max(0,(t-t0)/2200));at(190+(end-190)*(1-(1-k)**2));if(k<1&&box.isConnected)requestAnimationFrame(go)})(t0);
}
