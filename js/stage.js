{
const cv=document.getElementById('stage'),g=cv.getContext('2d'),secs=SCENES.filter(s=>s.id!='heart').map(s=>document.getElementById(s.id)),HEART=secs.length,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');
const N=Math.max(...SCENES.map(s=>(s.v=s.make()).length));
// Shuffle block order (never block 0), then pad every scene to N blocks so they can all morph.
const prep=(s,k)=>{seed=100+k;const v=s.v;for(let i=v.length-1;i>1;i--){const j=1+Math.floor(rnd()*i);[v[i],v[j]]=[v[j],v[i]]}
 const m=v.length;v.forEach(q=>q.c=hex(q.c));for(let i=m;i<N;i++){const q=v[1+i%(m-1)];v.push({...q,x:q.x+q.w/2,y:q.y+q.d/2,w:0,d:0,h:0,ghost:1,tip:0})}};
SCENES.forEach(prep);
// Redraw one scene after its data changes (used by js/main.js).
window.rebuildScene=id=>{const k=SCENES.findIndex(s=>s.id==id),s=SCENES[k];s.v=s.make();prep(s,k);size()};
let W,H,dpr,cams;const narrow=()=>W<H*1.05;
const proj=(c,x,y,z)=>[c.ox+(x*c.cos-y*c.sin)*c.u,c.oy+((x*c.sin+y*c.cos)*c.k-z*c.kz)*c.u];
function fit(s){const a=s.yaw*Math.PI/180,c={u:1,ox:0,oy:0,cos:Math.cos(a),sin:Math.sin(a),k:s.tilt,kz:Math.sqrt(1-s.tilt**2),yaw:s.yaw,tilt:s.tilt};
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const put=p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])};
 s.v.forEach(q=>{if(!q.ghost)for(const i of[0,1])for(const j of[0,1])for(const l of[0,1])put(proj(c,q.x+i*q.w,q.y+j*q.d,q.z+l*q.h))});
 (s.extra||[]).forEach(p=>put(proj(c,...p)));
 const m=narrow(),bx=m?14:W*.44,bw=m?W-28:W-bx-W*.03,by=(m?58:76)+(s.head||0),bh=m?s.split-by-14:H-by-36,[t,r,b,l]=s.pad;
 const fx=bx+bw*l,fw=bw*(1-l-r),fy=by+bh*t,fh=bh*(1-t-b);
 c.u=Math.min(fw/(x1-x0),fh/(y1-y0));c.ox=fx+fw/2-(x0+x1)/2*c.u;c.oy=fy+fh/2-(y0+y1)/2*c.u;return c}
