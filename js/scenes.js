// Every scene returns a list of blocks: {x,y,z,w,d,h,c,tip,cyl}. Block 0 is always Shubham (blue).
// Units are arbitrary: stage.js fits each scene to the screen. Edit data here, drawing in stage.js.
const BLUE='#2f55f5',RED='#e8402f';
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const pick=a=>a[Math.floor(rnd()*a.length)];

// 0.72 degree grid built from indiavcm.com: country.geojson + vcm_data.geojson (Dec 2026 edition).
// '.' outside India, otherwise number of projects in base 36 (Z = 38).
const INDIA=`........00.............................
......00000............................
.......000000000.......................
.......011000000.......................
.......10000000........................
.......0000000.........................
........1031200........................
.........13a21.........................
........1525020........................
........b4562260.......................
.......201476172.......................
......000219b333..................000..
.....030001c32231...............000000.
..05143101010105400.......1....0000000.
..1qa1gf11011011411100....710.000120...
...42583502010100200031010.00121500....
...010001020032001260020000.1231200....
....4127111001100201010012.....000.....
.21162236521330000101011114...0000.....
.d2b721024b1661200000021110...000......
..93f5320191221011100002213............
..o355326211121111021010016............
...04.54Z12001902a213340...............
......510120233301022443...............
......382b6311100000030................
......365b331021011000.................
......296350046000501..................
.......cf3403c71313....................
.......79c32314155.....................
.......1335031251......................
.......00jg75310.......................
........14yb8211.......................
........01k66200................0......
.........4927157...............00......
.........1341210...............00......
.....00..204234................00......
.....000..4eh43................0.......
.....0.0..88d11........................
...........889.........................
...........7Z..................00......
......0.....m...................00.....
................................00.....
.................................0.....`.split('\n');
// NOAA GML global annual means from 2001, ppb. Fallback values: js/main.js replaces them from data/n2o.json.
let N2O_NOTE=' (January to August)',N2O=[316.37,316.94,317.63,318.26,318.92,319.82,320.45,321.51,322.28,323.19,324.22,325.06,325.95,327.10,328.18,328.95,329.75,330.92,331.89,333.02,334.30,335.64,336.70,337.74,338.87,339.84];

function field(night){seed=7;
 const v=[],n=24,s=.42,g=['#8fbf3f','#6da935','#4c8f33','#2f7434'],kind=[[1,4,2,0],[0,1,5,2],[4,2,0,1],[1,3,1,4]];
 const dim=night?(c=>c.map((q,i)=>q*[.3,.36,.55][i]+[8,12,38][i])):(c=>c);
 const add=(x,y,z,w,d,h,c)=>v.push({x:x*s,y:y*s,z,w:w*s,d:d*s,h,c:dim(hex(c))});
 const house=(i,j)=>i>=14&&i<=17&&j>=2&&j<=4;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const canal=Math.abs(j-(12.5+Math.sin(i*.42)*1.7)),k=kind[i/6|0][j/6|0],lift=(3-(j/6|0))*.16;
  let h=.3,c;
  if(canal<1){h=.12;c=pick(['#4fb3d9','#5cbde0','#45a9d2'])}
  else if(i%6==0||j%6==0){h=.36;c=pick(['#a9713f','#b27a46'])}
  else if(k<3){h=.4+rnd()*.26;c=g[Math.min(3,k+(rnd()>.7?1:0))]}
  else if(k==3){h=.2;c=rnd()>.35?'#8ed0e2':'#7fb93e'}
  else if(k==4){h=.48+rnd()*.24;c=pick(['#f6c81f','#f9d447','#e9b70f'])}
  else{h=.3;c=pick(['#8a5433','#94603b'])}
  if(house(i,j)){h=.3;c='#b98a55'}
  add(i,j,0,1,1,h+(canal<1?0:lift),c)}
 const tree=(i,j,q,b)=>{add(i+.3,j+.3,b,.4,.4,.7*q,'#6b4026');add(i-.35,j-.35,b+.6*q,1.7,1.7,.75*q,'#2c6b36');add(i,j,b+1.3*q,1,1,.5*q,'#3b8040')};
 tree(1,1,1.5,.5);tree(3.2,.6,1.15,.5);tree(20,1,1.5,.5);tree(22,2.6,1.1,.5);tree(.8,17,1.2,.3);
 add(14.3,2.3,.75,3.2,2.2,.85,'#f4ead8');add(14,2,1.6,3.8,2.8,.2,'#cf4a32');
 v.push({x:15*s,y:4.52*s,z:.78,w:.7*s,d:.02,h:.5,c:night?[255,205,90]:hex('#3a5a8c')});
 return v}
