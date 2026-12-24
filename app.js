const $=s=>document.querySelector(s),world=$('#world'),sharp=$('#sharp'),sg=sharp.getContext('2d'),fx=$('#fx'),fg=fx.getContext('2d');
const F='"Noto Sans",system-ui,sans-serif',R=1.5,DPR=Math.min(devicePixelRatio||1,2);
let W,H,IW,IH,words=[],ready=false,done=0,v={s:1,x:0,y:0},sel=null,lang=-1,idle,job=0;
function draw(g,w,back){const p=L[w.i][1];g.font='600 20px '+F;const m=w.m||(w.m=g.measureText(p).width);
 if(back){g.globalAlpha=w.base?1:.7;g.fillStyle=w.c;g.fillRect(w.x,w.y,w.w+.4,w.h+.4);g.globalAlpha=1}
 g.save();g.translate(w.x,w.y+w.h/2);g.scale(w.w*.96/m,w.h/19);g.textBaseline='middle';g.fillStyle=w.t;g.fillText(p,0,0);g.restore()}
async function build(){const img=new Image();img.src='photo.jpg';await img.decode();IW=img.width;IH=img.height;
 const s=document.createElement('canvas');s.width=IW;s.height=IH;const sx=s.getContext('2d',{willReadFrequently:true});sx.drawImage(img,0,0);const D=sx.getImageData(0,0,IW,IH).data;
 let n=0;const add=(x,y,w,h,d)=>{let r=0,g=0,b=0,q=0,k=0;for(let j=Math.floor(y);j<Math.min(IH,y+h);j++)for(let i=Math.floor(Math.max(0,x));i<Math.min(IW,x+w);i++){const p=(j*IW+i)*4,l=(D[p]+D[p+1]+D[p+2])/3;r+=D[p];g+=D[p+1];b+=D[p+2];q+=l*l;k++}
  if(!k)return;r/=k;g/=k;b/=k;const l=(r+g+b)/3;
  if(d<3&&q/k-l*l>[90,130,200][d]){for(let a=0;a<4;a++)add(x+(a%2)*w/2,y+(a>>1)*h/2,w/2,h/2,d+1);return}
  const f=l>125?.88:1,o=l>125?0:28,col=(f,o)=>`rgb(${r*f+o|0},${g*f+o|0},${b*f+o|0})`;words.push({x,y,w,h,c:col(1,0),t:col(f,o),i:(n+=13)%60})};
 for(let y=0,row=0;y<IH;y+=22,row++)for(let x=-(row%3)*20;x<IW;x+=60)add(x,y,60,22,0);
 world.width=IW*R;world.height=IH*R;world.style.width=IW+'px';world.style.height=IH+'px';
 const g=world.getContext('2d');g.scale(R,R);fit();
 let i=0;await new Promise(res=>(function step(){const t=performance.now();while(i<words.length&&performance.now()-t<9)draw(g,words[i++],true);done=i/words.length;i<words.length?requestAnimationFrame(step):res()})());ready=true}
function fit(){if(!IW)return;const m=W<=900,l=m?18:W*.38,t=m?100:40,aw=W-l-(m?18:50),ah=H-t-(m?140:40);v.s=Math.min(aw/IW,ah/IH);v.fit=v.s;v.x=l+(aw-IW*v.s)/2;v.y=t+(ah-IH*v.s)/2;move()}
/* movement only changes a CSS transform; sharp words are drawn once it stops */
let raf=0;function move(){job++;clearTimeout(idle);raf||(raf=requestAnimationFrame(()=>{raf=0;document.body.classList.toggle("near",v.s>v.fit*1.3);world.style.transform=`translate3d(${v.x}px,${v.y}px,0) scale(${v.s})`;sg.clearRect(0,0,sharp.width,sharp.height)}));idle=setTimeout(refine,160)}
function refine(){const id=++job;sg.setTransform(1,0,0,1,0,0);sg.clearRect(0,0,sharp.width,sharp.height);if(!ready)return;
 sg.setTransform(DPR*v.s,0,0,DPR*v.s,DPR*v.x,DPR*v.y);
 if(lang>=0){sg.fillStyle='#0a0506b8';sg.fillRect(0,0,IW,IH)}
 const zoomed=v.s*DPR>R*1.2,q=words.filter(w=>(lang>=0?w.i==lang:zoomed)&&w.x*v.s+v.x<W&&(w.x+w.w)*v.s+v.x>0&&w.y*v.s+v.y<H&&(w.y+w.h)*v.s+v.y>0);
 let i=0;(function step(){if(id!=job)return;const t=performance.now();while(i<q.length&&performance.now()-t<8)draw(sg,q[i++],true);
  if(i<q.length)return requestAnimationFrame(step);if(sel){sg.strokeStyle='#ffe0a0';sg.lineWidth=2/v.s;sg.shadowColor='#ffd580';sg.shadowBlur=20;sg.strokeRect(sel.x,sel.y,sel.w,sel.h);sg.shadowBlur=0}})()}
function zoom(k,x,y){const s=Math.min(28,Math.max(.2,v.s*k));k=s/v.s;v.x=x-(x-v.x)*k;v.y=y-(y-v.y)*k;v.s=s;move()}
const P=new Map(),st=$('#stage');let moved=0,last=0;
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);if(!P.size)moved=0;P.set(e.pointerId,e)};
st.onpointermove=e=>{const o=P.get(e.pointerId);if(!o)return;const q=[...P.values()].find(a=>a.pointerId!=e.pointerId),dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;moved+=Math.abs(dx)+Math.abs(dy);
 if(q){moved=99;v.x+=dx/2;v.y+=dy/2;const a=Math.hypot(o.clientX-q.clientX,o.clientY-q.clientY),b=Math.hypot(e.clientX-q.clientX,e.clientY-q.clientY);zoom(b/(a||1),(e.clientX+q.clientX)/2,(e.clientY+q.clientY)/2)}else{v.x+=dx;v.y+=dy;move()}P.set(e.pointerId,e)};
