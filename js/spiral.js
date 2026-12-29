/* Pictures at the back dissolve into the light instead of going black.
   The work, turning round a column. Scroll turns it both ways, and so do a sideways drag, a sideways swipe and the arrow keys.
   A project that is a film plays while it faces you. The whole thing sleeps when it is off screen. */
function Spiral(sec,items,opt){
 const stage=sec.querySelector('.stage'),cv=stage.querySelector('canvas'),R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true}),S=new THREE.Scene(),C=new THREE.PerspectiveCamera(32,1,.1,60),G=new THREE.Group();S.add(G);
 const rad=2.5,step=1.02,rise=.80,h=2.55,ld=new THREE.TextureLoader(),P=[],N=items.length-1;
 items.forEach((w,i)=>{const hh=Math.min(h,3.05/w.ar),a=(w.ar*hh)/rad,g=new THREE.PlaneGeometry(1,1,32,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const t=p.getX(k)*a;p.setXYZ(k,Math.sin(t)*rad,p.getY(k)*hh,Math.cos(t)*rad)}
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,uniforms:{m:{value:null},on:{value:0},cd:{value:10.6},hv:{value:0}},vertexShader:'varying vec2 u;varying float z;varying vec3 n;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);z=-q.z;n=normalize(normalMatrix*vec3(position.x,0.,position.z));gl_Position=projectionMatrix*q;}',
  fragmentShader:'varying vec2 u;varying float z;varying vec3 n;uniform sampler2D m;uniform float on,cd,hv;void main(){vec3 c=mix(vec3(.05),texture2D(m,u).rgb,on);float f=smoothstep(cd+2.4,cd-1.9,z);float s=pow(max(0.,dot(n,normalize(vec3(-.55,.25,.8)))),18.)*.10;c=c*mix(.62,1.,f)*(gl_FrontFacing?1.:.55)*(1.+hv*.12)+(gl_FrontFacing?s*f:0.);gl_FragColor=vec4(c,gl_FrontFacing?smoothstep(.02,.62,f):.30*f+.10);}'});
  const q=new THREE.Mesh(g,m);q.rotation.y=i*step;q.position.y=-i*rise;q.userData={i};G.add(q);P.push(q)});
 const want=i=>{const q=P[i];if(!q||q.userData.asked)return;q.userData.asked=1;ld.load(items[i].src,t=>{t.anisotropy=R.capabilities.getMaxAnisotropy();q.userData.still=t;if(!q.userData.live){q.material.uniforms.m.value=t;q.material.uniforms.on.value=1}})};
 let dens=2,W=1,H=1,top=0,len=1,pos=-.6,vel=0,cur=-1,mx=0,ax=0,vis=false,raf=0,hv=-1,drag=null,film=null;const ray=new THREE.Raycaster(),v=new THREE.Vector2();
 /* one film at a time: the one facing you */
 function show(i){const q=P[i];if(film&&film!==q){film.userData.v.pause();film=null}if(!q||!items[i].video||opt.still||(opt.calm&&opt.calm()))return;const d=q.userData;
  if(!d.v){const e=d.v=document.createElement('video');e.muted=e.loop=e.playsInline=true;e.setAttribute('playsinline','');e.preload='auto';e.src=opt.clip?opt.clip(items[i].video):items[i].video;e.addEventListener('playing',()=>{if(d.live)return;const t=new THREE.VideoTexture(e);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;d.live=t;q.material.uniforms.m.value=t;q.material.uniforms.on.value=1})}
  film=q;d.v.play().catch(()=>{})}
 function fit(){W=stage.clientWidth;H=stage.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,dens));R.setSize(W,H,false);C.aspect=W/H;C.updateProjectionMatrix();top=sec.getBoundingClientRect().top+scrollY;len=sec.offsetHeight-H;const d=W>H*.95?10.6:13.6;C.userData.d=d;P.forEach(q=>q.material.uniforms.cd.value=d)}
 let lt=0,late=0;function frame(t){raf=0;const gap=t-lt,dt=Math.min(.05,gap/1000);lt=t;/* on a phone that struggles, draw fewer pixels before dropping frames */if(gap>26&&gap<200)late++;else if(late)late-=.5;if(late>30&&dens>1){dens-=.5;late=0;fit()}
  /* follow the scroll closely, with only a light pull towards the nearest project, so the smallest move back is visible */
  const to=Math.max(0,Math.min(1,(scrollY-top)/len))*N,n0=Math.round(to),f=to-n0,snap=n0+f*(.62+Math.abs(f)*.76),was=pos;pos+=(snap-pos)*(opt.still?1:1-Math.exp(-dt*(drag?16:7.5)));
  const nv=dt?(pos-was)/dt:0;vel+=(Math.max(-3,Math.min(3,nv))-vel)*(1-Math.exp(-dt*6));ax+=(mx-ax)*(1-Math.exp(-dt*3));
  G.rotation.y=-pos*step+ax*.25;G.rotation.z=.08+(opt.still?0:vel*.035);G.position.y=pos*rise;C.position.set(0,.55-(opt.still?0:vel*.16),C.userData.d);C.lookAt(0,0,0);
  const n=Math.max(0,Math.min(N,Math.round(pos)));for(const k of[0,1,-1,2,-2,3,-3])want(n+k);P.forEach((q,i)=>{const o=Math.abs(i-pos),z=1-Math.min(o,4)*.014;q.visible=o<4.2;q.scale.set(z,1,z);/* the nearest sits just proud of its neighbours */q.material.uniforms.hv.value=i===hv?1:0});
  if(n!==cur){const d=cur<0?0:Math.sign(n-cur);cur=n;opt.on(n,d);show(n)}R.render(S,C);if(vis&&!document.hidden&&!api.paused)raf=requestAnimationFrame(frame)}
 const jump=y=>scrollTo({top:Math.max(top,Math.min(top+len,y)),behavior:'instant'});
 const api={paused:false,run(){const go=vis&&!document.hidden&&!api.paused;if(go){if(!raf)raf=requestAnimationFrame(frame);if(film&&film.userData.v.paused)film.userData.v.play().catch(()=>{})}else if(film)film.userData.v.pause()},fit,goTo(i){scrollTo({top:top+len*Math.max(0,Math.min(N,i))/N,behavior:opt.still?'auto':'smooth'})},cur:()=>cur,hit:(x,y)=>pick({clientX:x,clientY:y}),pos:()=>pos,film:()=>film&&{i:film.userData.i,t:film.userData.v.currentTime,live:!!film.userData.live}};
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)fit();api.run()}).observe(stage);document.addEventListener('visibilitychange',api.run);new ResizeObserver(fit).observe(document.body);
 const pick=e=>{const k=stage.getBoundingClientRect();v.set((e.clientX-k.left)/W*2-1,1-(e.clientY-k.top)/H*2);ray.setFromCamera(v,C);const x=ray.intersectObjects(P.filter(q=>q.visible))[0];return x?x.object.userData.i:-1};
 stage.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('a,button'))return;drag={x:e.clientX,y:scrollY,far:0}});
 addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.far=Math.max(drag.far,Math.abs(dx));if(drag.far>7){stage.style.cursor='grabbing';jump(drag.y-dx/Math.min(W,900)*3.2*len/N)}});
 let spun=0;const end=()=>{if(drag&&drag.far>7){spun=performance.now();api.goTo(Math.round((scrollY-top)/len*N))}drag=null;stage.style.cursor=''};addEventListener('pointerup',end);addEventListener('pointercancel',end);
 stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.2){e.preventDefault();jump(scrollY+e.deltaX)}},{passive:false});
 addEventListener('keydown',e=>{if(!vis||api.paused||!/^Arrow(Left|Right)$/.test(e.key)||e.target.closest('input,textarea,[tabindex],dialog'))return;if(scrollY<top-H*.4||scrollY>top+len+H*.4)return;e.preventDefault();api.goTo(cur+(e.key==='ArrowRight'?1:-1))});
 stage.addEventListener('pointermove',e=>{mx=e.clientX/W-.5;if(e.pointerType==='mouse'&&!drag){hv=e.target.closest('a,button')?-1:pick(e);if(Math.abs(hv-pos)>1.6)hv=-1;stage.style.cursor=hv>=0?'pointer':'grab'}});
 stage.addEventListener('click',e=>{if(e.target.closest('a,button')||performance.now()-spun<250)return;const i=pick(e);if(i<0)return;/* a picture always opens its own project, even if it is not quite centred yet */Math.abs(i-pos)<1.6?opt.open(i,e):api.goTo(i)});return api}