function size(){W=innerWidth;H=innerHeight;dpr=Math.min(2,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;
 // On phones the drawing gives up height to scenes with more text.
 SCENES.forEach((s,i)=>{if(i==HEART){s.split=SCENES[0].split;return}const e=secs[i].firstElementChild;e.style.paddingTop='';e.style.zoom=1;const k=[...e.children],need=k[k.length-1].getBoundingClientRect().bottom-k[0].getBoundingClientRect().top+22;if(!narrow()){if(need>H-70){const z=(H-70)/need;e.style.zoom=z;e.style.height=H/z+'px'}else e.style.height='';return}e.style.height='';s.split=Math.max(H*.3,Math.min(H*.5,H-need));e.style.paddingTop=s.split+'px'});
 cams=SCENES.map(fit);if(cur>=0){cam={...cams[cur]};camFrom=cam}dirty=1}
const turn=(c,yaw)=>({...c,yaw,cos:Math.cos(yaw*Math.PI/180),sin:Math.sin(yaw*Math.PI/180)});
const remap=(q,A,B)=>{const r=A.u/B.u,X=((q.x*A.cos-q.y*A.sin)*A.u+A.ox-B.ox)/B.u,sy=A.oy+((q.x*A.sin+q.y*A.cos)*A.k-q.z*A.kz)*A.u,z=q.z*r*A.kz/B.kz,D=((sy-B.oy)/B.u+z*B.kz)/B.k;
 return{x:X*B.cos+D*B.sin,y:D*B.cos-X*B.sin,z,w:q.w*r,d:q.d*r,h:q.h*r}};
let cur=-1,prev=-1,t0=0,cam,camFrom,dirty=1,now=SCENES[0].v.map(q=>({...q,c:[...q.c]})),from=now,mx=-1,my=-1,hits=[];
const delay=now.map((_,i)=>i?rnd()*.38:.1),hop=now.map((_,i)=>i?rnd()*2.2:3.5);
const ease=t=>t<0?0:t>1?1:t<.5?4*t**3:1-(-2*t+2)**3/2,css=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`,sh=(c,f)=>`rgb(${c[0]*f|0},${c[1]*f|0},${c[2]*f|0})`;
const poly=(...p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()};
const P=(x,y,z)=>proj(cam,x,y,z);
const moon=new Image;moon.src='images/moon.webp';moon.onload=()=>dirty=1;
const S={
 box(x,y,z,w,d,h,c){const A=P(x,y+d,z),B=P(x+w,y+d,z),C=P(x+w,y,z),e=h*cam.kz*cam.u,D=P(x,y,z+h);
  g.fillStyle=sh(c,.84);poly(A,B,[B[0],B[1]-e],[A[0],A[1]-e]);g.fill();g.fillStyle=sh(c,.68);poly(B,C,[C[0],C[1]-e],[B[0],B[1]-e]);g.fill();
  g.fillStyle=css(c);poly([A[0],A[1]-e],[B[0],B[1]-e],[C[0],C[1]-e],D);g.fill();return[A,B,C,D,e]},
 quad(a,b,c,d,col){g.fillStyle=css(col);poly(P(...a),P(...b),P(...c),P(...d));g.fill()},
 line(a,b,dash,col){const p=P(...a),q=P(...b);g.strokeStyle=col||ink();g.lineWidth=3;g.setLineDash(dash||[]);g.beginPath();g.moveTo(...p);g.lineTo(...q);g.stroke();g.setLineDash([])},
 label(at,off,lines,al='l',k=1){const p=P(...at),m=narrow(),fs=(m?13:Math.max(15,Math.min(19,W*.0135)))*k,r=m?26:44,q=[p[0]+off[0]*r,p[1]+off[1]*r];
  g.strokeStyle=g.fillStyle=ink();g.lineWidth=1.5;g.beginPath();g.moveTo(...p);g.lineTo(...q);if(k==1)g.stroke();
  g.font=`650 ${fs}px "Anek Latin",sans-serif`;g.textAlign={l:'left',r:'right',c:'center'}[al];g.textBaseline='middle';
  const up=off[1]<0,ty=al=='c'?(up?q[1]-fs*.7-(lines.length-1)*fs*1.12:q[1]+fs*.7):q[1]-(lines.length-1)*fs*.56,tx=q[0]+(al=='l'?6:al=='r'?-6:0);
  lines.forEach((s,i)=>g.fillText(s,tx,ty+i*fs*1.12))},
 text(at,s,k){const p=P(...at);g.fillStyle='#8d5c6a';g.font=`650 ${Math.max(8,k*cam.u)}px "Anek Latin",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,...p)},
 n2o(x,y,z,r,a,rot){const p=P(x,y,z),R=r*cam.u,A=g.globalAlpha;g.globalAlpha=A*a;const dx=Math.cos(rot),dy=Math.sin(rot)*.6;
  [[-1.45,BLUE],[0,BLUE],[1.45,RED]].forEach(([o,c])=>{const X=p[0]+dx*o*R,Y=p[1]+dy*o*R;g.fillStyle=c;g.beginPath();g.arc(X,Y,R,0,7);g.fill();g.fillStyle='#ffffff66';g.beginPath();g.arc(X-R*.32,Y-R*.34,R*.26,0,7);g.fill()});g.globalAlpha=A},
 leaf(a,b,c,col){const p=P(...a),q=P(...b),r=P(...c),w=.13*cam.u;g.fillStyle=css(col);g.beginPath();g.moveTo(p[0]-w*.5,p[1]);g.quadraticCurveTo(q[0]-w,q[1],...r);g.quadraticCurveTo(q[0]+w,q[1],p[0]+w*.5,p[1]);g.fill()},
 star(x,y,r,a){const A=g.globalAlpha,m=narrow();g.globalAlpha=A*a;g.fillStyle='#fff';g.beginPath();g.arc(x*W,y*H*(m?.6:1),r,0,7);g.fill();g.globalAlpha=A},
 moon(at,d){const p=P(...at),D=d*cam.u;if(moon.naturalWidth)g.drawImage(moon,p[0]-D/2,p[1]-D/2,D,D)}};