const soil=(S,night)=>{const q=24*.42,t=night?.36:1,c=h=>hex(h).map((k,i)=>k*t+(night?[6,8,30][i]:0));
 S.box(0,0,-3.1,q,q,1.1,c('#9c8a78'));S.box(0,0,-2,q,q,1.15,c('#b5562f'));S.box(0,0,-.85,q,q,.85,c('#5b3524'));
 seed=31;for(let i=0;i<70;i++){const a=rnd()*(q-.3),z=-3+rnd()*2.7,w=.08+rnd()*.22,f=rnd()>.5,col=z<-2?'#7d6c5c':z<-.85?'#c96f43':'#7a4b33';
  f?S.quad([a,q,z],[a+w,q,z],[a+w,q,z+w*.5],[a,q,z+w*.5],c(col)):S.quad([q,a,z],[q,a+w,z],[q,a+w,z+w*.5],[q,a,z+w*.5],c(col).map(k=>k*.84))}};

const SCENES=[
{id:'top',bg:'#fff1e5',ink:'#16233b',yaw:45,tilt:.5,pad:[.07,0,.02,0],extra:[[0,0,-3.1],[10,10,-3.1],[5,5,5]],bob:1,
 make(){return[{x:4.6,y:4.6,z:3.1,w:.95,d:.95,h:.95,c:BLUE,tip:'Me'},...field()]},
 back(S){soil(S)},
 front(S,T){for(let i=0;i<6;i++){const p=(T*.045+i/6)%1,x=[2,8.5,5.5,1,7,9.4][i],y=[7,2,8.6,3,6,7][i];S.n2o(x+Math.sin(T*.6+i)*.25,y,1+p*5.4,.25,Math.min(1,p*6,(1-p)*4),i*1.1+T*.25)}}},

{id:'why',bg:'#1f3a5f',ink:'#fff',yaw:38,tilt:.52,pad:[.04,.03,.03,.03],float:0,
 extra:[[0,0,-.3],[10.35,13.35,-.62],[10.35,0,-.3],[0,13.35,-.62]],
 make(){seed=44;const v=[],L=['#ffd23f','#ff8a5c','#7fd18b','#7fc4f0','#f3a6c0'];
  v.push({x:.9,y:.9,z:0,w:6.4,d:.7,h:.2,c:'#1f3a5f'},{x:.9,y:1.9,z:0,w:4.2,d:.7,h:.2,c:'#1f3a5f'});
  for(let r=0;r<13;r++){let x=.9;const y=3.3+r*.7;while(x<9){const w=Math.min(9.1-x,.45+rnd()*1.1);if(w<.3)break;
   const k=Math.max(0,(x+y*1.15-10.5)/11),go=k>0&&rnd()<.35+k*1.3;
   if(!go)v.push({x,y,z:0,w,d:.36,h:.14,c:pick(['#9fb0c6','#b4c2d3','#8b9eb8'])});
   else{const s=.36+k*.62;v.push({x:x+w/2-s/2,y:y+.18-s/2,z:.5+k*k*9+rnd()*1.3*k,w:s,d:s,h:s,c:pick(L)});v.push({x,y,z:0,w,d:.36,h:.02,c:'#e6ebf2'})}
   x+=w+.2}}
  return[{x:8.2,y:11.6,z:13.2,w:1.4,d:1.4,h:1.4,c:BLUE,tip:'Me'},...v]},
 back(S){S.box(.35,.35,-.62,10,13,.3,hex('#c9d4e2'));S.box(0,0,-.3,10,13,.3,hex('#ffffff'))}},

{id:'story',bg:'#86cba6',ink:'#12301f',yaw:57,tilt:.4,sway:6,pad:[.04,.05,.03,.05],extra:[[-11.5,-6.5,-1.3],[12.5,8.5,-1.3],[-11.5,8.5,-1.3],[12.5,-6.5,-1.3]],
 make(){seed=21;const m=new Map,put=(x,y,z,c)=>m.set(x+','+y+','+z,[x,y,z,c]),O='#f08c1e',P='#e27d14',K='#26201f',Wh='#fff6e6';
  const fill=(a,b,c,d,e,f,col)=>{for(let x=a;x<=b;x++)for(let y=c;y<=d;y++)for(let z=e;z<=f;z++)put(x,y,z,typeof col=='function'?col(x,y,z):col)};
  const coat=(x,y,z)=>z==4?Wh:(((x+14)%3==0&&z>5-((x+14)%2))?K:(x*3+y+z)%4?O:P);
  for(const x of[-7,2])for(const y of[-2,1])fill(x,x+1,y,y+1,0,3,(a,b,z)=>z==0?Wh:z==2?K:O);
  fill(-8,3,-2,2,4,8,coat);
  fill(4,8,-3,3,6,12,(x,y,z)=>{if(z<8&&Math.abs(y)>1)return Wh;if(z==12&&y==0||z==11&&Math.abs(y)==1&&x>6)return K;if(Math.abs(y)==3&&(z==9||z==11)&&x<8)return K;return(x+y+z)%4?O:P});
  fill(9,9,-1,1,6,8,Wh);put(9,0,8,'#e2707a');
  for(const y of[-2,2]){put(8,y,9,Wh);put(8,y,10,K)}
  for(const y of[-3,2]){fill(5,6,y,y+1,13,13,O);put(5,y,14,K);put(5,y+1,14,K)}
  [[-9,8],[-10,8],[-11,9],[-11,10],[-11,11],[-10,12]].forEach(([x,z],i)=>put(x,0,z,i%2?K:O));
  const v=[...m.values()].filter(([x,y,z])=>!(m.has((x+1)+','+y+','+z)&&m.has(x+','+(y+1)+','+z)&&m.has(x+','+y+','+(z+1)))).map(([x,y,z,c])=>({x,y,z,w:1,d:1,h:1,c}));
  for(let i=0;i<46;i++){const x=-11+rnd()*21,y=rnd()>.5?-6+rnd()*2.4:5+rnd()*2;if(x>3.5&&y>3)continue;v.push({x,y,z:0,w:.5,d:.5,h:.6+rnd()*1.7,c:pick(['#3f8f4f','#2f7a43','#58a557'])})}
  return[{x:7.2,y:5.4,z:0,w:1.9,d:1.9,h:1.9,c:BLUE,tip:'Me, age 12'},...v]},
 back(S){S.box(-11.5,-6.5,-1.3,24,15,1.3,hex('#5fae7c'))}},

{id:'biotech',bg:'#f3b3bf',ink:'#3a1430',yaw:45,tilt:.3,sway:22,pad:[.02,.05,.02,.05],
 make(){const v=[],A=['#2f8f5b','#f2b705','#e8502f','#7a4fb5'];let me;
  for(let i=0;i<72;i++){const a=i*.17,z=i*.34;for(const s of[0,Math.PI])v.push({x:Math.cos(a+s)*3.6-.45,y:Math.sin(a+s)*3.6-.45,z,w:.9,d:.9,h:.9,c:s?'#5a1f4c':'#ffffff'});
   if(i%5==2){const k=(i/5|0)%4,q=[A[k],A[k^1]];for(let r=-5;r<=5;r++){const R=r*.53;v.push({x:Math.cos(a)*R-.28,y:Math.sin(a)*R-.28,z:z+.15,w:.56,d:.56,h:.56,c:q[r<0?0:1]})}}}
  return[{x:5.2,y:3.4,z:0,w:1.5,d:1.5,h:1.5,c:BLUE,tip:'Me'},...v]}},

{id:'move',bg:'#8fc7e8',ink:'#12263f',yaw:32,tilt:.5,float:.35,pad:[.03,.02,.1,.02],
 make(){const v=[],W1='#ffffff',W2='#eef1f5',b=(x,y,z,w,d,h,c)=>v.push({x,y,z,w,d,h,c});
  for(let x=-10;x<9;x++)for(let y=-1;y<2;y++)for(let z=0;z<3;z++){if(y<1&&z<2)continue;b(x,y-.5,z,1,1,1,y==1&&z==1&&x>-8&&x%2==0?'#34506e':(x+y+z)%3?W1:W2)}
  b(9,-1.2,.2,1,2.4,2.3,W2);b(10,-.8,.5,.8,1.6,1.5,'#34506e');
  for(let i=0;i<9;i++){const X=1-i*.75;for(const y of[1.5+i,-2.5-i])b(X-2.6+i*.12,y,.35,3.4-i*.2,1,.42,i==8?'#e8402f':W2)}
  b(-.6,4.4,-.75,2.2,1,1,'#34506e');b(-.6,-5.4,-.75,2.2,1,1,'#34506e');
  for(let i=0;i<3;i++)for(const y of[1.5+i,-2.5-i])b(-9.8-i*.5,y,1.5,1.9-i*.2,1,.35,W2);
  ['#2f8f4a','#ffffff','#ff9a2e'].forEach((c,i)=>{b(-10,-.3,3+i*1.5,3.4-i*.8,.7,1.5,c)});
  seed=9;[[-12,8,-6],[2,10,-6],[9,-5,-6],[-6,-11,-3]].forEach(([x,y,z])=>{for(let i=0;i<7;i++)b(x+rnd()*5,y+rnd()*3,z+rnd()*.5,1.5+rnd()*2,1.5+rnd()*1.5,.8+rnd(),pick(['#ffffff','#e3f1fa']))});
  return[{x:4.9,y:.62,z:.95,w:1.15,d:1.05,h:1.15,c:BLUE,tip:'Me, window seat'},...v]}},

{id:'penn',head:30,bg:'#f2785a',ink:'#1b1420',yaw:36,tilt:.46,pad:[.13,.02,.1,.02],
 make(){const v=[{x:.1,y:2.1,z:13,w:.9,d:.9,h:.9,c:BLUE,tip:'Me'},{x:-4.6,y:5,z:0,w:.94,d:.94,h:.94,c:'#fff4e2',tip:'1 kg nitrous oxide'}];
  for(let z=0;z<13;z++)for(let i=0;i<7;i++)for(let j=0;j<3;j++)v.push({x:i,y:j+1,z,w:.94,d:.94,h:.94,c:(i*5+j*3+z*7)%4?'#3a3444':'#4a4355',tip:'273 kg carbon dioxide'});return v},
 front(S){S.label([-4.1,5.5,1],[-.1,-.9],['1 kg','nitrous oxide'],'c');S.label([5,2.5,13],[0,-1.9],['273 kg carbon dioxide'],'c')}},

{id:'capstone',head:30,bg:'#256b49',ink:'#fff',yaw:52,tilt:.5,pad:[.1,.02,.02,.02],extra:[[0,0,-.8],[10,10,-.8]],
 make(){const t=new Set;[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[4,2],[2,3],[3,3],[4,3],[5,3],[3,4],[4,4],[5,4],[6,4],[4,5],[5,5],[6,5],[7,5],[8,5],[7,6],[8,6],[8,7],[2,7],[3,7],[2,8],[3,8],[1,7],[7,4]].forEach(p=>t.add(p+''));
  const v=[];for(let i=0;i<10;i++)for(let j=0;j<10;j++){const a=t.has(i+','+j);v.push({x:i+.04,y:j+.04,z:0,w:.92,d:.92,h:a?61/29*1.5:39/71*1.5,c:a?((i+j)%3?'#f6c81f':'#f9d654'):((i*3+j)%4?'#8dc071':'#7db463'),tip:a?'29% of farmland, 61% of value':'71% of farmland, 39% of value'})}
  return[{x:5.05,y:5.05,z:61/29*1.5,w:.9,d:.9,h:.9,c:BLUE,tip:'Me'},...v]},
 back(S){S.box(-.2,-.2,-.8,10.4,10.4,.78,hex('#6b3f29'))},
 front(S){S.label([2.5,1.5,3.2],[0,-1.3],['29% of the land','61% of the value'],'c');S.label([8.8,1.4,.8],[.3,-1.6],['71% of the land','39% of the value'],'c')}},

{id:'work',bg:'#f5c63a',ink:'#16233b',yaw:9,tilt:.74,pad:[.02,.02,.02,.02],
 make(){const v=[];INDIA.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch=='.')return;const n=ch=='Z'?(y==22?36:38):parseInt(ch,36);
   v.push({x,y,z:0,w:.93,d:.93,h:.45+n*.13,c:n?mix([31,122,92],[14,52,64],Math.min(1,n/16)):'#fff3cd',tip:n?n+(n==1?' project':' projects')+' on this tile':'No mapped project here'})}));
   const q=v.find(q=>q.x==11&&q.y==11);return[{x:10.7,y:10.7,z:q.h,w:1.5,d:1.5,h:1.5,c:BLUE,tip:'New Delhi, where I started'},...v]},
 front(S){S.label([11.5,11.5,3.2],[2.4,-1.7],['New Delhi'])}},

