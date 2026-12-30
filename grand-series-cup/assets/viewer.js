const vertex=`#version 300 es
layout(location=0) in vec3 P;
layout(location=1) in vec3 A;
layout(location=2) in float I;
layout(location=3) in vec2 UV;
uniform vec4 camera;
uniform vec4 ball;
out vec3 surface,local,N,V;
out vec2 uv;
flat out int id;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 vec3 p=P/2350.,n=A;
 id=int(I+.1);
 if(id>=128){
    id-=128;
    p.yz=R(ball.x)*p.yz;n.yz=R(ball.x)*n.yz;
    p.zx=R(ball.y)*p.zx;n.zx=R(ball.y)*n.zx;
    p.xy=R(ball.z)*p.xy;n.xy=R(ball.z)*n.xy;
    p+=vec3(0.,-2.328-ball.w,8.448);
 }
 local=p;
 p.xy=R(camera.x)*p.xy;n.xy=R(camera.x)*n.xy;
 N=n;surface=p;uv=vec2(UV.x,1.-UV.y);
 V=vec3(0.,-64.,camera.z-.89)-p;
 gl_Position=vec4(vec2(p.x/camera.w,p.z-camera.z-p.y*.0139)*camera.y/7.065,p.y*.10,1.+p.y/64.);
}`;
const fragment=`#version 300 es
precision highp float;
precision highp sampler2DArray;
in vec3 surface,local,N,V;
in vec2 uv;
flat in int id;
uniform sampler2DArray dies;
out vec4 color;
float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 vec3 s=vec3(1,0,0);
 return mix(mix(mix(hash(i),hash(i+s.xyy),f.x),mix(hash(i+s.yxy),hash(i+s.xxy),f.x),f.y),
 mix(mix(hash(i+s.yyx),hash(i+s.xyx),f.x),mix(hash(i+s.yxx),hash(i+1.),f.x),f.y),f.z);
}
float silk(vec3 q,vec3 axis,float dx,float dy){
 vec3 l=normalize(axis),u=normalize(cross(l,vec3(0,0,1))),v=cross(u,l);
 vec2 c=vec2(dot(q,u),dot(q,v))/vec2(dx,dy);
 return exp(-dot(c,c))*smoothstep(.08,.65,dot(q,l));
}
vec3 reflectors(vec3 q,vec3 p,float r){
 vec3 c=vec3(.057,.047,.043)*(.84+.64*q.z);
 vec3 warm=vec3(1.,.84,.62),blue=vec3(.32,.59,1.);
 c+=warm*silk(q,vec3(-6.,-7.,11.)-p,.071+r,.47+r)*3.4;
 c+=vec3(1.,.98,.88)*silk(q,vec3(-8.,-2.,8.)-p,.031+r*.41,.64+r)*4.9;
 c+=blue*silk(q,vec3(6.,3.4,8.)-p,.083+r,.64+r)*6.8;
 c+=blue*silk(q,vec3(-6.,4.4,8.)-p,.088+r,.63+r)*4.4;
 c+=vec3(.84,.93,1.)*silk(q,vec3(7.,-3.8,10.)-p,.035+r,.46+r)*1.55;
 c+=warm*silk(q,vec3(1.,2.,15.)-p,.34+r,.21+r)*4.2;
 c+=warm*silk(q,vec3(-5.,-6.,2.8)-p,.21+r,.16+r)*1.32;
 c+=warm*silk(q,vec3(.6,-7.,1.4)-p,.31+r,.16+r)*.49;
 c+=vec3(.145,.113,.1)*smoothstep(.48,.92,-q.y);
 c+=vec3(.07,.086,.1)*smoothstep(.2,.57,q.z);
 c+=vec3(.102,.069,.035)*smoothstep(.81,.92,-q.z);
 return c;
}
void main(){
 vec3 n=normalize(N),v=normalize(V);
 if(dot(n,v)<0.)n=-n;
 float grain=noise(local*41.)*.57+noise(local*122.)*.43;
 bool walnut=(id==6||id==7);
 float r=id==1?.044:.093;
 vec3 albedo=vec3(.953,.506,.125);
 float ambient=.064;
 if(id==1) albedo=vec3(1.,.662,.213);
 if(id==2){albedo=vec3(1.,.637,.248);ambient=.481;r=.23;}
 if(id==2&&local.y>1.){albedo=vec3(.179,.062,.009);ambient=.315;}
 if(id==3){albedo=vec3(.246,.082,.008);}
 if(id==5){albedo=vec3(.889,.521,.226);r=.216;ambient=.19;}
 if(id==8){albedo=vec3(.954,.531,.194);r=.266;ambient=.314;}
 if(id==9){albedo=vec3(.989,.515,.124);r=.137;ambient=.096;}
 if(id>=16){float shade=dot(texture(dies,vec3(uv,float(id-16))).rgb,vec3(.28,.58,.14));albedo*=.055+pow(shade,1.57)*1.27;r=.149;ambient=.249;}
 vec3 key=normalize(vec3(-.56,-.67,.49));
 float light=.29+.71*clamp(dot(key,n),0.,1.);
 n=normalize(n+(grain-.5)*vec3(.104,-.04,.059));
 vec3 q=reflect(-v,n);
 vec3 env=reflectors(q,surface,r);
 vec3 c=albedo*(env*.64+ambient*light)*(.86+.27*grain);
 if(walnut){
   vec3 s=local*vec3(2.2,2.,55.);
   float w=noise(s+noise(s*.217)*2.1)*.79+.21*grain;
   c=vec3(.182,.039,.011)*(.07+w*w)*light*(id==7?.4:1.)+env*(.019+.096*pow(1.-abs(dot(n,v)),3.));
 }
 if(id==4)c=vec3(.014,.006,.002)*(light+.12);
 // The open 1981 plate alone has a chamfered gold keyline in the brass.
 if(id==5 && abs(local.z-1.564)<.765){
   const float a=1.13097335529;
   vec2 normal81=vec2(sin(a),-cos(a)),tangent81=vec2(cos(a),sin(a));
   vec2 p81=vec2(dot(local.xy,tangent81),local.z-1.564);
   if(dot(local.xy,normal81)>3.95 && abs(p81.x)<.455){
     vec2 inset=abs(p81)-vec2(.404,.705);
     float sd=max(max(inset.x,inset.y),(inset.x+inset.y+.123)*.70710678);
     float aa=clamp(.6*fwidth(sd),.001,.012);
     float groove=1.-smoothstep(.012-aa,.012+aa,abs(sd));
     float gilding=1.-smoothstep(.006-aa,.006+aa,abs(sd+.0012));
     c=mix(c,c*vec3(.37,.26,.15),groove*.88);
     c=mix(c,vec3(1.,.772,.284)*(.85+.2*grain),gilding*.96);
   }
 }

 float occlusion=smoothstep(.03,.42,abs(surface.z));
 c*=mix(.43,1.,occlusion);
 c*=1.08;
 c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
 color=vec4(pow(c,vec3(.455)),1.);
}`;