st.onpointerup=st.onpointercancel=e=>{P.delete(e.pointerId);if(moved>10||e.type!='pointerup')return;const x=(e.clientX-v.x)/v.s,y=(e.clientY-v.y)/v.s,now=Date.now();
 if(now-last<300)zoom(3,e.clientX,e.clientY);last=now;sel=words.find(w=>x>=w.x&&x<w.x+w.w&&y>=w.y&&y<w.y+w.h)||null;if(sel)show(sel.i);else $('#info').classList.remove('on');move()};
st.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:false});
function show(i){const[n,p,r,note]=L[i],a=$('#info');a.innerHTML=`${n}<b dir="auto">${p}</b>${r?`<i>${r}</i><br>`:''}Meaning: I love you.${note?`<br>${note}`:''}<br><button>Close</button>`;a.classList.add('on');a.querySelector('button').onclick=()=>{a.classList.remove('on');sel=null;lang=-1;refine()}}
function list(q=''){$('#list ul').innerHTML=L.map((l,i)=>(l[0]+l[1]).toLowerCase().includes(q.toLowerCase())?`<li tabindex="0" data-i="${i}">${l[0]}<bdi>${l[1]}</bdi></li>`:'').join('')||'<li>No match. Try another name.</li>'}
$('#bl').onclick=()=>{list();$('#list').classList.add('on')};$('#q').oninput=e=>list(e.target.value);
$('#list ul').onclick=$('#list ul').onkeydown=e=>{const li=e.target.closest('[data-i]');if(!li||e.key&&e.key!='Enter')return;lang=+li.dataset.i;sel=null;show(lang);$('#list').classList.remove('on');fit()};
$('#bm').onclick=()=>{$('#letter p').innerHTML=LETTER.split(/(\s+)/).map((w,i)=>`<span style="animation-delay:${i*.07}s">${w}</span>`).join('');$('#letter').classList.add('on')};
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('aside,section').classList.remove('on'));
let A,loop,k=0;$('#mu').onclick=e=>{if(loop){clearInterval(loop);loop=0;e.target.textContent='Music';return}A=A||new AudioContext();A.resume();e.target.textContent='Pause music';
 loop=setInterval(()=>{const ch=[[220,277,330,440],[185,220,277,370],[147,185,220,294],[165,208,247,330]][(k>>3)%4],o=A.createOscillator(),a=A.createGain(),t=A.currentTime;o.frequency.value=ch[[0,1,2,3,2,1,2,1][k++%8]]*2;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.06,t+.06);a.gain.exponentialRampToValueAtTime(.001,t+2.4);o.connect(a).connect(A.destination);o.start();o.stop(t+2.5)},500)};
/* intro */
let timers=[],anim;const intro=$('#intro'),say=t=>{const e=$('#say');e.style.opacity=0;timers.push(setTimeout(()=>{e.innerHTML=t;e.style.opacity=1},500))};
const stop=()=>{timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(anim);$('#drift').innerHTML=''};
function end(){stop();intro.classList.add('off');try{sessionStorage.setItem('rida','1')}catch(e){}}
function play(){stop();intro.classList.remove('off');fg.clearRect(0,0,fx.width,fx.height);fit();say('Some feelings are too beautiful<br>for just one language…');
 timers.push(setTimeout(()=>{say('');for(let i=0;i<22;i++){const s=document.createElement('span');s.textContent=L[i*7%60][1];s.style.cssText=`left:${5+Math.random()*65}%;top:${8+Math.random()*80}%;font-size:${18+Math.random()*24}px;animation-delay:${i*.12}s`;$('#drift').append(s)}},3600));
 timers.push(setTimeout(function wait(){ready?gather():(say(`Gathering the words… ${done*100|0}%`),timers.push(setTimeout(wait,900)))},7000))}
function gather(){say('');const P=[];for(let i=0;i<700;i++){const w=words[Math.random()*words.length|0],c=document.createElement('canvas');c.width=90;c.height=24;const g=c.getContext('2d');g.font='600 17px '+F;g.fillStyle=w.c;g.fillText(L[w.i][1],0,18,90);P.push({c,x:Math.random()*W,y:Math.random()*H,tx:v.x+w.x*v.s,ty:v.y+w.y*v.s,d:Math.random()*.3})}
 const t0=performance.now();(function f(now){const t=(now-t0)/4200;fg.setTransform(DPR,0,0,DPR,0,0);fg.clearRect(0,0,W,H);
  for(const p of P){let e=Math.min(1,Math.max(0,(t-p.d)/.65));e=e*e*(3-2*e);const z=1-e*.7;fg.drawImage(p.c,p.x+(p.tx-p.x)*e,p.y+(p.ty-p.y)*e,90*z,24*z)}
  if(t<1.1)anim=requestAnimationFrame(f);else{say('Sixty languages. One love.<br>For Rida Ji, in every language.');timers.push(setTimeout(end,4500))}})(t0)}
function size(){W=innerWidth;H=innerHeight;for(const c of[sharp,fx]){c.width=W*DPR;c.height=H*DPR}fit()}
addEventListener('resize',size);size();
$('#skip').onclick=end;$('#replay').onclick=play;$('#reset').onclick=()=>{sel=null;lang=-1;$('#info').classList.remove('on');fit()};
build().then(refine).catch(()=>{$('#say').textContent='The photo could not load. Please refresh the page.'});
let seen;try{seen=sessionStorage.getItem('rida')}catch(e){}
seen?intro.classList.add('off'):play();