{id:'observatory',head:16,bg:'#bfe0ea',ink:'#1a2746',yaw:24,tilt:.42,pad:[.14,.02,.1,.06],
 make(){return[{x:(N2O.length-1)*.8-.2,y:.6,z:(N2O.at(-1)-312)*.3,w:1,d:1,h:1,c:BLUE,tip:'Me'},...N2O.map((q,i)=>({x:i*.8,y:0,z:0,w:.62,d:2.2,h:(q-312)*.3,c:mix([120,157,199],[232,64,47],i/(N2O.length-1)),tip:(2001+i)+': '+q.toFixed(2)+' ppb'+(i==N2O.length-1?N2O_NOTE:'')}))]},
 front(S){const n=N2O.length-1,x=n*.8+.3,q=N2O[n];S.label([.3,2.2,0],[0,.75],['2001',Math.round(N2O[0])+' ppb'],'c');S.label([x,2.2,0],[0,.75],[''+(2001+n)],'c');S.label([x,1,(q-312)*.3+1],[-.1,-.75],[Math.round(q)+' ppb'],'c');S.label([x/2,2.2,0],[0,1.1],['Columns start at 312 ppb'],'c',.82)}},

{id:'notes',bg:'#ffb38a',ink:'#3a1710',yaw:33,tilt:.6,pad:[.04,.03,.04,.03],
 make(){seed=12;const v=[];for(let s=0;s<3;s++){const X=s*4.9,Y=s*-.6+1,Z=s*.5;
   v.push({x:X+.4,y:Y+.45,z:Z,w:3.3,d:.5,h:.22,c:'#3a1710'},{x:X+.4,y:Y+1.1,z:Z,w:2.2,d:.5,h:.22,c:'#3a1710'});
   for(let r=0;r<8;r++){let x=.4;while(x<3.3){const w=Math.min(3.7-x,.25+rnd()*.7);if(r==7&&x>2)break;v.push({x:X+x,y:Y+2.1+r*.46,z:Z,w,d:.22,h:.12,c:pick(['#c98b70','#b97a60','#d79d84'])});x+=w+.16}}}
  return[{x:12.2,y:5.1,z:1,w:.42,d:.42,h:.42,c:BLUE,tip:'Me, full stop'},...v]},
 extra:[[-.2,-.5,-.2],[14.4,7.3,-.2]],
 back(S){[2,1,0].reverse().forEach(s=>S.box(s*4.9,s*-.6+1,s*.5-.2,4.1,6,.2,hex('#fffaf3')))}},

