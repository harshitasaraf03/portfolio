/* Keeps the site quick on any connection. It watches how fast files really arrive and, when that is slow,
   switches pictures, films and songs to light versions. It keeps watching, so moving from wifi to mobile data (or back)
   is picked up in the middle of a visit. Anything that fails to load is asked for again when the line returns. */
const LIGHT_IMG=new Set(["gg-tips-5", "lpg-booth", "lpg-stage", "lpg-us", "paris-9750", "paris-join", "paris-stitched", "society-post30", "society-post31", "society-post33", "society-post36", "synthe-1", "synthe-glass", "tua-menu-1", "tua-menu-2", "tua-menu-3", "tua-menu-4", "visto-g10"]),LIGHT_CLIP=new Set(["astor-hobby", "dharma-embroidery", "gk-globe", "hynd-claw", "hynd-reveal", "iip-reel", "lpg-reel1", "lpg-reel2", "lpg-reel3", "lpg-reel4", "lpg-reel5", "otl-reel", "paris-process", "perimas-spinners", "samplr-icon", "tua-people"]),LIGHT_COVER=new Set(["alchemy-p", "aspr-p", "astor-p", "camelia-p", "hynd-reveal", "in-their-own-hand-p", "india-in-paris", "invitations-p", "juto-p", "lpg-endermologie", "mabelle-p", "minimalism-p", "niraam-p", "outside-the-lines", "patinique", "perimas-p", "poorna-p", "samplr", "sian-p", "small-brand-notes-p", "still-life-labels-p", "synthe", "the-society", "tua", "visto"]);
const Net=(()=>{
 const c=navigator.connection||{};let rate=0,force=/[?&]light/.test(location.search);
 const seen=e=>{if(e.transferSize<60000||!e.responseStart)return;const s=(e.responseEnd-e.requestStart)/1000,r=e.transferSize*8/1e6/Math.max(.02,s);rate=rate?rate*.6+r*.4:r;document.documentElement.classList.toggle('light-net',slow())};
 /* below about 1.8 megabits a second counts as slow */
 const slow=()=>force||!!c.saveData||/2g|3g/.test(c.effectiveType||'')||(rate>0&&rate<1.8),save=()=>!!c.saveData||/2g/.test(c.effectiveType||'');
 try{new PerformanceObserver(l=>l.getEntries().forEach(seen)).observe({type:'resource',buffered:true})}catch(e){}
 c.addEventListener&&c.addEventListener('change',()=>{rate=0});
 const lost=new Map(),again=()=>{lost.forEach((n,e)=>{if(!e.isConnected||n>6)return lost.delete(e);const s=e.getAttribute('src');if(s){e.setAttribute('src',s)}})};
 addEventListener('error',e=>{const t=e.target;if(t&&/^(IMG|VIDEO)$/.test(t.tagName)){const n=(lost.get(t)||0)+1;lost.set(t,n);if(navigator.onLine!==false&&n<7)setTimeout(()=>lost.has(t)&&t.isConnected&&t.setAttribute('src',t.getAttribute('src')),1200*n)}},true);
 addEventListener('load',e=>{lost.delete(e.target)},true);addEventListener('online',()=>{rate=0;again()});
 if(window.THREE){const L=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=function(u,ok,pr){let n=0;const go=()=>L.call(this,u,ok,pr,()=>{if(n++<8)setTimeout(go,Math.min(12000,1200*n))});return go()}}
 const file=(k,m)=>slow()&&LIGHT_IMG.has(k)?`l/${k}.webp`:m;
 return{slow,save,rate:()=>+rate.toFixed(2),img:k=>file(k,`m/${k}.webp`),clip:p=>{const k=p.split('/').pop().replace('.mp4','');return slow()&&LIGHT_CLIP.has(k)?`l/${k}.mp4`:p},cover:p=>slow()&&LIGHT_COVER.has(p.slice(2,-5))?p.replace('h/','l/h-'):p}})();
