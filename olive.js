const c=document.querySelector('canvas').getContext('2d'),K={};
// Porches: name, sky top, sky low, sun, neon, wood, trim, far hills, near hills, falling bits (optional)
const levels=[
['Sun Porch','#33266c','#fc7281','#ffcf84','#51ffcc','#814738','#ffdfac','#254859','#35706a'],
['Lake Porch','#071742','#2857aa','#39e0cf','#ff82d9','#70404a','#ffba93','#254859','#35706a'],
['Moon Porch','#100c34','#65278b','#fc609b','#ffce54','#503055','#dfa6bf','#254859','#243350'],
['Fern Porch','#0d3b3a','#8fcf7a','#fff3a6','#ffe066','#5d5236','#e6dfa0','#1d4a3a','#2f7a45'],
['Rose Porch','#4a1f5c','#ff9fb8','#ffe3d0','#7dfff0','#8a4560','#ffd6e0','#5a3560','#8c4a78','#ffc6da'],
['Maple Porch','#3a1533','#f0793a','#ffe08a','#8dffb0','#6e3524','#ffc98a','#5c2a30','#a8452e','#ffb04a'],
['Frost Porch','#12305e','#9fd4f0','#ffffff','#ff8fc4','#4c5f82','#e8f6ff','#3d6288','#7fa8c8','#ffffff'],
['Neon Porch','#12042e','#d0217f','#4df3ff','#baff4d','#3a2a68','#7df0ff','#2a1458','#4a1f86'],
['Star Porch','#05051c','#3a2a80','#ffe9a8','#ffd64f','#2f3560','#ffe6a0','#141a44','#232c66','#ffe9a8']];
// Course: [width x40px, height x30px, features, gap px, gap kind]
// features: c walker, h hopper, r chaser, B giant Jack Russell, K checkpoint, p high plank, S shield, I star, Y yarn, N catnip
// gap kinds: m sliding plank, v lift, f crumbling planks
const course=[
[[12,0,'',90],[9,1,'cp',120],[7,0,'Yc',140],[8,2,'hp',130],[6,1,'c',330,'m'],[9,0,'KSr',150],[6,2,'c',170],[7,3,'hp',150],[5,1,'c',400,'f'],[11,0,'Icrc',160]],
[[9,0,'KYr',160],[6,2,'h',180],[5,3,'c',340,'v'],[8,1,'Nrcp',180],[5,3,'h',430,'f'],[8,0,'KSrh',170],[5,2,'c',390,'m'],[7,3,'rhp',190],[5,1,'h',360,'v'],[10,0,'Ircc',180]],
[[8,0,'KYrh',190],[5,2,'r',200],[5,4,'h',430,'f'],[7,1,'Srhp',400,'m'],[5,3,'c',210],[8,0,'KNrrh',380,'v'],[5,3,'h',470,'f'],[7,2,'Irchp',410,'m'],[8,0,'KYS',150],[24,0,'B',160]],
[[8,0,'KYcr',160],[6,1,'hp',150],[5,2,'c',340,'m'],[9,1,'Nrcp',180],[4,3,'',150],[6,2,'hh',430,'f'],[8,0,'KSrc',190],[5,2,'h',360,'v'],[7,3,'cp',180],[10,0,'Irhc',170]],
[[8,0,'KYrh',180],[5,2,'c',400,'f'],[6,1,'Shp',190],[5,3,'r',350,'v'],[8,1,'rcp',200],[8,0,'KNrhc',390,'m'],[5,2,'h',170],[4,4,'',190],[7,2,'Irhp',440,'f'],[9,0,'rrc',180]],
[[8,0,'KYrh',190],[6,2,'rp',370,'v'],[5,3,'h',200],[7,1,'Srcp',450,'f'],[5,3,'c',210],[8,0,'KNrrh',400,'m'],[5,2,'r',190],[6,4,'hp',380,'v'],[7,1,'Irhc',200],[8,0,'KYS',150],[24,0,'B',160]],
[[8,0,'KYrh',200],[5,3,'c',460,'f'],[6,1,'rhp',200],[5,3,'r',400,'m'],[4,4,'h',210],[8,0,'KSrrh',390,'v'],[6,2,'Nrcp',210],[5,4,'r',470,'f'],[7,2,'Irhp',200],[9,0,'rrhc',190]],
[[8,0,'KYrrh',210],[5,3,'r',400,'v'],[5,4,'h',470,'f'],[7,1,'Srrp',410,'m'],[5,3,'h',210],[8,0,'KNrrh',470,'f'],[4,3,'r',200],[7,2,'Irhcp',390,'v'],[5,4,'r',210],[9,0,'rrhh',190]],
[[8,0,'KYrrh',210],[5,3,'r',470,'f'],[4,4,'h',410,'m'],[7,1,'Srrhp',210],[5,3,'r',400,'v'],[8,0,'KNrrh',470,'f'],[5,3,'rh',420,'m'],[4,4,'r',210],[7,2,'Irrhp',400,'v'],[8,0,'KYS',150],[30,0,'B',0]]];
let ac,mute=false,L=0,t=0,p,tiles,loot,bots,fx=[],shots,cps,zones,end,cam=0,mode,points=0,beat=0,buffer=0,cp=0,lives=5,nip=0,banner=0,wait=0;
function sound(seq,d=.08,type='square',vol=.035){if(!ac||mute||ac.state!=='running')return;seq.forEach((f,i)=>{if(!f)return;let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+i*d;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,a);g.gain.exponentialRampToValueAtTime(.0001,a+d*1.5);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+d*1.6)})}
function unlockAudio(){
 if(mute||ac?.state==='running')return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  if(!ac||ac.state==='closed')ac=new Context();
  ac.resume().catch(()=>{}); // Retry on the next real gesture after an interruption.
 }catch(err){console.warn('Audio unavailable',err)}
}
// Touch pointerdown can precede user activation. Retry at the end of the tap.
for(const event of ['touchend','pointerup','click'])document.addEventListener(event,unlockAudio,{capture:true,passive:true});
// Every run is recorded as key presses timed in ticks, so the score server can replay it and confirm the score.
const CODES=['ArrowLeft','ArrowRight','ArrowUp','Space','KeyA','KeyD','KeyW','KeyX','KeyF','Enter'];
let run={t:0,held:0,n:0,last:0,ev:[]};
function record(k,down){let i=CODES.indexOf(k);if(i<0)return;run.ev.push(run.n-run.last,i*2+down);run.last=run.n}
function runEnded(){globalThis.onRunEnd?.({t:run.t,held:run.held,n:run.n,ev:run.ev.slice()},{score:points,porch:L+1,won:mode==='win'})}
// Sine from plain arithmetic: Math.sin can differ slightly between browsers, which would break replays.
function swing(a){const T=6.283185307179586;a/=T;a=(a-Math.floor(a+.5))*T;if(a>T/4)a=T/2-a;if(a<-T/4)a=-T/2-a;const q=a*a;return a*(1-q/6*(1-q/20*(1-q/42*(1-q/72*(1-q/110)))))}
onkeydown=e=>{let k=e.code;if(['Space','ArrowUp','ArrowDown'].includes(k))e.preventDefault();if(e.repeat)return;K[k]=1;record(k,1);
if(k==='KeyM')mute=!mute;
unlockAudio();
if(['title','over','win'].includes(mode)&&['Enter','Space'].includes(k)){
 sound([392,523,659,784]);if(mode!=='over'){start();return}k='Enter';
}
if(k==='KeyR')start();
else if(mode==='over'&&k==='Enter'){let z=zones[L].x;build();for(let b of bots)if(b.gate<z)b.dead=1;cp=cps.findIndex(a=>a.x>=z);lives=5;points=0;spawn();return}
if(['KeyX','KeyF'].includes(k))throwYarn();
if(['KeyW','ArrowUp','Space'].includes(k))buffer=7};
onkeyup=e=>{if(K[e.code]){K[e.code]=0;record(e.code,0)}};onblur=()=>Object.keys(K).forEach(k=>onkeyup({code:k}));
function cat(type,x,y,a,b,d){bots.push({type,x,y,a,b,h:0,vh:0,dir:-1,hit:0,s:1,hp:1,v:1.2+d*.4})}
// Arena: high planks, yarn that keeps coming back, and a gate that stays shut until every dog in it is beaten.
// Dogs: [size, hits to beat, speed]. The last arena has a pair.
const packs=[[[5/3,12,1.8]],[[2,18,2]],[[7/3,20,2.35],[2,18,2.35]]];
function arena(x,y,w,pack){
pack.forEach(([s,hp,v],i)=>{let home=x+w-150-i*230;bots.push({type:'B',x:home,home,y,a:x+90,b:x+w-110,h:0,vh:0,dir:-1,hit:0,s,hp,max:hp,v,gate:x+w-140,mode:'chase',clock:0,awake:0,turn:i})});
for(let a=220;a<w-200;a+=340){tiles.push({x:x+a,y:y-150,w:140,h:24});loot.push({x:x+a+70,y:y-184,id:'Y',re:1})}
loot.push({x:x+130,y:y-34,id:'Y',re:1})}
function build(){tiles=[];loot=[];bots=[];shots=[];cps=[{x:100,y:422}];zones=[];nip=0;let x=0;
course.forEach((rows,l)=>{let d=l*.3;zones.push({x});rows.forEach(([n,up,f,gap,kind])=>{
let w=n*40,y=422-up*30,cats=[...f].filter(a=>'chr'.includes(a));tiles.push({x,y,w,h:560-y});
if(f.includes('K'))cps.push({x:x+50,y});
if(f.includes('p')){tiles.push({x:x+70,y:y-110,w:130,h:24});for(let j=0;j<3;j++)loot.push({x:x+95+j*40,y:y-145})}
[...f].filter(a=>'SIYN'.includes(a)).forEach((id,i)=>loot.push({x:x+130+i*60,y:y-34,id}));
cats.forEach((a,i)=>cat(a,x+w-40-i*70,y,x+(f.includes('K')?170:30),x+w-22,d));
if(f.includes('B'))arena(x,y,w,packs[(l+1)/3-1]);
if(gap){for(let j=0;j<3;j++)loot.push({x:x+w+gap*(j+1)/4,y:y-60-35*(j%2)});
let gx=x+w,my=Math.max(332,y);
if(kind==='m')tiles.push({x:gx+gap/2-50,y:my,w:100,h:22,bx:gx+gap/2-50,by:my,ax:gap/2-80,ay:0,s:.022+d*.003});
if(kind==='v')tiles.push({x:gx+gap/2-50,y:my,w:100,h:22,bx:gx+gap/2-50,by:my,ax:0,ay:60,s:.03+d*.004});
if(kind==='f'){let k=Math.floor(gap/140);for(let j=0;j<k;j++)tiles.push({x:gx+gap*(j+1)/(k+1)-36,y:my,w:72,h:20,c:0,crumb:1})}}
x+=w+gap})});end=x-90}
function spawn(){let a=cps[cp];p={x:a.x,y:a.y,v:0,u:0,face:1,j:2,air:0,shield:0,star:0,yarn:p?.yarn||0,safe:100,on:-1,cool:0};shots=[];buffer=0;mode='run';for(let s of tiles)if(s.crumb)s.c=0;for(let b of bots)if(b.type==='B'&&!b.dead){b.awake=0;b.x=b.home;b.dir=-1;b.h=b.vh=0}cam=Math.max(0,Math.min(end-800,p.x-310))}
function start(){p=null;points=0;lives=5;cp=0;L=0;banner=150;fx=[];build();spawn();run={t,held:CODES.reduce((a,k,i)=>a+(K[k]?2**i:0),0),n:0,last:0,ev:[]}}
start();mode="title";
function burst(x,y,color){for(let i=0;i<14;i++)fx.push({x,y,color,v:Math.random()*7-3.5,u:Math.random()*-6,life:28})}
function throwYarn(){if(mode!=='run'||!p.yarn||p.cool>0)return;p.yarn--;p.cool=14;shots.push({x:p.x+p.face*18,y:p.y-24,v:p.face*9+p.v*.3,u:-2,life:100});sound([700,520],.05)}
function hurtCat(b){if(b.hit)return;let boss=b.type==='B';b.hp--;b.hit=boss?8:45;burst(b.x,b.y-b.h-(boss?40:18)*b.s,boss?'#ff5fa8':'#fffbe7');sound([180,90],.08,'sawtooth');if(b.hp<1){b.dead=1;points+=boss?1000:100;if(boss){b.h=0;for(let i=0;i<4;i++)burst(b.x+i*50-75,b.y-80,i%2?gold:'#ff5fa8');sound([392,494,587,784],.1)}}}
function bark(b){b.mode='bark';sound([170,0,190,120],.07,'sawtooth',.06)}
// Giant Jack Russell: chase, bark a warning, then dash or leap, then stop to pant.
function dog(b){
 if(!b.awake){if(p.x>b.a&&p.x<=b.gate&&p.on>=0){b.awake=1;b.leap=1;if(b.turn){b.mode='pant';b.clock=130}else{b.clock=70;bark(b)}}return}
 let side=Math.sign(p.x-b.x)||1,pal=bots.find(o=>o!==b&&o.gate===b.gate&&!o.dead);b.clock--;
 if(b.mode==='chase'){if(t%16===0&&Math.abs(p.x-b.x)>30)b.dir=side;
  let wait=pal&&Math.abs(pal.x-b.x)<190&&Math.abs(pal.x-p.x)<Math.abs(b.x-p.x);if(!wait)b.x+=b.dir*b.v; // Queue behind the closer dog.
  if(b.clock<1&&!(pal&&['bark','dash'].includes(pal.mode))){b.dir=side;b.clock=42;bark(b)}}
 else if(b.mode==='bark'){if(b.clock<1){b.leap=!b.leap;b.mode='dash';b.clock=48;if(b.leap)b.vh=11}}
 else if(b.mode==='dash'){b.x+=b.dir*b.v*(b.leap?2.2:2.9);if(b.clock<1||b.x<b.a||b.x>b.b){b.mode='pant';b.clock=65}}
 else if(b.clock<1){b.mode='chase';b.clock=120}
 b.x=Math.max(b.a,Math.min(b.b,b.x));
}
function die(){if(mode!=='run')return;lives--;mode='dead';wait=50;burst(p.x,p.y-20,'#97a5c6');sound([392,294,196,98],.14)}
function tick(){t++;run.n++;fx=fx.filter(a=>{a.x+=a.v;a.y+=a.u+=.3;return --a.life});
if(mode==='dead'&&--wait<1){if(lives<1){mode='over';partyStart=t;runEnded()}else spawn()}
if(mode!=='run')return;
if(t%(bots.some(b=>b.awake&&!b.dead)?10:14)===0&&ac){let n=beat++%16,f=[220,330,440,0,392,330,294,0,196,294,392,494,440,0,330,0][n]*(1+L%3*.125);sound([f],.17,'triangle',.05);if(n%4===0)sound([n<8?110:98],.32,'triangle',.07)}
for(let k of ['star','safe','cool'])if(p[k]>0)p[k]--;if(nip)nip--;if(banner)banner--;
tiles.forEach((s,i)=>{s.py=s.y;let ox=s.x;if(s.s){s.x=s.bx+s.ax*swing(t*s.s);s.y=s.by+s.ay*swing(t*s.s)}
if(s.c&&++s.c>190)s.c=0;if(p.on===i){p.x+=s.x-ox;p.y=s.y}});
let dir=(K.KeyD||K.ArrowRight||0)-(K.KeyA||K.ArrowLeft||0);if(dir)p.face=dir;p.v+=(dir*5-p.v)*.24;
if(buffer>0&&p.j){buffer=0;p.u=-12;p.j--;p.on=-1;p.air=9;burst(p.x,p.y,'#80fff4');sound(p.j?[330,494]:[550,825])}buffer--;
p.x=Math.max(15,p.x+p.v);let old=p.y;p.y+=p.u+=.56;p.on=-1;
tiles.forEach((s,i)=>{if(s.c>32)return;if(p.u>=0&&p.x>s.x-10&&p.x<s.x+s.w+10&&old<=Math.max(s.y,s.py)+1&&p.y>=s.y){p.y=s.y;p.u=0;p.j=2;p.on=i;p.air=0;if(s.crumb&&!s.c)s.c=1}});
if(p.on<0&&++p.air>7&&p.j===2)p.j=1;
for(let a of loot)if(a.got&&a.re&&--a.wait<1)a.got=false;
for(let a of loot)if(!a.got&&Math.abs(a.x-p.x)<26&&Math.abs(a.y-p.y+21)<35){a.got=true;a.wait=300;points+=a.re?0:10;if(a.id==='S')p.shield=1;if(a.id==='I')p.star=480;if(a.id==='Y')p.yarn+=8;if(a.id==='N')nip=420;burst(a.x,a.y,'#ffe358');sound(a.id?[440,550,660,880]:[988,1318])}
cps.forEach((a,i)=>{if(i>cp&&p.x>=a.x){cp=i;burst(a.x,a.y-60,'#51ffcc');sound([523,659,784])}});
let z=zones.findLastIndex(a=>p.x>=a.x);if(z>L){L=z;banner=150}
shots=shots.filter(a=>{let o=a.y;a.x+=a.v;a.y+=a.u+=.3;for(let s of tiles)if(!(s.c>32)&&a.u>0&&a.x>s.x&&a.x<s.x+s.w&&o<=s.y-7&&a.y>=s.y-7){a.y=s.y-7;a.u=-4}
for(let b of bots)if(!b.dead&&Math.abs(a.x-b.x)<(b.max?36:24)*b.s&&a.y>b.y-b.h-(b.max?68:34)*b.s&&a.y<b.y-b.h+8){hurtCat(b);return false}return --a.life&&a.y<600});
for(let b of bots)if(!b.dead){if(b.hit)b.hit--;let boss=b.type==='B',near=Math.abs(p.x-b.x)<280&&p.x>b.a-60&&p.x<b.b+60,speed=b.v;
if(boss)dog(b);else if(!nip){if(b.type==='r'&&near){if(Math.abs(p.x-b.x)>12&&t%20===0)b.dir=Math.sign(p.x-b.x);speed*=1.7}
b.x+=b.dir*speed;if(b.x>b.b){b.x=b.b;b.dir=-1}if(b.x<b.a){b.x=b.a;b.dir=1}
if(!b.h&&b.type==='h'&&t%80===0)b.vh=8.5}
if(b.vh||b.h){b.h+=b.vh;b.vh-=.45;if(b.h<=0)b.h=b.vh=0}
let y=b.y-b.h;if(Math.abs(p.x-b.x)<(boss?8+30*b.s:15+14*b.s)&&p.y>y-(boss?58:26)*b.s&&p.y<y+38){
if(boss&&p.u>0&&old<=y-42*b.s){p.u=-11;p.j=1;burst(p.x,p.y,'#fffbe7');sound([240,320])} // Too big to stomp: bounce off, only yarn hurts.
else if(boss&&p.star);
else if(p.star)hurtCat(b);
else if(!boss&&p.u>0&&old<=y-15*b.s){p.u=-10;p.j=1;hurtCat(b)}
else if(p.safe||!boss&&(nip||b.hit));
else if(p.shield){p.shield=0;p.safe=70;burst(p.x,p.y-20,'#56ffff');sound([300,200])}
else{die();break}}}
for(let b of bots)if(b.type==='B'&&!b.dead){p.x=Math.min(p.x,b.gate);if(b.awake)p.x=Math.max(p.x,b.a-60)}
cam+=(Math.min(end-800,Math.max(0,p.x-310))-cam)*.2;
if(p.y>600)die();else if(mode==='run'&&p.x>=end){sound([392,494,587,784,988],.13);points+=lives*200;mode='win';partyStart=t;runEnded()}}
const ink='#100f2c',white='#fffbe7',gold='#ffd64f';function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}function text(str,x,y,size,col=white){c.font=`bold ${size}px monospace`;c.fillStyle=col;c.fillText(str,x,y)}
const palette={o:'#ff983e',h:'#b45428',n:'#ff91a2',k:ink,w:white,g:'#97a5c6',d:'#52608f',a:'#1cecca',b:'#088299',r:'#ff455e',s:'#a32263',y:gold,
B:'#20202b',G:'#3b3b4b',W:'#f7f7fb',e:'#8dff6a',O:'#9a9cb4',T:'#d07c3c',D:'#824522'};
function sprite(rows,x,y){rows.split('/').forEach((row,i)=>[...row].forEach((a,j)=>{if(palette[a])box(x+j*3,y+i*3,3,3,palette[a])}))}
function ball(x,y,r=9){c.fillStyle='#ff5fa8';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='#ffd0e6';c.lineWidth=2;for(let i=0;i<3;i++){c.beginPath();c.arc(x-r+i*r*.7,y-r*.4,r*.9,.1,1.3);c.stroke()}}
function icon(id,x,y){box(x-17,y-17,34,34,ink);if(id==='Y')ball(x,y,11);else if(id==='N'){for(let i=0;i<3;i++)box(x-12+i*8,y-8+(i%2)*-5,9,13,'#6fe36b');box(x-1,y,3,13,'#2f9a48')}else text(id==='I'?'★':'◆',x-9,y+10,27,id==='I'?gold:'#61fff8')}
function hero(){renderOlive(p)}
function renderOlive(p){if(mode==='dead'||p.safe&&t%8<3)return;c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(p.face,1);let run=p.on<0||Math.abs(p.v)>1&&t%16<8;
if(p.star||p.shield){c.shadowColor=c.strokeStyle=p.star?gold:'#56ffff';c.shadowBlur=14;c.lineWidth=3;c.beginPath();c.arc(0,-23,32+Math.sin(t*.15)*2,0,7);c.stroke();c.shadowBlur=0}
sprite('kkkk/kwggkk/kdgkkgkk/.kkkdggkkk/...kkgkkggk/.....kkkdkk',-34,-25+Math.sin(t*.2)*3);
sprite('..kk......kk./.kgdk.k.k.kdgk/.kwggggggggwk/.kggggggggggk/kggkkkkgkkkkgk/kgkkkwkkkwkkgk/kwkkkkwwwkkkwk/.kwwwwkkwwwwk/..kkwwwwwwkk/...kaaaaaak/..kabawawabk/..kgbbaabbgk/...kbbbbbbk/....kkkkkk',-21,-47+(run?1:0));box(-6,-32,3,3,white);box(9,-32,3,3,white);box(-12,-18,24,3,'#85fff1');box(-8,-14,3,6,white);box(5,-14,3,5,white);sprite(run?'kkk.....kkk/kk.......kk':'.kkk..kkk./.kkk..kkkk',-15,-6);c.restore()}
// Black and white cats: patched walkers, tuxedo hoppers, mostly white chasers
const faces={
c:'OO.....OO/OBO...OWO/OnBOOOWnO/OBBBWWWWO/OBeBWWeWO/OBBWnWWWO/.OWWWWWO./..OBWBO../.OBBWBBO.',
h:'OO.....OO/OBO...OBO/OnBOOOBnO/OBBBBBBBO/OBeBBBeBO/OBWWnWWBO/.OWWWWWO./..OBWBO../.OBWWWBO.',
r:'OO.....OO/OBO...OBO/OnWOOOWnO/OWWBBBWWO/OWeWBWeWO/OWWWnWWWO/.OWWWWWO./..OWBWO../.OBWWBBO.'};
function drawCat(b){c.save();c.translate(Math.round(b.x),Math.round(b.y-b.h));c.scale(b.dir*b.s,b.s);if(b.hit&&t%6<3)c.globalAlpha=.4;
let step=t%20<10,air=b.h>0;glow(0,-16,30,'#ffffff');
sprite(step?'OO../OBO./.OBO/..OW':'..../OO../OBWO/.OBO',-21,-15);sprite(faces[b.type]||faces.h,-12,-30);
sprite(step||air?'OWWOOBBO':'.OWWOBBO',-12,-3);
c.restore();
if(nip&&t%40<28)text('♥',b.x-7,b.y-b.h-36*b.s-t%40*.4,20,'#7dff83');}
const dogHead='...kkkk........./..kTTTTkkk....../.kDDTTTTTTkk..../kDDDDTTTTWWWk.../kDDDDTTkkWWWkk../kDDDkTTkwWWWWWkk/.kDDkTTTTWWWWWkkk/.kkkTTTTWWWWWWkkk/...kTTWWWWWWWWWk./...kWWWWWkkkkkk../...kWWWWWWWWk..../....kkkkkkkk....';
const dogBody='kk....................../kWk...................../kWk...................../kWWk..kkkkkkkkkkkkk...../.kWWkkWWWWWTTTTWWWWkk.../..kWWWWWWWTTTTTTWWWWWk../..kWTTWWWWTTTTTTWWWWWWk./..kTTTTWWWWTTTTWWWWWWWk./..kTTTTWWWWWWWWWWWWWWWk./..kWTTWWWWWWWWWWWWWWWk../..kWWWWWWkkkkkkkWWWWWk../';
const dogLegs=['..kWWkkWWk.....kWWkkWWk./..kWk.kWWk.....kWk.kWWk./..kWk..kWk.....kWk..kWk./..kWWk.kWWk....kWWk.kWWk/..kkkk.kkkk....kkkk.kkkk','.kWWk.kWWk....kWWk.kWWk./kWWk...kWWk..kWWk...kWWk/kWk.....kWk..kWk.....kWk/kkk.....kkk..kkk.....kkk'];
function drawDog(b){let {mode,s}=b,bob=0,run=b.h>0||(mode==='dash'?t%8<4:mode==='chase'&&b.awake&&t%14<7);
 glow(b.x,b.y-b.h-40*s,74*s,b.dead?'#ff8fc4':'#ffffff');
 c.save();c.translate(Math.round(b.x),Math.round(b.y-b.h));c.scale(b.dir*s,s);
 if(b.dead){ball(0,-27,27);sprite(dogHead,-12,-72+(t%40<20?0:3));box(24,-39,6,9,'#ff91a2');c.restore();text('♥',b.x-8,b.y-80*s-t%50*.5,24,'#ff8fc4');return}
 if(b.hit&&t%6<3)c.globalAlpha=.45;
 if(mode==='bark')bob=t%12<6?-6:0;else if(mode==='pant')bob=t%16<8?3:0;
 sprite(dogBody+dogLegs[run?1:0],-39,-48);
 for(let i=0;i<b.max-b.hp;i++)ball(-28+i*19%54,-16-i*11%20,5);
 box(9,-42,18,15,palette.W);sprite(dogHead,6,-66+bob);if(mode==='pant')box(39,-34+bob,6,12,'#ff91a2');
 c.restore();
 if(b.awake&&mode==='bark')text('WOOF!',b.x+b.dir*50*s-34,b.y-b.h-76*s,28,gold)}
