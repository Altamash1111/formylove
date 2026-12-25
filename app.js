const $=s=>document.querySelector(s),world=$('#world'),sharp=$('#sharp'),sg=sharp.getContext('2d'),fx=$('#fx');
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
function zoom(k,x,y){$('#info').classList.remove('on');const s=Math.min(28,Math.max(.2,v.s*k));k=s/v.s;v.x=x-(x-v.x)*k;v.y=y-(y-v.y)*k;v.s=s;move()}
const P=new Map(),st=$('#stage');let moved=0,last=0;
let down=null;
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);if(!P.size){moved=0;down={x:e.clientX,y:e.clientY}}else down=null;P.set(e.pointerId,e)};
st.onpointermove=e=>{const o=P.get(e.pointerId);if(!o)return;const q=[...P.values()].find(a=>a.pointerId!=e.pointerId),dx=e.clientX-o.clientX,dy=e.clientY-o.clientY;moved+=Math.abs(dx)+Math.abs(dy);
 if(q){moved=99;v.x+=dx/2;v.y+=dy/2;const a=Math.hypot(o.clientX-q.clientX,o.clientY-q.clientY),b=Math.hypot(e.clientX-q.clientX,e.clientY-q.clientY);zoom(b/(a||1),(e.clientX+q.clientX)/2,(e.clientY+q.clientY)/2)}else if(moved>14){$('#info').classList.remove('on');v.x+=dx;v.y+=dy;move()}P.set(e.pointerId,e)};
st.onpointerup=st.onpointercancel=e=>{P.delete(e.pointerId);const tap=down&&e.type=='pointerup'&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<14;if(!P.size)down=null;if(!tap)return;
 const x=(e.clientX-v.x)/v.s,y=(e.clientY-v.y)/v.s,now=Date.now();if(now-last<300){zoom(3,e.clientX,e.clientY);last=0;$('#info').classList.remove('on');return}last=now;
 sel=null;for(let i=words.length-1;i>=0;i--){const w=words[i];if(x>=0&&y>=0&&x<IW&&y<IH&&x>=w.x&&x<w.x+w.w&&y>=w.y&&y<w.y+w.h){sel=w;break}}
 lang=-1;if(sel)show(sel.i,e.clientX,e.clientY);else $('#info').classList.remove('on');refine()};
st.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0016),e.clientX,e.clientY)},{passive:false});
function show(i,x,y){const[n,p,r,note]=L[i],a=$('#info');a.innerHTML=`${n}<b dir="auto">${p}</b>${r?`<i>${r}</i><br>`:''}Meaning: I love you.${note?`<br>${note}`:''}<br><button>Close</button>`;a.classList.add('on');a.style.cssText='';if(x!=null){const h=a.offsetHeight,wd=a.offsetWidth;a.style.cssText=`right:auto;bottom:auto;left:${Math.max(12,Math.min(W-wd-12,x-wd/2))}px;top:${y-h-26>10?y-h-26:Math.min(H-h-10,y+26)}px`}a.querySelector('button').onclick=()=>{a.classList.remove('on');sel=null;lang=-1;refine()}}
function list(q=''){$('#list ul').innerHTML=L.map((l,i)=>(l[0]+l[1]).toLowerCase().includes(q.toLowerCase())?`<li tabindex="0" data-i="${i}">${l[0]}<bdi>${l[1]}</bdi></li>`:'').join('')||'<li>No match. Try another name.</li>'}
$('#bl').onclick=()=>{list();$('#list').classList.add('on')};$('#q').oninput=e=>list(e.target.value);
$('#list ul').onclick=$('#list ul').onkeydown=e=>{const li=e.target.closest('[data-i]');if(!li||e.key&&e.key!='Enter')return;lang=+li.dataset.i;sel=null;show(lang);$('#list').classList.remove('on');fit()};
$('#bm').onclick=()=>{$('#letter p').innerHTML=LETTER.split(/(\s+)/).map((w,i)=>`<span style="animation-delay:${i*.07}s">${w}</span>`).join('');$('#letter').classList.add('on')};
document.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>b.closest('aside,section').classList.remove('on'));
let A,loop,k=0;$('#mu').onclick=e=>{if(loop){clearInterval(loop);loop=0;e.target.textContent='Music';return}A=A||new AudioContext();A.resume();e.target.textContent='Pause music';
 loop=setInterval(()=>{const ch=[[220,277,330,440],[185,220,277,370],[147,185,220,294],[165,208,247,330]][(k>>3)%4],o=A.createOscillator(),a=A.createGain(),t=A.currentTime;o.frequency.value=ch[[0,1,2,3,2,1,2,1][k++%8]]*2;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(.06,t+.06);a.gain.exponentialRampToValueAtTime(.001,t+2.4);o.connect(a).connect(A.destination);o.start();o.stop(t+2.5)},500)};
function size(){W=innerWidth;H=innerHeight;for(const c of[sharp,fx]){c.width=W*DPR;c.height=H*DPR}fit()}
addEventListener('resize',size);size();
$('#reset').onclick=()=>{sel=null;lang=-1;$('#info').classList.remove('on');fit()};
build().then(refine).catch(()=>{$('#say').textContent='The photo could not load. Please refresh the page.'});
