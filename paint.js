/* The painting itself: five styles as WebGL shaders. The camera uses it for every frame, the map for the painted clues. */
const Painter=(()=>{
const COMMON=`precision highp float;varying vec2 v;uniform sampler2D T,D;uniform vec2 R,O;uniform float K,E;
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+71.7));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
/* cartoon colour: nothing painted keeps a real-life colour. Greys and browns take a bright hue by their lightness, colours turn vivid */
vec3 pop(vec3 c,float e){float L=lu(c);float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));float G=pow(clamp(L,0.,1.),e);
vec3 t=mix(vec3(.34,.12,.86),vec3(.93,.28,.72),smoothstep(.12,.42,G));t=mix(t,vec3(1.,.56,.34),smoothstep(.42,.66,G));t=mix(t,vec3(1.,.90,.42),smoothstep(.66,.92,G));
vec3 own=(c-L)/max(s,.02),hue=t-lu(t);float k=smoothstep(.07,.34,s);vec3 d=mix(hue*.62,own*(.42+.55*smoothstep(.1,.5,s)),k)*(1.-.55*smoothstep(.86,1.,G));
/* stay in range by easing toward the grey instead of clipping, so hues stay clean */
vec3 hi=vec3(1.)-G,q=vec3(d.r>0.?hi.r/max(d.r,1e-3):G/max(-d.r,1e-3),d.g>0.?hi.g/max(d.g,1e-3):G/max(-d.g,1e-3),d.b>0.?hi.b/max(d.b,1e-3):G/max(-d.b,1e-3));
return clamp(G+d*mix(1.,min(1.,min(q.r,min(q.g,q.b))),.75),0.,1.);}
vec2 A(){return vec2(R.x/R.y,1.);}
`;
const FS=[
/* direction field */
COMMON+`void main(){vec2 e=1./vec2(R.x/R.y,1.)*.012;float gx=0.,gy=0.;
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float l=lu(texture2D(T,v+vec2(i,j)*e).rgb);gx+=l*float(i);gy+=l*float(j);}
gl_FragColor=vec4(clamp(vec2(gx,gy)*.5+.5,0.,1.),clamp(length(vec2(gx,gy))*1.5,0.,1.),1.);}`,
/* impressionism: three layers of brush dabs */
COMMON+`vec4 o;
void lay(vec2 q,float s,float seed,float gate){vec2 g=q/s,id=floor(g);
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 n=id+vec2(i,j);vec2 r=h2(n+seed);vec2 c=n+.15+.7*r;
vec2 uv=clamp((c*s-O)/A(),.002,.998);vec4 f=texture2D(D,uv);vec2 gr=f.xy-.5;float w=smoothstep(.01,.06,length(gr));
float an=.35+(ns(c*s*4.)-.5)*2.4;vec2 dir=normalize(mix(vec2(cos(an),sin(an)),vec2(-gr.y,gr.x)/(length(gr)+1e-4)*(gr.x>0.?-1.:1.),w)+1e-4);
vec2 d=g-c;vec2 l=vec2(dot(d,dir),dot(d,vec2(-dir.y,dir.x)));float br=ns(vec2(l.x*2.5,l.y*22.)+n*7.);
float e=length(l/vec2(.98,.40))+(br-.5)*.35;float m=(1.-smoothstep(.78,.95,e))*step(gate,f.z+r.y*.12);
vec4 k=texture2D(T,uv);vec3 t=k.rgb;float L=lu(t);t=mix(vec3(L),t,1.45);
t+=(r.x-.5)*vec3(.16,.05,-.16)+(r.y-.5)*.12;
t+=mix(vec3(.02,.0,.13),vec3(.08,.045,-.04),smoothstep(.15,.75,L));
t+=(br-.5)*.16+(l.y)*.10;
o=mix(o,vec4(pop(clamp(t,0.,1.),.78*E)*k.a,k.a),m);}}
void main(){vec2 q=v*A()+O;o=texture2D(T,v);o.rgb=pop(o.rgb,.78*E);lay(q,.046*K,3.,-1.);lay(q,.027*K,19.,-1.);lay(q,.0145*K,41.,.13);gl_FragColor=o;}`,
/* cubism: tilted planes */
COMMON+`void main(){vec2 q=v*A()+O;float s=.125;vec2 g=q/s,id=floor(g),bn,bc;float b=9.;
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 n=id+vec2(i,j),c=n+.1+.8*h2(n);float d=length(g-c);if(d<b){b=d;bn=n;bc=c;}}
float ed=9.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 n=floor(bc)+vec2(i,j);if(n!=bn){vec2 c=n+.1+.8*h2(n);ed=min(ed,dot(.5*(c+bc)-g,normalize(c-bc)));}}
vec2 r=h2(bn+5.),r2=h2(bn+23.);vec2 d=g-bc;float an=r.x*6.283;vec2 cu=vec2(cos(an),sin(an));float side=dot(d,cu)+(r2.y-.5)*.3;float pl=step(0.,side);
float a=(r.y-.5)*.8+(pl-.5)*.35;mat2 M=mat2(cos(a),-sin(a),sin(a),cos(a));
vec2 p=bc*s+M*d*s*(.8+.5*r2.x)+(r-.5)*.05;vec4 k=texture2D(T,clamp((p-O)/A(),.002,.998));
float al=mix(k.a,smoothstep(.4,.5,k.a),.8);vec3 t=k.a>.01?k.rgb/k.a:k.rgb;float L=lu(t);L=mix(L,floor(L*6.+.5)/6.,.7);
L+=(pl-.5)*.26+dot(d,vec2(-cu.y,cu.x))*.42+(r2.y-.5)*.12;L=clamp(L,0.,1.);
vec3 w=mix(vec3(.12,.10,.12),vec3(.47,.27,.17),smoothstep(0.,.35,L));w=mix(w,vec3(.82,.61,.34),smoothstep(.3,.65,L));w=mix(w,vec3(.96,.91,.78),smoothstep(.62,.95,L));
vec3 co=mix(vec3(.10,.13,.20),vec3(.35,.47,.55),smoothstep(0.,.5,L));co=mix(co,vec3(.80,.85,.82),smoothstep(.45,.95,L));
float cool=smoothstep(-.12,.14,t.b-t.r+(r2.x-.5)*.25);vec3 z=mix(w,co,cool);
z=pop(clamp(mix(z,(floor(t*6.+.5)/6.)*(.7+.6*L),.8),0.,1.),.62*E);
z*=.93+.14*ns(q*vec2(60.,240.));float wd=.006+.016*ns(g*2.3);float ln=min(ed,abs(side)+.006);z=mix(z*.28,z,smoothstep(wd*.4,wd*1.5,ln));
gl_FragColor=vec4(z*al,al);}`,
/* anime: clean flat colour, two-step shade, thin ink, painted sky, glowing lights */
COMMON+`float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.15+ns(p*9.)*.07;}
void main(){vec2 q=v*A()+O,px=vec2(1./A().x,1.);vec2 e=px*.0036;vec4 best=vec4(0.);float mv=1e3;
for(int s=0;s<4;s++){vec2 sg=vec2(s==0||s==2?1.:-1.,s<2?1.:-1.);vec4 m=vec4(0.);float q2=0.;
for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec4 k=texture2D(T,v+vec2(i,j)*sg*e);m+=k;float l=lu(k.rgb);q2+=l*l;}
m/=16.;float l=lu(m.rgb);float va=q2/16.-l*l;if(va<mv){mv=va;best=m;}}
vec3 t=best.rgb;float L=lu(t);
/* flat tones: soft-edged steps, colour kept */
float G=pow(clamp(L*1.06,0.,1.),.76*E);float n=5.,f=G*n,b=floor(f),st=(b+smoothstep(.36,.64,f-b))/n;
vec3 c=t/max(L,.03);c=mix(vec3(1.),c,1.38);vec3 z=c*mix(G,st,.85);
float over=max(z.r,max(z.g,z.b));if(over>1.)z=mix(z/over,vec3(1.),clamp((over-1.)*.6,0.,.6));
/* cool violet shadows, warm lights */
z=mix(z,z*vec3(.86,.90,1.14)+vec3(.045,.035,.12),1.-smoothstep(.12,.55,st));z=mix(z,z*vec3(1.05,1.02,.95)+.02,smoothstep(.6,.95,st));
z=pop(clamp(z,0.,1.)*.94,.78);
/* clear blue sky becomes a painted one */
vec3 far=(texture2D(T,v+px*vec2(.03,0.)).rgb+texture2D(T,v-px*vec2(.03,0.)).rgb+texture2D(T,v+px*vec2(0.,.03)).rgb+t)/4.;
float flat1=1.-smoothstep(.12,.34,length(far-t));
float sky=smoothstep(.05,.14,min(t.b-t.r,far.b-far.r))*smoothstep(.36,.52,L)*smoothstep(.46,.60,v.y)*step(t.g-.04,t.b)*flat1;
vec3 S=mix(vec3(.62,.88,.98),vec3(.13,.47,.90),smoothstep(.45,1.,v.y));vec2 cq=q*vec2(1.7,3.4)+3.;vec2 wb=vec2(ns(q*11.),ns(q*11.+9.))*.16+vec2(ns(q*27.),ns(q*27.+5.))*.05;float cl=fb(cq+wb),lt=fb(cq+wb+vec2(-.12,.30));
float cm=smoothstep(.565,.585,cl);vec3 cc=mix(vec3(.76,.85,.97),vec3(1.,.995,.98),smoothstep(-.035,-.01,cl-lt));S=mix(S,cc,cm);z=mix(z,S,sky*.92);
/* ink */
vec2 w=px*.0024;float a0=lu(texture2D(T,v+w*vec2(-1,-1)).rgb),a1=lu(texture2D(T,v+w*vec2(0,-1)).rgb),a2=lu(texture2D(T,v+w*vec2(1,-1)).rgb),a3=lu(texture2D(T,v+w*vec2(-1,0)).rgb),a4=lu(texture2D(T,v+w*vec2(1,0)).rgb),a5=lu(texture2D(T,v+w*vec2(-1,1)).rgb),a6=lu(texture2D(T,v+w*vec2(0,1)).rgb),a7=lu(texture2D(T,v+w*vec2(1,1)).rgb);
float ed=length(vec2(a2+2.*a4+a7-a0-2.*a3-a5,a5+2.*a6+a7-a0-2.*a1-a2));
float busy=smoothstep(.0012,.007,mv);float ink=smoothstep(.55+busy*.9,1.05+busy*1.1,ed/(.42+.8*L))*(1.-sky*.9);z=mix(z,z*vec3(.24,.20,.36),ink*.82);
/* glow */
vec3 gl=vec3(0.);for(int i=0;i<12;i++){float an=float(i)*2.4,ra=.012+.0045*float(i);vec3 k=texture2D(T,v+vec2(cos(an),sin(an))*ra*px).rgb;gl+=k*smoothstep(.72,.98,max(k.r,max(k.g,k.b)))*(1.-float(i)/15.);}
z+=gl/12.*.42*(1.-sky)*(1.-L*.8);
gl_FragColor=vec4(clamp(z,0.,1.)*best.a,best.a);}`,
/* pencil: graphite on paper, contour lines and hatching that follows how dark things are */
COMMON+`float ht(vec2 q,float a,float f,float w){vec2 d=vec2(cos(a),sin(a));float n=ns(q*9.)*.55;float l=abs(fract(dot(q,d)*f+n)-.5)*2.;float g=ns(vec2(dot(q,vec2(-d.y,d.x))*14.,floor(dot(q,d)*f+n)*3.7));return(1.-smoothstep(w,w+.34,l))*smoothstep(.12,.45,g);}
void main(){vec2 q=v*A()+O,px=vec2(1./A().x,1.);vec2 wob=(vec2(ns(q*16.),ns(q*16.+40.))-.5)*.006*px;vec2 u=clamp(v+wob,.002,.998);
float a[9];int k=0;float L=0.;vec2 w=px*.0030;
for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float l=lu(texture2D(T,u+vec2(i,j)*w).rgb);L+=l;
 if(j==-1){if(i==-1)a[0]=l;else if(i==0)a[1]=l;else a[2]=l;}else if(j==0){if(i==-1)a[3]=l;else if(i==1)a[5]=l;}else{if(i==-1)a[6]=l;else if(i==0)a[7]=l;else a[8]=l;}}
L/=9.;float ed=length(vec2(a[2]+2.*a[5]+a[8]-a[0]-2.*a[3]-a[6],a[6]+2.*a[7]+a[8]-a[0]-2.*a[1]-a[2]));
/* a second, looser contour gives the hand-drawn double line */
vec2 w2=px*.0062,u2=u+px*.0022;float e2=length(vec2(lu(texture2D(T,u2+vec2(w2.x,0.)).rgb)-lu(texture2D(T,u2-vec2(w2.x,0.)).rgb),lu(texture2D(T,u2+vec2(0.,w2.y)).rgb)-lu(texture2D(T,u2-vec2(0.,w2.y)).rgb)));
float G=pow(clamp(L,0.,1.),.74*E);float nz=ns(q*260.)*.5+ns(q*120.)*.5;
/* only contours that are also there in the coarse picture: no speckles from paving or leaves */
float real=.22+.78*smoothstep(.10,.34,texture2D(D,v).z);float line=(smoothstep(.30,.95,ed/(.35+.75*L))*(.40+.55*nz)+smoothstep(.16,.50,e2/(.35+.75*L))*.30*(.3+nz))*real;
float tone=0.;tone+=ht(q,.72,64.,.20)*smoothstep(.80,.58,G)*.42;tone+=ht(q,.60,74.,.24)*smoothstep(.56,.36,G)*.42;tone+=ht(q,-.75,68.,.24)*smoothstep(.38,.18,G)*.48;tone+=smoothstep(.62,.05,G)*.26*(.45+nz);
float g=clamp(line+tone*(.75+.5*nz),0.,1.);
vec3 paper=vec3(.985,.972,.945)-(ns(q*300.)-.5)*.035-(ns(q*7.)-.5)*.02;gl_FragColor=vec4(mix(paper,vec3(.20,.20,.25),g*.90),1.);}`,
/* neon: the street at night, drawn in glowing tubes */
COMMON+`vec3 tube(float h){h=fract(h)*5.;vec3 a=vec3(1.,.16,.55),b=vec3(1.,.45,.12),c=vec3(.25,1.,.55),d=vec3(.12,.88,1.),e=vec3(.68,.30,1.);
return h<1.?mix(a,b,smoothstep(.6,1.,h)):h<2.?mix(b,c,smoothstep(.6,1.,h-1.)):h<3.?mix(c,d,smoothstep(.6,1.,h-2.)):h<4.?mix(d,e,smoothstep(.6,1.,h-3.)):mix(e,a,smoothstep(.6,1.,h-4.));}
void main(){vec2 q=v*A()+O,px=vec2(1./A().x,1.),w=px*.0030;
vec3 c0=texture2D(T,v).rgb;float s[8];vec3 av=c0;
vec3 k0=texture2D(T,v+w*vec2(-1,-1)).rgb,k1=texture2D(T,v+w*vec2(0,-1)).rgb,k2=texture2D(T,v+w*vec2(1,-1)).rgb,k3=texture2D(T,v+w*vec2(-1,0)).rgb,k4=texture2D(T,v+w*vec2(1,0)).rgb,k5=texture2D(T,v+w*vec2(-1,1)).rgb,k6=texture2D(T,v+w*vec2(0,1)).rgb,k7=texture2D(T,v+w*vec2(1,1)).rgb;
av=(c0+k0+k1+k2+k3+k4+k5+k6+k7)/9.;float L=lu(av);
float ed=length(vec2(lu(k2)+2.*lu(k4)+lu(k7)-lu(k0)-2.*lu(k3)-lu(k5),lu(k5)+2.*lu(k6)+lu(k7)-lu(k0)-2.*lu(k1)-lu(k2)))/(.22+.8*L);
float real=.10+.90*smoothstep(.12,.36,texture2D(D,v).z);float core=smoothstep(.55,1.15,ed)*real,wide=smoothstep(.30,.95,ed)*real;
/* glow from the coarse edge map, so it costs little */
float gl=0.;for(int i=0;i<14;i++){float an=float(i)*2.4,r=.006+.0042*float(i);gl+=texture2D(D,v+vec2(cos(an),sin(an))*r*px).z*(1.-float(i)/17.);}gl/=8.;
float mx=max(av.r,max(av.g,av.b)),mn=min(av.r,min(av.g,av.b)),sat=(mx-mn)/max(mx,.04);
float hue=mx-mn<.01?0.:mx==av.r?fract((av.g-av.b)/(mx-mn)/6.):mx==av.g?((av.b-av.r)/(mx-mn)+2.)/6.:((av.r-av.g)/(mx-mn)+4.)/6.;
float h=mix(ns(q*2.3)*1.25+.15*L,hue+.02,smoothstep(.35,.65,sat));vec3 c=tube(h);
vec3 z=mix(vec3(.035,.018,.085),vec3(.11,.05,.20),smoothstep(.1,.95,pow(L,E)))+c*pow(L,1.4)*.10;
z+=c*pow(clamp(gl,0.,1.),1.15)*1.05;z=mix(z,c,wide*.75);z=mix(z,mix(c,vec3(1.),.72),core*.9);
/* lamps and signs burn bright */
z+=c*smoothstep(.93,1.,L)*.35;
gl_FragColor=vec4(clamp(z,0.,1.),1.);}`
];
/* one painter per canvas; null when the browser has no WebGL */
return glc=>{const gl=glc.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});if(!gl)return null;
let progs,tex,dtex,fbo;const DS=192;
function glInit(){
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
 progs=FS.map(f=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0,1);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);const u={p};for(const n of ['T','D','R','O','K','E'])u[n]=gl.getUniformLocation(p,n);return u});
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const tx=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);return t};
 dtex=tx();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,DS,DS,0,gl.RGBA,gl.UNSIGNED_BYTE,null);fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,dtex,0);
 tex=tx();gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
}
function paint(src,st,ox,oy,k,expo){
 const w=src.width,h=src.height;if(glc.width!==w||glc.height!==h){glc.width=w;glc.height=h}
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 const run=(i,f,W,H)=>{const u=progs[i];gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.viewport(0,0,W,H);gl.useProgram(u.p);gl.uniform1i(u.T,0);gl.uniform1i(u.D,1);gl.uniform2f(u.R,w,h);gl.uniform2f(u.O,ox,oy);gl.uniform1f(u.K,k);if(u.E)gl.uniform1f(u.E,expo);gl.drawArrays(gl.TRIANGLES,0,3)};
 if(st===0||st>=3){run(0,fbo,DS,DS);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,dtex)}
 run(st+1,null,w,h);
}
glInit();return{init:glInit,paint}}})();
/* how much light to open up, from the average brightness of 64x64 pixels */
const openUp=d=>{let m=0;for(let i=0;i<d.length;i+=4)m+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;m/=d.length/4*255;return Math.min(1,Math.max(.52,Math.log(.40)/Math.log(Math.max(.01,Math.min(.95,m)))))};
