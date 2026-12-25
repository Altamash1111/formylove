/* Opening film. The flying pieces are cut from the finished portrait and animated on the GPU,
   so where they land IS the final picture. */
const intro=$('#intro'),say=$('#say');let anim=0,T=0,cue=-1,GL=null,count=0,U={};
const solo=['Urdu','French','Japanese','Hindi','Korean','Italian','Arabic','Russian','Turkish','Greek'].map(n=>L.find(l=>l[0]==n));
const cues=[[.8,'<p>Some feelings are too beautiful</p><p>for just one language…</p>'],[5.2,'']];
let at=5.6;solo.forEach((l,i)=>{cues.push([at,`<strong dir="auto">${l[1]}</strong><small>${l[0]}</small>`]);at+=Math.max(.38,1.3*Math.pow(.84,i))});
const A0=at,DONE=A0+6;
cues.push([A0,''],[A0+.8,'<p class="low">…so here it is in sixty.</p>'],[A0+4,''],[DONE+.2,'<h2>Sixty languages. One love.</h2><small>For Rida Ji, in every language.</small><button id="enter">Enter her portrait</button>']);
function caption(html){say.innerHTML=html;say.className='';void say.offsetWidth;say.className=html.includes('<strong')?'in quick':'in';const b=$('#enter');if(b)b.onclick=end}
function prepare(){if(GL!==null)return;const g=fx.getContext('webgl2',{premultipliedAlpha:true,antialias:false});if(!g){GL=false;return}GL=g;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},pr=g.createProgram();
 g.attachShader(pr,sh(g.VERTEX_SHADER,`#version 300 es
 in vec2 corner;in vec4 rect;in vec4 rnd;uniform vec2 screen,img;uniform vec3 view;uniform float t;out vec2 uv;out float a,s;
 void main(){float k=clamp((t-rnd.w*2.2)/3.6,0.,1.),e=k*k*k*(k*(k*6.-15.)+10.);
  vec2 size=rect.zw*view.z,home=view.xy+(rect.xy+rect.zw*.5)*view.z,mid=screen*.5;
  float ang=rnd.x*6.2832+t*(.12+rnd.y*.1),rad=(.08+sqrt(rnd.y))*max(screen.x,screen.y)*.62;
  vec2 from=mid+vec2(cos(ang),sin(ang))*rad,d=from-home;
  float tw=sin(e*3.14159)*.35;vec2 pos=home+(d+vec2(-d.y,d.x)*tw)*(1.-e);
  float grow=mix(1.3+pow(rnd.z,6.)*5.,1.,e);
  vec2 p=pos+(corner-.5)*(size*grow+.7*e);
  gl_Position=vec4(p.x/screen.x*2.-1.,1.-p.y/screen.y*2.,0,1);uv=(rect.xy+corner*rect.zw)/img;
  a=clamp(t*1.4-rnd.x*1.2,0.,1.)*mix(.35+.65*rnd.z,1.,e);s=smoothstep(.82,1.,e);}`));
 g.attachShader(pr,sh(g.FRAGMENT_SHADER,`#version 300 es
 precision mediump float;in vec2 uv;in float a,s;uniform sampler2D tex;out vec4 o;void main(){vec4 c=texture(tex,uv,-1.5*(1.-s));float k=mix(smoothstep(.73,.93,c.a),c.a,s)*a;o=vec4(mix(min(c.rgb*1.2+.1,1.),c.rgb,s)*k,k);}`));
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS)){GL=false;return}g.useProgram(pr);
 const attr=(name,data,n,div)=>{const l=g.getAttribLocation(pr,name);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STATIC_DRAW);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,g.FLOAT,false,0,0);g.vertexAttribDivisor(l,div)};
 const rect=[],rnd=[];for(const w of words){const x=Math.max(0,w.x),y=Math.max(0,w.y),x2=Math.min(IW,w.x+w.w),y2=Math.min(IH,w.y+w.h);if(x2<=x||y2<=y)continue;rect.push(x,y,x2-x,y2-y);
  /* the face settles slightly first */const far=Math.hypot((x-IW*.5)/IW,(y-IH*.4)/IH);rnd.push(Math.random(),Math.random(),Math.random(),Math.min(1,far*.7+Math.random()*.5))}
 count=rect.length/4;attr('corner',[0,0,1,0,0,1,1,1],2,0);attr('rect',rect,4,1);attr('rnd',rnd,4,1);
 g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,world);g.generateMipmap(g.TEXTURE_2D);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
 for(const n of['screen','img','view','t'])U[n]=g.getUniformLocation(pr,n)}
function frame(dt){T+=dt;while(cue+1<cues.length&&T>=cues[cue+1][0])caption(cues[++cue][1]);
 if(GL){GL.viewport(0,0,fx.width,fx.height);GL.clear(GL.COLOR_BUFFER_BIT);
  if(T>A0){GL.uniform2f(U.screen,W,H);GL.uniform2f(U.img,IW,IH);GL.uniform3f(U.view,v.x,v.y,v.s);GL.uniform1f(U.t,T-A0);GL.drawArraysInstanced(GL.TRIANGLE_STRIP,0,4,count)}}
 /* once every piece is home, the identical portrait underneath takes over */
 intro.style.setProperty('--veil',T<DONE?1:Math.max(0,1-(T-DONE)/.9));intro.style.setProperty('--pieces',T<DONE+.9?1:Math.max(0,1-(T-DONE-.9)/.5));
 if(!GL&&T>A0+1)intro.style.setProperty('--veil',Math.max(0,1-(T-A0-1)/4));intro.classList.toggle('done',T>DONE)}
function run(){cancelAnimationFrame(anim);let prev=performance.now();anim=requestAnimationFrame(function f(now){frame(Math.min(.1,Math.max(0,now-prev)/1000));prev=now;if(T<DONE+2)anim=requestAnimationFrame(f)})}
function end(){cancelAnimationFrame(anim);intro.classList.add('off');document.body.classList.remove('film');try{sessionStorage.setItem('rida','1')}catch(e){}}
function play(){cancelAnimationFrame(anim);fit();prepare();T=0;cue=-1;say.innerHTML='';intro.className='playing';intro.style.setProperty('--veil',1);intro.style.setProperty('--pieces',1);document.body.classList.add('film');frame(0);run()}
function gate(){document.body.classList.add('film');(function p(){intro.style.setProperty('--load',ready?1:done);if(!ready)return setTimeout(p,100);fit();prepare();intro.classList.add('ready')})();
 $('#begin').onclick=()=>{$('#mu').click();play()};$('#quiet').onclick=play}
$('#skip').onclick=end;$('#replay').onclick=()=>ready&&play();
let seen;try{seen=sessionStorage.getItem('rida')}catch(e){}
seen?intro.classList.add('off'):gate();