function drawGate(b){let x=b.gate+22,y=b.y;box(x,y-130,8,130,ink);box(x+2,y-130,4,130,white);
 let shut=bots.some(o=>o.gate===b.gate&&!o.dead);
 if(shut){for(let i=0;i<8;i++)box(x-4,y-124+i*16,18,11,i%2?'#ff455e':white)}
 box(x-40,y-164,88,34,ink);text(shut?'LOCKED':'OPEN',x-(shut?32:20),y-141,19,shut?'#ff455e':'#51ffcc')}
function draw(){if(["title","over","win"].includes(mode))return story();let [name,top,low,sun,neon]=levels[L],g=c.createLinearGradient(0,0,0,390);g.addColorStop(0,top);g.addColorStop(1,low);box(0,0,960,540,g);
for(let i=1;i<85;i++)box((i*149+96000-cam*.08)%960,i*i*31%262,2,2,white);
let sx=740-(cam-zones[L].x)*.04;glow(sx,175,218,sun);for(let y=-70;y<=70;y+=4){let w=Math.sqrt(4900-y*y);if(y<0||y%12)box(sx-w,175+y,w*2,4,sun)}
porch();c.save();c.translate(-Math.round(cam),0);
for(let s of tiles)if(s.x<cam+960&&s.x+s.w>cam&&!(s.c>32)){let q=s.c?{...s,x:s.x+Math.sin(t*1.5)*3}:s;plank(q);if(s.s)box(s.x,s.y+18,s.w,4,neon);if(s.crumb)for(let j=10;j<s.w;j+=18)box(q.x+j,s.y+5,3,13,ink)}
cps.forEach((a,i)=>{if(i&&a.x>cam-60&&a.x<cam+1000){box(a.x,a.y-80,5,80,white);box(a.x+5,a.y-80,34,22,i<=cp?'#51ffcc':'#77799a')}});
box(end,290,6,132,white);box(end,290,72,36,ink);text('EXIT',end+10,315,21,bots.some(b=>b.type==='B'&&!b.dead)?'#ff455e':neon);
for(let a of loot)if(!a.got&&a.x>cam-40&&a.x<cam+1000){let y=a.y+4*Math.sin(t*.07+a.x);glow(a.x,y,a.id?36:21,a.id?neon:gold);if(a.id)icon(a.id,a.x,y);else grapes(a.x,y)}
for(let b of bots)if(b.type==='B'){if(b.gate>cam-1500&&b.gate<cam+1500){if(bots.find(o=>o.gate===b.gate)===b)drawGate(b);drawDog(b)}}else if(!b.dead&&b.x>cam-90&&b.x<cam+1050)drawCat(b);
for(let a of shots)ball(a.x,a.y,8);
hero();for(let a of fx)box(a.x,a.y,4,4,a.color);c.restore();
box(20,18,920,48,ink);text(name,33,49,19,neon);text('♥'.repeat(lives),168,49,20,'#ff6f8d');text(`${points}`,282,49,20,gold);
let u=372;for(let [on,str,col] of [[p.shield,'◆ SHIELD','#61fff8'],[p.star,'★ '+Math.ceil(p.star/60)+'s',gold],[nip,'CATNIP '+Math.ceil(nip/60)+'s','#7dff83'],[p.yarn,'YARN '+p.yarn,'#ff8fc4']])if(on){text(str,u,49,16,col);u+=str.length*10+14}
grapes(824,42);text(loot.filter(a=>a.got&&!a.id).length+'/'+loot.filter(a=>!a.id).length,846,49,19);box(20,66,920*Math.min(1,p.x/end),3,neon);
let foe=bots.find(b=>b.awake&&!b.dead);if(foe){c.save();c.textAlign='center';box(300,80,360,52,ink);let pack=bots.filter(b=>b.gate===foe.gate),bar=336/pack.length;text(pack.length>1?'TWO GIANT JACK RUSSELLS':'GIANT JACK RUSSELL',480,101,20,white);
pack.forEach((b,i)=>{box(312+i*bar,110,bar-4*(pack.length-1),12,'#4a2348');box(312+i*bar,110,(bar-4*(pack.length-1))*Math.max(0,b.hp)/b.max,12,'#ff5fa8')});
if(t%50<36){let tip=p.yarn?(navigator.maxTouchPoints?'TAP YARN TO THROW!':'PRESS X TO THROW YARN!'):'OUT OF YARN! GRAB SOME!';box(330,136,300,26,ink);text(tip,480,155,18,p.yarn?'#ff8fc4':gold)}c.restore()}
if(banner&&mode==='run'){c.save();c.textAlign='center';c.globalAlpha=Math.min(1,banner/40);text(`${L+1}. ${name}`,480,150,44,white);c.restore()}
}
let partyStart=0;
// Opening demo: Olive hops the cats, reaches the EXIT, then the run loops.
function opening(){
 const [,top,low,sun,neon]=levels[0],sky=c.createLinearGradient(0,0,0,390),run=t%352,x=run<224?run*4-90:806+Math.max(0,run-300)*4;
 sky.addColorStop(0,top);sky.addColorStop(1,low);box(0,0,960,540,sky);glow(740,175,218,sun);
 for(let y=-70;y<=70;y+=4){let w=Math.sqrt(4900-y*y);if(y<0||y%12)box(740-w,175+y,w*2,4,sun)}
 porch();box(0,376,960,164,ink);plank({x:0,y:376,w:960,h:24});
 box(846,244,6,132,white);box(846,244,72,36,ink);text('EXIT',856,269,21,neon);
 let h=x===806?Math.abs(Math.sin((run-224)*.165))*26:0;
 ['c','h','r'].forEach((type,i)=>{let a=250+i*200,d=Math.abs(x-a);if(d<95)h=82*Math.cos(d/95*Math.PI/2);
 if(x<a-20){glow(a,250,21,gold);grapes(a,250)}
 drawCat({type,x:a+Math.sin(t*.04+i)*12,y:376,h:0,dir:x<a?-1:1,s:1.5})});
 c.save();c.translate(x,376-h);c.scale(1.8,1.8);renderOlive({x:0,y:0,face:1,on:h?-1:0,v:x===806?0:4});c.restore();
}
function story(){
 const intro=mode==='title',win=mode==='win',age=t-partyStart,sky=c.createLinearGradient(0,0,0,380),mint='#62ffda',pink='#ff82b4',accent=intro?mint:win?gold:pink,wave=Math.abs(Math.sin(t*.105));
 if(intro)opening();else{
 sky.addColorStop(0,'#100e38');sky.addColorStop(.58,'#352575');sky.addColorStop(1,'#d35299');box(0,0,960,540,sky);
 for(let i=0;i<65;i++){let x=i*317%960,y=i*i*13%310;c.globalAlpha=.6+.39*Math.cos(t*.045+i);box(x,y,3,3,white);if(i%7===0){box(x-4,y+1,11,1,white);box(x+1,y-4,1,11,white)}}c.globalAlpha=1;
 const moon='#ffeabe';glow(830,214,130,moon);for(let y=-60;y<=60;y+=4){let w=Math.sqrt(3600-y*y);box(830-w,214+y,w*2,4,moon)}
 for(let i=0;i<23;i++){let x=i*44,y=276+i*37%76;box(x,y,43,103,'#312156');for(let j=0;j<7;j++)box(x+6+j*13%34,y+7+Math.floor(j/3)*13,5,7,j%3?pink:gold)}
 box(0,324,960,8,ink);for(let x=0;x<960;x+=54)box(x,325,9,55,ink);box(0,376,960,164,ink);plank({x:0,y:376,w:960,h:24});
 if(win)for(let i=0;i<95;i++)box((i*137+Math.sin(age*.04+i)*18+960)%960,(i*43+age*(2+i%3))%395,5,8,[pink,gold,mint,white][i%4]);
 const a=win?Math.min(363,age*5-60):330;
 c.save();c.translate(a,376-(win?wave*39:0));c.scale(3,3);renderOlive({x:0,y:0,face:1,on:win?-1:0,v:0});c.restore();
 const yarn=win?Math.min(492,a+129):484;
 ball(yarn,355-wave*12,21);
 for(let i=0;i<3;i++){let x=win?Math.max(608+i*105,1030-age*5+i*105):608+i*105;drawCat({type:['h','r','c'][i],x,y:376,h:win?Math.abs(Math.sin(t*.105+i))*23:0,dir:-1,s:2.6})}
 }
 c.save();c.textAlign='center';
 function label(s,y,size,color){c.font=`bold ${size}px monospace`;c.lineJoin='round';c.lineWidth=10;c.strokeStyle=ink;c.strokeText(s,480,y);text(s,480,y,size,color)}
 label(intro?'NINE PORCHES  /  FOUR GIANT DOGS':win?'ALL NINE PORCHES CLEAR':'PORCH 0'+(L+1)+'   /   '+levels[L][0].toUpperCase(),44,24,accent);
 let title=intro?'OLIVE’S WORLD':win?'HOME AT LAST!':'OUT OF LIVES';label(title,142,88,'#af3875');label(title,134,88,white);
 label(intro?'Grab grapes, get to the end of the porch!':win?'One ball of yarn. Three new friends.':'The cats won this round.',194,30,accent);
 if(win){label(loot.filter(o=>o.got&&!o.id).length+' COINS   /   '+points+' POINTS   /   '+lives+' LIVES',244,26,white);if(age>90)label('♥',304+wave*8,40,pink)}
 if(!win&&!intro)label(points+' POINTS',243,27,white);
 let y=421+Math.round(3*Math.sin(t*.07));box(282,y+7,396,58,'#754167');box(282,y,396,58,accent);box(287,y+4,386,3,white);text(intro?'▶ START RUN':win?'▶ PLAY AGAIN':'▶ RETRY PORCH',480,y+40,34,ink);
 text(navigator.maxTouchPoints?'TAP TO PLAY':'ENTER   /   SPACE   /   CLICK',480,519,20,white);c.restore()
}
c.canvas.addEventListener('pointerdown',e=>{if(['title','win','over'].includes(mode)){e.preventDefault();onkeydown({code:'Enter',preventDefault(){}})}});
let last=0,acc=0;function loop(now){acc+=Math.min(80,now-last);last=now;while(acc>=1000/60){tick();acc-=1000/60}draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
