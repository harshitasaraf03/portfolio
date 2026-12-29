/* One idea, one thread. A red thread leaves the headline and is sewn through every piece as you scroll.
   There are two copies of the same line: a solid one behind the pictures and a stitched one in front,
   so it runs loose across the page and turns into stitches wherever it meets a picture. */
const Thread=(still)=>{
 const box=document.querySelector('#idea'),h=box.querySelector('h2'),li=[...box.querySelectorAll('#walk li')],pic=li.map(l=>l.querySelector('.pic,.vid')),NS='http://www.w3.org/2000/svg',mk=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p&&p.append(e);return e};
 const back=mk('svg',{class:'th back','aria-hidden':'true'}),front=mk('svg',{class:'th front','aria-hidden':'true'}),line=mk('path',{class:'ln'},back),mask=mk('mask',{id:'sewn',maskUnits:'userSpaceOnUse'},mk('defs',{},front)),cut=mk('path',{class:'cut'},mask),dash=mk('path',{class:'ln st',mask:'url(#sewn)'},front),nd=mk('g',{class:'nd'},front);
 mk('path',{d:'M0-1.6L46-2.6Q58-2.2 64 0Q58 2.2 46 2.6L0 1.6Q-5 0 0-1.6Z',transform:'scale(-1 1) translate(-64 0)'},nd);mk('ellipse',{cx:9,cy:0,rx:4.6,ry:1,class:'eye'},nd);
 box.prepend(back);box.append(front);
 /* where the thread goes: [picture, across, down], as fractions of that picture */
 const WIDE=[['w',.86,.62],[0,1.05,.10],[0,.80,.22],[0,.52,.40],[0,.455,.66],[0,.62,.86],[1,.40,-.05],[1,.475,.22],[1,.495,.62],[1,.47,1.05],[1,.10,1.13],[2,.055,.10],[2,.05,.55],[2,.13,.88],[2,.50,.93],[2,.80,.83],[2,1.03,.80],[3,-.13,.58],[3,.045,.76],[3,-.14,.93],[4,1.16,.40],[4,1,.60]],
  SLIM=[['w',.93,.70],['w',.97,1.25],[0,.97,.12],[0,.55,.45],[0,.72,.86],[0,1.04,1.20],[1,.80,-.05],[1,.485,.28],[1,.5,.74],[1,.90,1.08],[2,.955,.06],[2,.965,.55],[2,.72,.84],[2,.95,1.08],[3,1.30,.25],[3,1.24,.7],[3,1.36,1.12],[4,.62,-.10],[4,.90,.22],[4,1,.60]];
 let len=1,map=[],at=0,want=0,raf=0;
 const lay=()=>{const o=box.getBoundingClientRect(),W=box.clientWidth,H=box.scrollHeight,r=e=>{const q=e.getBoundingClientRect();return{x:q.left-o.left,y:q.top-o.top,w:q.width,h:q.height}},R=pic.map(r),hr=r(h),g=document.createRange(),tx=h.firstChild;g.setStart(tx,tx.length-1);g.setEnd(tx,tx.length);const e=g.getBoundingClientRect(),sx=e.right-o.left+W*.012,sy=e.bottom-o.top-e.height*.24;
  const P=[[sx,sy],...(innerWidth>820?WIDE:SLIM).map(([i,x,y])=>i==='w'?[W*x,hr.y+hr.h*y]:[Math.min(W-6,Math.max(6,R[i].x+R[i].w*x)),R[i].y+R[i].h*y])];
  let d=`M${P[0]}`;const k=.17;for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],f=P[i+2]||c;d+=`C${(b[0]+(c[0]-a[0])*k).toFixed(1)} ${(b[1]+(c[1]-a[1])*k).toFixed(1)} ${(c[0]-(f[0]-b[0])*k).toFixed(1)} ${(c[1]-(f[1]-b[1])*k).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}
  [back,front].forEach(s=>s.setAttribute('viewBox',`0 0 ${W} ${H}`));[back,front].forEach(s=>{s.style.width=W+'px';s.style.height=H+'px'});mask.setAttribute('width',W);mask.setAttribute('height',H);[line,cut,dash].forEach(p=>p.setAttribute('d',d));len=line.getTotalLength();line.style.strokeDasharray=cut.style.strokeDasharray=`${len} ${len}`;
  map=[];let m=0;for(let i=0;i<=240;i++){const q=line.getPointAtLength(len*i/240);m=Math.max(m,q.y);map.push(m)}draw(still?len:at);see()};
 const draw=l=>{at=l;line.style.strokeDashoffset=cut.style.strokeDashoffset=len-l;const a=line.getPointAtLength(Math.max(0,l-6)),b=line.getPointAtLength(l);nd.setAttribute('transform',`translate(${b.x} ${b.y}) rotate(${Math.atan2(b.y-a.y,b.x-a.x)*57.3})`);nd.style.opacity=l>len*.012&&l<len*.985&&!still?1:0};
 const step=()=>{raf=0;const n=at+(want-at)*.11;draw(Math.abs(want-n)<.6?want:n);if(at!==want)raf=requestAnimationFrame(step)};
 /* the needle keeps to a line two thirds down the screen */
 const see=()=>{if(still)return;const y=innerHeight*.68-box.getBoundingClientRect().top;let i=0;while(i<240&&map[i+1]<=y)i++;const f=i<240?Math.max(0,Math.min(1,(y-map[i])/Math.max(1,map[i+1]-map[i]))):0;want=y<map[0]?0:len*Math.min(240,i+f)/240;if(!raf&&want!==at)raf=requestAnimationFrame(step)};
 addEventListener('scroll',see,{passive:true});new ResizeObserver(lay).observe(box);document.fonts&&document.fonts.ready.then(lay);lay();return{lay,to:p=>draw(len*p)}};
