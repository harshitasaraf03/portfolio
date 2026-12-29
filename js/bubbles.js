/* Soap bubbles. Each one is a small quad with its own shader, so the page only pays for the pixels a bubble covers.
   They are separate bodies that push each other apart: they never merge, so they always stay round. */
const VS=`varying vec2 p;uniform vec2 c,ax;uniform float R,st;uniform vec2 view;
void main(){p=position.xy*1.16;vec2 q=p*R;vec2 a=ax;q+=a*dot(q,a)*st-vec2(-a.y,a.x)*dot(q,vec2(-a.y,a.x))*st*.6;vec2 s=(c+q)/view*2.-1.;gl_Position=vec4(s.x,s.y,0.,1.);}`;
const FS=`precision highp float;varying vec2 p;uniform sampler2D im,nm;uniform vec2 c,view;uniform float R,t,sd,on,pop,clear,al;uniform vec3 wv;
void main(){
 float r=length(p);vec2 u=p/max(r,1e-4);
 float c2=u.x*u.x-u.y*u.y,s2=2.*u.x*u.y,c3=u.x*(4.*u.x*u.x-3.);
 float e=1.+dot(vec3(c2,s2,c3),wv);
 vec2 q=p/e;r=length(q);float px=1.4/R;float A=1.-smoothstep(1.-px,1.+px,r);if(A<=0.)discard;
 r=min(r,.9995);float r2=r*r,r6=r2*r2*r2,z=sqrt(1.-r2);
 /* what is inside: the picture, bulging like it is printed on the far wall */
 vec2 iu=.5+q*(.34+.15*r*r)*(1.-.05*pop);
 vec3 pic=clear>.5?vec3(0.):texture2D(im,iu).rgb*on;
 float lit=.72+.34*dot(normalize(vec3(q,z)),normalize(vec3(-.45,.6,.75)));
 vec3 col=pic*lit*(1.-.62*smoothstep(.72,1.,r))*(1.-clear);
 /* the name behind it, bent only at the edge so letters stay readable */
 vec2 bp=c+q*R*(1.-.13*r6);float tx=texture2D(nm,bp/view).a;
 col=mix(col,vec3(1.),tx*mix(.94,.80,smoothstep(.6,1.,r)));
 /* the skin: light interfering in a film that is thinner at the top and slowly drains */
 float sw=sin(q.x*3.1+sin(q.y*4.3+t*.5+sd)*1.3+t*.31)+.6*sin(q.y*5.7-q.x*2.2+t*.42+sd*1.7);
 float d=330.-250.*q.y+62.*sw;
 float ct=sqrt(1.-(r*r)/1.77);vec3 ph=3.14159*2.66*d*ct/vec3(640.,535.,455.);vec3 film=sin(ph);film*=film;
 float F=(1.-z)*(1.-z)*(1.-.4*z);
 col+=film*(.055+.78*F)*(1.-.35*tx);
 col+=vec3(.9,.95,1.)*smoothstep(.955,.995,r)*.34;
 /* two studio lights, seen on the front wall and again, flipped, on the back wall */
 float a1=0.,a2=0.;if(r>.78){float an=atan(q.y,q.x);a1=smoothstep(.62,.30,abs(an-2.25))*smoothstep(.035,.0,abs(r-.845)-.022);
 a2=smoothstep(.46,.16,abs(an+.92))*smoothstep(.03,.0,abs(r-.885)-.010);}

 col+=a1*.72*mix(vec3(1.),film*1.25,.35)+a2*.36*mix(vec3(1.),film*1.4,.6);
 col+=smoothstep(.75,.0,length(q-vec2(-.42,.52)))*.075;
 gl_FragColor=vec4(col,A*al);}`;
function drawName(cv,W,H,d,L){cv.width=W*d;cv.height=H*d;const g=cv.getContext('2d');g.scale(d,d);g.fillStyle='#fff';
 L.forEach(l=>{g.font='500 100px "Inter Tight",Arial';if('letterSpacing'in g)g.letterSpacing='-5.5px';const m=g.measureText(l.t),lft=m.actualBoundingBoxLeft,s=Math.min(l.w/(m.actualBoundingBoxRight+lft),l.mh?l.mh/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent):1e9);g.save();g.translate(l.x+lft*s,l.base!=null?l.base:l.top+m.actualBoundingBoxAscent*s);g.scale(s,s);g.fillText(l.t,0,0);g.restore()})}