const $=q=>document.querySelector(q),canvas=$('canvas'),statusText=$('#status'),story=$('#story'),pi=Math.PI,rad=pi/180;
const presets={front:[0,1,6.38],side:[90,1,6.38],back:[180,2.43,8.15]};
const title={front:'One perpetual Cup',side:'A continuous circle',back:'The league charter'};
const copy={front:'Commissioner Abraham Landis Commish receives the Cup for the Grand Series and presents it to the new champion.',side:'The first tier spans 1972 through 1996. The 1996 plaque meets 1972 at the seam. The 1981 championship remains open.',back:'“This is the Game!” The final words stand in relief above the gold. Open the inscription below to read the full charter.'};
const poster={front:'01 Front',side:'03 Profile',back:'04 Charter'};
let yaw=0,zoom=1,focus=6.38,selected='front',transition=null,drag=null,paused=false,bad=false,draw=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let elapsed=0;
const compact=matchMedia('(max-width:820px), (max-width:980px) and (orientation:portrait)');
const ballButton=$('#ballControl');
function ballState(){
 const label=paused?'Resume ball':'Pause ball';
 ballButton.setAttribute('aria-label',label);
 ballButton.title=label;
 ballButton.textContent=paused?'▶':'Ⅱ';
}
paused=reduced;
ballState();
ballButton.onclick=()=>{paused=!paused;ballState()};
function networkNote(){const note=$('.offline');if(note)note.hidden=navigator.onLine}
window.addEventListener('online',networkNote);
window.addEventListener('offline',networkNote);
function scrollStage(){window.scrollTo(0,0)}
$('#returnCup').onclick=()=>{scrollStage();if(!bad)canvas.focus({preventScroll:true})};
const yearKeys=Object.keys(seasons);
for(const [index,id] of yearKeys.entries()){
 const d=seasons[id];
 presets[id]=[Number((64.8-index*14.4).toFixed(1)),5.1,1.61];
 title[id]=d.champ;
 poster[id]=index<2?'05 Inaugural plates':'01 Front';
 const button=document.createElement('button');
 button.dataset.view=id;button.setAttribute('aria-label',id+' '+d.champ);
 button.setAttribute('aria-controls','story');button.title=d.champ;
 const crest=document.createElement('img');crest.alt='';crest.src=art[d.logo];
 const stamp=document.createElement('time');stamp.dateTime=id;stamp.textContent=id;
 button.append(crest,stamp);$('#years').append(button);
}
// The open season has its own panel, never a champion, crest or scorebook.
presets['1981']=[-64.8,5.1,1.61];
poster['1981']='01 Front';
title['1981']='Grand Series Cup front portrait';
const selectablePlates=[...yearKeys,'1981'];
function select(id,instant=false){
 if(!Object.hasOwn(presets,id))return;
 selected=id;
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===id)));
 const [a,z,f]=presets[id],delta=Math.atan2(Math.sin(a*rad-yaw),Math.cos(a*rad-yaw));
 transition={t:performance.now(),y:yaw,dy:delta,z:zoom,dz:z-zoom,f:focus,df:f-focus};
 if(instant||reduced){yaw=a*rad;zoom=z;focus=f;transition=null}
 const season=seasons[id];
 if(id==='back'){
   canvas.setAttribute('aria-description',"In this Action Baseball League, twenty-four professional baseball organizations find the best baseball players in the world, pay them a fair wage according to their skill, talent, and contribution to the team and the league, establish an annual championship season, play hard, fair, and honest professional baseball across the U.S., host a Grand Tournament of Champions for those who have outplayed their fellows, celebrate the Grand Series, and crown the Grand Champions of Baseball, the best of the best. This is the Game!");
 }else canvas.removeAttribute('aria-description');
 const current=id==='1981';
 story.closest('aside').classList.toggle('pilot',!!season||current);
 story.closest('aside').classList.toggle('quest',current);
 story.innerHTML=current?$('#race81').innerHTML:season?scorebook.summary(season):'<h2>'+title[id]+'</h2><p>'+copy[id]+'</p>';
 if(id==='back'){
   const details=document.createElement('details'),summary=document.createElement('summary'),p=document.createElement('p');
   summary.textContent='Read the charter';p.textContent=canvas.getAttribute('aria-description');
   details.append(summary,p);story.append(details);
 }
 networkNote();
 if(!instant&&compact.matches){
   if(season||current)story.closest('aside').scrollIntoView({block:'start'});
   else scrollStage();
 }
 if(bad){$('#fallback').src='media/'+poster[id]+'.png';$('#fallback').alt=season&&Number(id)>1973?'Grand Series Cup front portrait':id==='back'?canvas.getAttribute('aria-description'):title[id];}
}
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>select(button.dataset.view));
select('front',true);
const modal=$('dialog'),film=$('video');
film.onerror=()=>{$('#filmError').hidden=false};
function openFilm(file){$('#filmError').hidden=true;film.src='media/'+file+' - silent.mp4';modal.showModal();film.play().catch(()=>{})}
$('#play').onclick=()=>openFilm('The Grand Series Cup');
$('#detail').onclick=()=>openFilm('The gold baseball');
$('#close').onclick=()=>modal.close();
modal.addEventListener('close',()=>film.pause());
function clamp(n,a,b){return Math.min(b,Math.max(a,n))}
function scale(k,anchor=.5){
 transition=null;
 let next=clamp(zoom*k,.89,7.6);
 focus=clamp(focus+(.5-anchor)*14.13*(1/zoom-1/next),.8,12.6);
 zoom=next;
 if(zoom<=1.05)focus=6.38;
}
$('#home').onclick=()=>select('front');
$('#zin').onclick=()=>scale(1.28);
$('#zout').onclick=()=>scale(1/1.28);
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(clamp(-e.deltaY*.0015,-.34,.34)),e.offsetY/canvas.clientHeight)};
const fingers=new Map();
let pinch=null;
function distance(){const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 canvas.focus({preventScroll:true});transition=null;
 if(e.isTrusted)canvas.setPointerCapture(e.pointerId);
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(fingers.size>=2){drag=null;pinch=distance();return}
 drag=[e.clientX,e.clientY,yaw,focus]
};
canvas.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return;
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(fingers.size>=2){
   let d=distance(),[a,b]=[...fingers.values()],box=canvas.getBoundingClientRect();
   if(d>4&&pinch>4)scale(d/pinch,((a.y+b.y)*.5-box.top)/box.height);
   pinch=d;return
 }
 if(!drag)return;yaw=drag[2]+(e.clientX-drag[0])*.008/Math.sqrt(zoom);focus=clamp(drag[3]+(e.clientY-drag[1])*14.13/(canvas.clientHeight*zoom),.72,12.62)};