const ink=()=>SCENES[cur].ink;
function go(i){if(i==cur)return;const first=cur<0;prev=cur;cur=i;const s=SCENES[i];
 document.body.style.setProperty('--bg',s.bg);document.body.style.setProperty('--ink',s.ink);
 secs.forEach((e,k)=>e.classList.toggle('on',k==i%HEART));
 const at={story:'story',biotech:'story',move:'story',penn:'story',capstone:'work',work:'work',notes:'notes',path:'path',contact:'contact'}[s.id];
 document.querySelectorAll('header nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash=='#'+at));
 if(first||still){now=s.v.map(q=>({...q,c:[...q.c]}));cam={...cams[i]};t0=-1e9}else{from=now.map(q=>({...q,c:[...q.c]}));camFrom={...cam};t0=performance.now()}
 dirty=1}
function spy(){const y=scrollY+innerHeight*.5;let k=0;secs.forEach((e,i)=>{if(e.offsetTop<=y)k=i});if(!(cur==HEART&&k==0))go(k)}
let home;document.getElementById('love').onclick=()=>{clearTimeout(home);if(cur==HEART)return go(0);go(HEART);home=setTimeout(()=>cur==HEART&&go(0),9000)};
const order=[...Array(N).keys()];
function draw(ms){requestAnimationFrame(draw);if(document.hidden)return;
 const t=Math.min(1,(ms-t0)/1500),T=still?4:ms/1000,s=SCENES[cur];if(still&&!dirty)return;dirty=0;
 let end=s.sway&&!still?turn(cams[cur],cams[cur].yaw+Math.sin(T*.55)*s.sway*t):cams[cur];
 if(s.beat&&!still){const b=(T*1.15)%1,k=1+.055*t*(Math.exp(-((b-.1)**2)/.004)+.6*Math.exp(-((b-.32)**2)/.005));end={...end,u:end.u*k}}
 if(t<1){const e=ease(t),L=k=>camFrom[k]+(end[k]-camFrom[k])*e,k=L('tilt');cam=turn({u:L('u'),ox:L('ox'),oy:L('oy'),tilt:k,k,kz:Math.sqrt(1-k*k)},L('yaw'))}else cam=end;
 // Mid-change, both ends are re-expressed in the moving camera, so each block takes a straight path on screen.
 for(let i=0;i<N;i++){const q=now[i],b=s.v[i];if(t>=1){q.x=b.x;q.y=b.y;q.z=b.z;q.w=b.w;q.d=b.d;q.h=b.h;q.c=b.c;q.cyl=b.cyl;q.tip=b.tip}
  else{const r=(t-delay[i])/.6,p=ease(r),a=remap(from[i],camFrom,cam),f=remap(b,end,cam);for(const k of['x','y','z','w','d','h'])q[k]=a[k]+(f[k]-a[k])*p;if(r>0&&r<1)q.z+=Math.sin(Math.PI*p)*hop[i]*H*.03/cam.u;q.c=mix(from[i].c,b.c,p);q.cyl=p>.5?b.cyl:from[i].cyl;q.tip=0}}
 if(s.float)for(const q of now)q.z+=Math.sin(T*1.1+(q.z<-3?2:0))*s.float*t;
 if(s.bob)now[0].z+=Math.sin(T*1.5)*.14*t;
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.lineJoin='round';
 const inA=Math.max(0,Math.min(1,(t-.68)/.3)),outA=Math.max(0,1-t*5),pv=SCENES[prev];
 const live=cam;if(outA&&pv&&pv.back){cam=camFrom;g.globalAlpha=outA;pv.back(S,T)}if(s.back&&inA){cam=end;g.globalAlpha=inA;s.back(S,T)}cam=live;g.globalAlpha=1;
 const{sin,cos}=cam;now.forEach(q=>q.key=(q.x+q.w/2)*sin+(q.y+q.d/2)*cos+q.z*.02);order.sort((a,b)=>now[a].key-now[b].key);hits=[];
 for(const i of order){const q=now[i];if(q.w*cam.u<.4)continue;
  if(q.cyl){const p=P(q.x+q.w/2,q.y+q.d/2,q.z),r=q.w/2*cam.u,e=q.h*cam.kz*cam.u;g.fillStyle=sh(q.c,.78);g.beginPath();g.ellipse(p[0],p[1],r,r*cam.k,0,0,Math.PI);g.lineTo(p[0]-r,p[1]-e);g.lineTo(p[0]+r,p[1]-e);g.fill();g.fillStyle=css(q.c);g.beginPath();g.ellipse(p[0],p[1]-e,r,r*cam.k,0,0,7);g.fill();
   if(q.tip)hits.push([q.tip,[[p[0]-r,p[1]+r*.5],[p[0]+r,p[1]+r*.5],[p[0]+r,p[1]-e-r*.5],[p[0]-r,p[1]-e-r*.5]]]);continue}
  const[A,B,C,D,e]=S.box(q.x,q.y,q.z,q.w,q.d,q.h,q.c);
  const hull=[A,B,C,[C[0],C[1]-e],D,[A[0],A[1]-e]];
  if(!i){g.strokeStyle='#fff';g.lineWidth=Math.max(1.2,Math.min(2.5,cam.u*.05));poly(...hull);g.stroke()}
  if(q.tip)hits.push([q.tip,hull])}
 if(s.front&&inA){cam=end;g.globalAlpha=inA;s.front(S,T);g.globalAlpha=1;cam=live}
 tip()}
const tp=document.getElementById('tip');
const inside=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!=(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
function tip(){let f=0;if(mx>=0)for(let i=hits.length-1;i>=0;i--)if(inside(mx,my,hits[i][1])){f=hits[i][0];break}
 if(!f){tp.style.opacity=0;return}if(tp.textContent!=f)tp.textContent=f;tp.style.opacity=1;tp.style.transform=`translate(${Math.max(6,Math.min(W-tp.offsetWidth-6,mx+14))}px,${Math.max(6,my-42)}px)`}
addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;dirty=1},{passive:true});
addEventListener('pointerdown',e=>{mx=e.clientX;my=e.clientY;dirty=1},{passive:true});
addEventListener('scroll',()=>{mx=-1;spy()},{passive:true});
document.addEventListener('pointerleave',()=>mx=-1);
addEventListener('resize',()=>{size();spy()});
// Tabbing to a link in another scene scrolls to that scene.
secs.forEach((e,i)=>e.addEventListener('focusin',()=>{if(i!=cur)scrollTo({top:e.offsetTop,behavior:'instant'})}));
size();spy();requestAnimationFrame(draw);
document.fonts?.ready.then(size);
}