{id:'elsewhere',bg:'#121a45',ink:'#fff',yaw:45,tilt:.5,pad:[.07,0,.02,0],extra:[[0,0,-3.1],[10,10,-3.1],[5,5,7.6]],
 make(){return[{x:5.1,y:9,z:.9,w:.6,d:.6,h:.6,c:'#5b7cff',tip:'Me'},...field(1)]},
 back(S,T){seed=77;for(let i=0;i<90;i++)S.star(rnd(),rnd()*.75,.6+rnd()*1.3,.45+.5*Math.sin(T*1.3+i*2)**2);S.moon([2.2,7,6.6],3.2);soil(S,1)}},

{id:'path',bg:'#c9b6ea',ink:'#261a45',yaw:45,tilt:.46,pad:[.26,.14,.03,.02],
 make(){seed=5;const L=[['#8b8378','#7a7268','#9a9286'],['#c2653a','#b3572f','#cf7748'],['#d9a05b','#cd9450','#e3b06d'],['#8a5635','#7c4b2d','#966140'],['#4a2d20','#553526','#402519']],top=[2,6,8,10,12],v=[];let b;
  for(let z=0;z<12;z++){const k=top.findIndex(t=>z<t);for(let i=0;i<6;i++)for(let j=0;j<6;j++){if(i<5&&j<5&&z<11)continue;v.push({x:i,y:j,z:z*.8,w:1,d:1,h:.8,c:pick(L[k])})}}
  return[{x:4.4,y:4.4,z:9.6,w:1.1,d:1.1,h:1.1,c:BLUE,tip:'Me, now'},...v]},
 front(S,T){const g=['#3f8f3a','#58a83f','#2f7434','#7cbf4a'];for(let i=0;i<15;i++){const a=i*2.4,r=1.5+(i%4)*.5,w=Math.sin(T*.9+i)*.12;S.leaf([3+Math.cos(a)*.3,3+Math.sin(a)*.3,9.6],[3+Math.cos(a)*r*.5,3+Math.sin(a)*r*.5,12.4+(i%3)*.5],[3+Math.cos(a)*r+w,3+Math.sin(a)*r+w,11.9+(i%5)*.35],hex(g[i%4]))}
  [[1,'Age 12'],[4,'2020'],[7,'2024'],[9,'2025'],[11,'2026']].forEach(([z,t])=>S.label([0,6,z*.8],[-1.3,0],[t],'r'))}},