canvas.onpointerup=e=>{
 fingers.delete(e.pointerId);pinch=null;
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<4){
   let w=canvas.clientWidth,h=canvas.clientHeight,s=7.065/(zoom*Math.min(1,w/(h*.8)));
   let x=(e.offsetX-w*.5)*2*s/h;
   if(Math.abs(x)<4.08){
     let phi=Math.asin(x/(4.07*Math.hypot(1,x/64)))-Math.atan(x/64),d=4.07*Math.cos(phi),z=focus+(.5-e.offsetY/h)*2*s*(1-d/64)-d*.0139;
     if(z>.77&&z<2.36)for(let k of selectablePlates)if(Math.cos(phi-yaw+presets[k][0]*rad)>Math.cos(.117))select(k);
   }
 }
 drag=null;
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 fingers.delete(e.pointerId);drag=null;pinch=null
};
canvas.ondblclick=()=>select('front');
canvas.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home',' '].includes(e.key))return;
 e.preventDefault();transition=null;
 if(e.key==='ArrowLeft')yaw-=.15;if(e.key==='ArrowRight')yaw+=.15;
 if(e.key==='ArrowUp')focus=clamp(focus+.5,.8,12.6);if(e.key==='ArrowDown')focus=clamp(focus-.5,.8,12.6);
 if(e.key==='+'||e.key==='=')scale(1.22);if(e.key==='-')scale(.82);
 if(e.key==='Home')select('front');if(e.key===' '){paused=!paused;ballState()}
};
async function start(){
 const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:true});
 if(!gl)throw Error('WebGL 2 unavailable');
 function shader(type,code){let s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 let prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const packed=window.cupMesh;
 delete window.cupMesh;
 const raw=Uint8Array.fromBase64?Uint8Array.fromBase64(packed):decodeString(packed);
 function decodeString(s){const text=atob(s),result=new Uint8Array(text.length);for(let i=0;i<text.length;i++)result[i]=text.charCodeAt(i);return result}
 const stream=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate'));
 const planes=new Uint8Array(await new Response(stream).arrayBuffer());
 if(planes.length!==27670512)throw Error('Incomplete model');
 const decoded=new ArrayBuffer(planes.length),bytes=new Uint8Array(decoded);
 let x=0,k=0;
 for(let j=0;j<12;j++)for(let i=j;i<12*N;i+=12){x=(x+planes[k++])&255;bytes[i]=x}
 for(let j=0;j<4;j++)for(let i=12*N+j;i<bytes.length;i+=4)bytes[i]=planes[k++];
 const indices=new Uint32Array(decoded,N*12);
 for(let i=1;i<indices.length;i++)indices[i]+=indices[i-1];
 let v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(decoded,0,N*12),gl.STATIC_DRAW);
 [[3,gl.SHORT,false,0],[3,gl.BYTE,true,6],[1,gl.UNSIGNED_BYTE,false,9],[2,gl.UNSIGNED_BYTE,true,10]].forEach(([n,type,norm,off],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,norm,12,off)});
 const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 const tex=gl.createTexture(),target=gl.TEXTURE_2D_ARRAY;gl.bindTexture(target,tex);
 const images=await Promise.all(art.map(async src=>{let im=new Image();im.src=src;await im.decode();return im}));
 const a=document.createElement('canvas');a.width=a.height=300;
 const c=a.getContext('2d');gl.texImage3D(target,0,gl.RGBA8,300,300,images.length,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 images.forEach((im,i)=>{c.clearRect(0,0,300,300);c.drawImage(im,0,0,300,300);gl.texSubImage3D(target,0,0,0,i,300,300,1,gl.RGBA,gl.UNSIGNED_BYTE,a)});
 gl.generateMipmap(target);gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const camera=gl.getUniformLocation(prog,'camera'),ball=gl.getUniformLocation(prog,'ball');
 let last=performance.now(),nextSpin=3.9,nextLift=2.4,rot=0;
 function paint(now){
   let w=canvas.clientWidth,h=canvas.clientHeight,ds=Math.min(devicePixelRatio,1.7,1800/Math.max(w,h));
   let W=Math.round(w*ds),H=Math.round(h*ds);
   if(W!==canvas.width||H!==canvas.height){canvas.width=W;canvas.height=H;gl.viewport(0,0,W,H)}
   if(transition){
     let r=transition,f=clamp((now-r.t)/1050,0,1),k=.5-.5*Math.cos(pi*f);
     yaw=r.y+r.dy*k;zoom=r.z+r.dz*k;focus=r.f+r.df*k;
     if(f>=1)transition=null;
   }
   let dt=clamp((now-last)*.001,0,.055);last=now;
   if(!paused&&!modal.open&&!document.hidden)elapsed+=dt;
   let t=elapsed,lift=0,phase=t-nextLift;
   if(phase>=0&&phase<3.75)lift=.83*Math.pow(Math.sin(pi*phase/3.75),2.4);
   if(phase>3.75)nextLift=t+4+Math.random()*12;
   if(t>nextSpin+1.6){rot+=2*pi;nextSpin=t+5+Math.random()*13}
   let u=clamp((t-nextSpin)/1.6,0,1);
   gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   gl.uniform4f(camera,yaw,zoom*Math.min(1,w/(h*.8)),focus,w/h);
   gl.uniform4f(ball,.38*Math.sin(.71*t),-.26*t-rot-2*pi*u*u*(3-2*u),.47*Math.sin(.45*t)+.14*Math.sin(.81*t),lift);
   gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
 }
 paint(last);
 let error=gl.getError();if(error!==gl.NO_ERROR)throw Error('WebGL '+error);
 document.body.dataset.ready='3d';statusText.textContent='3D  /  GSC';
 document.body.dataset.triangles=indices.length/3;
 let prev=0;
 function animate(t){if(!bad&&!modal.open&&!document.hidden&&!$('#scorebook').open&&(drag||transition||t-prev>34)){paint(t);prev=t}requestAnimationFrame(animate)}
 requestAnimationFrame(animate);
}
function showStills(){
 bad=true;document.body.dataset.ready='still';
 statusText.textContent='Still views';$('#help').textContent='3D is unavailable. Use the view buttons for stills or choose a year for its story.';
 canvas.hidden=true;$('#fallback').hidden=false;$('#tools').hidden=true;select(selected,true);
}
canvas.addEventListener('webglcontextlost',showStills,{once:true});
const bundle=document.createElement('script');
bundle.src='assets/cup.js';
bundle.onerror=showStills;
bundle.onload=()=>start().catch(showStills);
document.head.append(bundle);
