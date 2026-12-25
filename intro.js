/* The opening film. One clock drives every scene, so nothing can drift or stutter apart. */
const intro=$('#intro'),say=$('#say'),ease=x=>x<=0?0:x>=1?1:x*x*x*(x*(6*x-15)+10);
let anim=0,T=0,cue=-1,gold=[],parts=[];
function sprite(text,color){const c=document.createElement('canvas');c.width=132;c.height=34;const g=c.getContext('2d');g.font='600 22px '+F;g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,66,17,128);return c}
function prepare(){if(!gold.length)gold=L.map((l,i)=>sprite(l[1],i%3?'#d8b978':'#f4ebdd'));
 const n=W<700?1500:2400,step=words.length/n;parts=Array.from({length:n},(_,k)=>{const w=words[k*step|0];return{w,s:sprite(L[w.i][1],w.c),x:(Math.random()-.5)*2.4,y:(Math.random()-.5)*2.4,z:Math.random(),d:Math.random()}})}
const solo=['Urdu','French','Japanese','Hindi','Korean','Italian','Arabic','Russian','Turkish','Greek'].map(n=>L.find(l=>l[0]==n));
const cues=[[.8,'<p>Some feelings are too beautiful</p>'],[2.6,'<p>Some feelings are too beautiful</p><p>for just one language…</p>'],[5.6,'']];
let at=6;solo.forEach((l,i)=>{cues.push([at,`<strong dir="auto">${l[1]}</strong><small>${l[0]}</small>`]);at+=Math.max(.38,1.3*Math.pow(.84,i))});
cues.push([at,''],[at+3.6,'<p class="low">…so here it is in sixty.</p>'],[at+7,''],[at+9,'<h2>Sixty languages. One love.</h2><small>For Rida Ji, in every language.</small><button id="enter">Enter her portrait</button>']);
const A0=at,GATHER=at+3.2,REVEAL=at+7.4;
function show(html){say.innerHTML=html;say.className='';void say.offsetWidth;say.className=html.includes('<strong')?'in quick':'in';const b=$('#enter');if(b)b.onclick=end}
/* lines already on screen should not animate again */
function frame(dt){T+=dt;while(cue+1<cues.length&&T>=cues[cue+1][0]){cue++;show(cues[cue][1]);if(cue==1)say.firstChild.style.animation='none'}
 fg.setTransform(DPR,0,0,DPR,0,0);fg.clearRect(0,0,W,H);const cx=W/2,cy=H/2,R2=Math.max(W,H)*.55;
 /* dust */
 for(let i=0;i<60;i++){const y=(i*137.5-T*(4+i%5*3))%H;fg.globalAlpha=(.12+.1*Math.sin(T+i))*(1-ease((T-REVEAL)/2));fg.fillStyle='#e6c88a';fg.beginPath();fg.arc((i*211.3)%W,y<0?y+H:y,i%7?1:2.2,0,7);fg.fill()}
 const flight=ease((T-A0)/1.5),fade=ease((T-REVEAL)/2);
 if(T>A0&&fade<1)for(const p of parts){const z=((p.z-(T-A0)*.11)%1+1)%1+.12,k=.42/z,px=cx+p.x*R2*k,py=cy+p.y*R2*k,e=ease((T-GATHER-p.d*1.4)/2.8),w=p.w;
  const tx=v.x+(w.x+w.w/2)*v.s,ty=v.y+(w.y+w.h/2)*v.s,swirl=Math.sin(e*Math.PI)*.22,dx=px-tx,dy=py-ty;
  const x=tx+(dx-dy*swirl)*(1-e),y=ty+(dy+dx*swirl)*(1-e),wid=Math.min(160,56*k)*(1-e)+Math.max(22,w.w*v.s*3.2)*e,hi=wid*34/132;
  const a=flight*(1-fade)*(e*1+(1-e)*Math.min(1,(1.12-z)*2.2));if(a<=.01)continue;
  if(e<1){fg.globalAlpha=a*(1-e);fg.drawImage(gold[w.i],x-wid/2,y-hi/2,wid,hi)}
  if(e>0){fg.globalAlpha=a*e;fg.drawImage(p.s,x-wid/2,y-hi/2,wid,hi)}}
 fg.globalAlpha=1;intro.style.setProperty('--veil',1-ease((T-REVEAL)/2.4));intro.classList.toggle('done',T>REVEAL)}
function run(){cancelAnimationFrame(anim);let prev=performance.now();anim=requestAnimationFrame(function f(now){frame(Math.min(.1,Math.max(0,now-prev)/1000));prev=now;if(T<A0+12)anim=requestAnimationFrame(f)})}
function end(){cancelAnimationFrame(anim);intro.classList.add('off');document.body.classList.remove('film');try{sessionStorage.setItem('rida','1')}catch(e){}}
function play(){cancelAnimationFrame(anim);fit();prepare();T=0;cue=-1;say.innerHTML='';intro.className='playing';intro.style.setProperty('--veil',1);document.body.classList.add('film');run()}
function gate(){document.body.classList.add('film');(function p(){intro.style.setProperty('--load',ready?1:done);if(!ready)return setTimeout(p,100);intro.classList.add('ready')})();
 $('#begin').onclick=()=>{$('#mu').click();play()};$('#quiet').onclick=play}
$('#skip').onclick=end;$('#replay').onclick=play;
let seen;try{seen=sessionStorage.getItem('rida')}catch(e){}
seen?intro.classList.add('off'):gate();