{id:'contact',bg:'#cbdc72',ink:'#16233b',yaw:24,tilt:.36,pad:[.05,.02,.05,.02],
 make(){const F={H:['10001','10001','10001','11111','10001','10001','10001'],E:['11111','10000','10000','11110','10000','10000','11111'],L:['10000','10000','10000','10000','10000','10000','11111'],O:['01110','10001','10001','10001','10001','10001','01110']},v=[];
  [...'HELLO'].forEach((l,k)=>F[l].forEach((r,y)=>[...r].forEach((b,x)=>{if(b=='1')for(let d=0;d<2;d++)v.push({x:k*5.9+x,y:d,z:6-y,w:1,d:1,h:1,c:(x+y+k)%3?'#2f7434':'#3d8a3c'})})));
  return[{x:29.6,y:1,z:0,w:1,d:1,h:1,c:BLUE,tip:'Me'},...v]}}
];

// Easter egg: click the surname. Not part of the scroll.
SCENES.push({id:'heart',bg:'#ffc2cc',ink:'#16233b',yaw:30,tilt:.3,sway:12,beat:1,pad:[.06,.05,.06,.05],
 make(){seed=14;const k=.132,on=(i,j,l)=>{const x=i*k,y=j*k,z=l*k,a=x*x+2.25*y*y+z*z-1;return a**3-x*x*z**3-.1125*y*y*z**3<=0},v=[];
  for(let i=-10;i<=10;i++)for(let j=-7;j<=7;j++)for(let l=-9;l<=10;l++)if(on(i,j,l)&&!(on(i+1,j,l)&&on(i,j+1,l)&&on(i,j,l+1)))v.push({x:i-.5,y:j-.5,z:l,w:1,d:1,h:1,c:pick(['#e5243f','#ee3550','#d81b39','#f4506a'])});
  const f=v.filter(q=>q.x==-.5&&q.z==0).sort((a,b)=>b.y-a.y)[0];
  return[{x:f.x-.5,y:f.y+1.6,z:-.5,w:2,d:1.4,h:2,c:BLUE,tip:'Me'},...v]}});
function hex(h){if(Array.isArray(h))return h;const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function mix(a,b,t){return a.map((q,i)=>q+(b[i]-q)*t)}