function Bubbles(stage,opt){
 const cv=stage.querySelector('canvas'),ren=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'}),sc=new THREE.Scene(),cam=new THREE.Camera(),geo=new THREE.PlaneGeometry(2,2);
 const nc=document.createElement('canvas'),nt=new THREE.CanvasTexture(nc);nt.minFilter=THREE.LinearFilter;nt.generateMipmaps=false;
 const white=new THREE.DataTexture(new Uint8Array([20,20,24,255]),1,1,THREE.RGBAFormat);white.needsUpdate=true;
 /* the name is painted once on its own layer; only the bubbles are redrawn */
 nc.setAttribute('aria-hidden','true');cv.before(nc);
 const view=new THREE.Vector2(1,1);let W=1,H=1,dpr=1,cap=1.5;
 /* pictures are kept once loaded, so going back to a project is instant */
 const got={},want=new Map(),load=(u,src)=>{want.set(u,src);const put=t=>{if(want.get(u)!==src)return;u.im.value=t;u.on.value=1;if(opt.still)draw()};if(got[src])return put(got[src]);u.on.value=0;new THREE.TextureLoader().load(src,t=>{t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;ren.initTexture&&ren.initTexture(t);got[src]=t;put(t)})};
  const B=opt.items.map((it,i)=>{const u={al:{value:1},im:{value:white},nm:{value:nt},c:{value:new THREE.Vector2()},ax:{value:new THREE.Vector2(1,0)},view:{value:view},R:{value:10},st:{value:0},t:{value:0},sd:{value:i*2.4+1},on:{value:0},pop:{value:0},clear:{value:it.src?0:1},wv:{value:new THREE.Vector3()}};
  const m=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,transparent:true,depthTest:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=i+1;sc.add(m);
  if(it.src)load(u,it.src);
  return{it,u,m,th:i*2.4,x:0,y:0,vx:0,vy:0,r:10,R:10,s:.2,sv:0,hx:0,hy:0,j:0}});
 let ptr={x:-1e4,y:-1e4,on:false},hot=-1,held=null,moved=0,down=null,calm=0,vis=true,raf=0,last=0,slow=0,placed=false;
 function fit(){const W0=W,H0=H;W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;if(placed&&opt.roam)B.forEach(b=>{b.x*=W/W0;b.y*=H/H0});dpr=Math.min(devicePixelRatio||1,cap);ren.setPixelRatio(dpr);ren.setSize(W,H,false);view.set(W,H);
  drawName(nc,W,H,Math.min(dpr,1.75),opt.name(W,H));nt.dispose();nt.needsUpdate=true;
  const k=Math.sqrt(W*H),h=opt.homes(W,H);B.forEach((b,i)=>{b.hx=h[i][0]*W;b.hy=(1-h[i][1])*H;b.R=h[i][2]*k;if(!placed){b.x=b.hx;b.y=b.hy-(opt.still?0:H*.10);b.s=opt.still?1:.02}b.r=Math.max(1,b.R*b.s)});placed=true;if(opt.still||!raf)draw()}
 function draw(){B.forEach(b=>{b.u.c.value.set(b.x,b.y);b.u.R.value=Math.max(1,b.r);b.m.visible=b.u.al.value>.01});ren.render(sc,cam)}
 function step(t){const dt=Math.min(.033,(t-last)/1000||.016),raw=t-last;last=t;const T=t/1000;
  /* if the machine is struggling, soften the resolution once instead of dropping frames */
  if(raw>24&&raw<200)slow++;else slow=Math.max(0,slow-1);if(slow>50&&cap>1){cap=Math.max(1,cap-.5);slow=0;fit()}
  B.forEach((b,i)=>{const tgt=i===hot&&opt.open?1.13:1;b.sv+=((tgt-b.s)*120-b.sv*13)*dt;b.s+=b.sv*dt;b.r=Math.max(1,b.R*b.s);
   if(b.pt){const e=T-b.pt;if(e<.2){b.r=b.R*(1.13+e*2.2);b.u.al.value=1-e/.2}else if(e<1.5){b.u.al.value=0;b.r=1}else{b.pt=0;b.s=.02;b.sv=0;b.r=1;b.u.al.value=1}}
   if(b===held){b.vx+=((ptr.x-b.x)*150-b.vx*17)*dt;b.vy+=((ptr.y-b.y)*150-b.vy*17)*dt}
   /* follow mode: the first bubble goes to the cursor, the others hurry after it and pile up like foam */
   else if(opt.follow&&ptr.on){const k=i?Math.max(16,46-i*6):78,d=i?6.2:12.5;let tx=ptr.x,ty=ptr.y;if(i){const a=B[0],ex=b.x-a.x,ey=b.y-a.y,l=Math.hypot(ex,ey)||1,z=a.r+b.r+8;tx=a.x+ex/l*z;ty=a.y+ey/l*z}b.vx+=((tx-b.x)*k-b.vx*d)*dt;b.vy+=((ty-b.y)*k-b.vy*d)*dt}
   /* roaming: every bubble wanders on its own heading, turns at the edges and waits for you when you touch it */
   else if(opt.roam){b.th+=(Math.sin(T*.31+i*1.7)+Math.sin(T*.17+i*4.1))*.28*dt;const fl=opt.floor?opt.floor(W,H):0,k=Math.sqrt(W*H),v=i===hot?0:k*(.058-.10*Math.min(.3,b.R/k)),m=b.r*.92;let dx=Math.cos(b.th),dy=Math.sin(b.th);if(b.x<m&&dx<0||b.x>W-m&&dx>0){dx=-dx;b.th=Math.atan2(dy,dx)}if(b.y<m+fl&&dy<0||b.y>H-m&&dy>0){dy=-dy;b.th=Math.atan2(dy,dx)}
    b.vx+=(dx*v-b.vx)*(i===hot?7:1.3)*dt;b.vy+=(dy*v-b.vy)*(i===hot?7:1.3)*dt;const over=(p,a,z)=>p<a?a-p:p>z?z-p:0;b.vx+=over(b.x,b.r*.6,W-b.r*.6)*4*dt;b.vy+=over(b.y,fl+b.r*.6,H-b.r*.6)*4*dt;
    if(ptr.on&&i!==hot){const ex=b.x-ptr.x,ey=b.y-ptr.y,d=Math.hypot(ex,ey)||1,z=b.r+70;if(d<z){const f=(1-d/z)*260*dt;b.vx+=ex/d*f;b.vy+=ey/d*f}}}
   else{const gx=b.hx+Math.sin(T*.42+i*1.9)*b.R*.13,gy=b.hy+Math.cos(T*.36+i*2.3)*b.R*.17;b.vx+=((gx-b.x)*5.5-b.vx*2.1)*dt;b.vy+=((gy-b.y)*5.5-b.vy*2.1)*dt;
    if(ptr.on&&!opt.follow&&i!==hot){const dx=b.x-ptr.x,dy=b.y-ptr.y,d=Math.hypot(dx,dy)||1,z=b.r+90;if(d<z){const f=(1-d/z)*520*dt;b.vx+=dx/d*f;b.vy+=dy/d*f}}}});
  for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,o=a.r+b.r+4-d;if(o>0){const f=Math.min(o,40)*(opt.follow?64:26)*dt,m=a.r*a.r+b.r*b.r,nx=dx/d,ny=dy/d,wa=b.r*b.r/m*2,wb=a.r*a.r/m*2;a.vx-=nx*f*wa;a.vy-=ny*f*wa;b.vx+=nx*f*wb;b.vy+=ny*f*wb;if(opt.roam){a.th=Math.atan2(a.vy-ny*30,a.vx-nx*30);b.th=Math.atan2(b.vy+ny*30,b.vx+nx*30)}a.j=b.j=Math.min(1,a.j+.02)}}
  B.forEach((b,i)=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.j*=.985;const v=Math.hypot(b.vx,b.vy);if(v>8)b.u.ax.value.set(b.vx/v,b.vy/v);b.u.st.value+=(Math.min(.035,v/14000)-b.u.st.value)*.15;const w=.0035+Math.min(.010,Math.abs(b.sv)*.004+b.j*.0035);const n=i*2.4+1;b.u.wv.value.set(w*Math.sin(T*1.3+n),w*Math.sin(T*1.05+n*2),.6*w*Math.sin(T*1.7+n*3));b.u.t.value=T;b.u.pop.value+=((i===hot?1:0)-b.u.pop.value)*.12});
  draw()}
 function loop(t){step(t);raf=requestAnimationFrame(loop)}
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();api.lost=1;run();opt.lost&&opt.lost()});cv.addEventListener('webglcontextrestored',()=>{api.lost=0;fit();run()});
 const run=()=>{const go=vis&&!document.hidden&&!api.paused&&!api.lost&&!opt.still;if(go&&!raf){last=performance.now();raf=requestAnimationFrame(loop)}else if(!go&&raf){cancelAnimationFrame(raf);raf=0}};
 const api={paused:false,run,fit,B,pop(i){if(!B[i].pt)B[i].pt=performance.now()/1000},set(i,src){load(B[i].u,src)},home(){placed=false;ptr.on=false;ptr.x=ptr.y=-1e4;B.forEach(b=>{b.vx=b.vy=b.sv=0});fit()},isHot:()=>hot>=0,setHot(i){if(i!==hot){hot=i;opt.hot&&opt.hot(i)}},spot(i){const b=B[i],k=stage.getBoundingClientRect();return{x:k.left+b.x,y:k.top+H-b.y,r:b.r}},stats:()=>({raf:!!raf,cap,dpr})};
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;run()}).observe(stage);document.addEventListener('visibilitychange',run);
 let rt;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(fit,60)}).observe(stage);document.fonts.load('500 100px "Inter Tight"').then(fit);fit();
 const pos=e=>{const k=stage.getBoundingClientRect();ptr.x=e.clientX-k.left;ptr.y=H-(e.clientY-k.top)},hit=()=>{for(let i=B.length-1;i>=0;i--)if(Math.hypot(B[i].x-ptr.x,B[i].y-ptr.y)<B[i].r)return i;return -1};
 stage.addEventListener('pointermove',e=>{const ox=ptr.x,oy=ptr.y;pos(e);if(held){moved+=Math.hypot(ptr.x-ox,ptr.y-oy);return}if(e.pointerType==='mouse'){ptr.on=true;api.setHot(e.target.closest('a,button')?-1:hit());stage.style.cursor=opt.open&&(hot>=0||opt.any)?'pointer':''}else if(opt.follow&&ptr.on)touch()});
 /* on a phone the foam goes where you touch, then drifts home */
 const touch=()=>{ptr.on=true;clearTimeout(calm);calm=setTimeout(()=>{ptr.on=false;ptr.x=ptr.y=-1e4},2200)};
 stage.addEventListener('pointerleave',()=>{if(!held&&!(opt.follow&&ptr.on&&matchMedia('(hover:none)').matches)){ptr.on=false;ptr.x=ptr.y=-1e4;api.setHot(-1)}});
 stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('a,button'))return;pos(e);moved=0;down={x:ptr.x,y:ptr.y};if(opt.follow&&e.pointerType!=='mouse')touch();const i=hit();if(i<0)return;held=B[i];api.setHot(i);if(e.pointerType==='mouse')stage.setPointerCapture(e.pointerId)});
 const up=e=>{const d=down;down=null;if(!held){if(d&&opt.any&&opt.open&&e.type==='pointerup'&&Math.hypot(ptr.x-d.x,ptr.y-d.y)<9)opt.open(0);return}const i=B.indexOf(held);held=null;if(e.type==='pointerup'&&moved<9&&opt.open)opt.open(opt.any?0:i);if(e.pointerType!=='mouse'&&!opt.follow){ptr.x=ptr.y=-1e4;api.setHot(-1)}};
 stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
 return api}
