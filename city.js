const c=document.querySelector('canvas').getContext('2d'),K={},levels=[
['Sunset Row','#33266c','#fc7281','#ffcf84','#51ffcc',[11,7,9,6,10,8,9]],
['Electric Wharf','#071742','#2857aa','#39e0cf','#ff82d9',[9,6,5,8,5,6,7,5,9]],
['Midnight Heights','#100c34','#65278b','#fc609b','#ffce54',[8,5,6,5,5,7,4,6,5,6,8]]];
let ac,mute=false,L=0,t=0,p,tiles,loot,bots,fx,end,cam,mode,total=0,points,beat=0,buffer=0;
function sound(seq,d=.08,type='square',vol=.035){if(!ac||mute)return;seq.forEach((f,i)=>{if(!f)return;let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+i*d;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,a);g.gain.exponentialRampToValueAtTime(.0001,a+d*1.5);o.connect(g).connect(ac.destination);o.start(a);o.stop(a+d*1.6)})}
onkeydown=e=>{let k=e.code;if(['Space','ArrowUp','ArrowDown'].includes(k))e.preventDefault();if(e.repeat)return;ac??=new AudioContext();if(ac.state==='suspended')ac.resume();K[k]=1;if(k==='KeyM')mute=!mute;if(k==='KeyR'||(mode!=='run'&&k==='Enter')){if(mode==='win'){L=total=0}start()}if(['KeyW','ArrowUp','Space'].includes(k))buffer=7};onkeyup=e=>K[e.code]=0;onblur=()=>Object.keys(K).forEach(k=>K[k]=0);
function start(){tiles=[];loot=[];bots=[];fx=[];cam=buffer=0;points=total;mode='run';p={x:100,y:422,v:0,u:0,face:1,j:2,shield:0,star:0};let x=0;
levels[L][5].forEach((n,i,A)=>{let w=n*40,y=422-[0,1,0,2,1,3,1,2,0,2,1][i]*30;if(i===A.length-1)y=422;
tiles.push({x,y,w,h:550-y});if(n>=6){tiles.push({x:x+60,y:y-110,w:120,h:24});for(let j=0;j<3;j++)loot.push({x:x+80+j*40,y:y-145})}
if(i<A.length-1){for(let j=0;j<3;j++)loot.push({x:x+w-60+j*54,y:y-60-35*(j%2)});if(i%3===0)loot.push({x:x+Math.min(205,w*.48),y:y-34,id:i%2?'★':'◆'});
if(n>=5)bots.push({x:x+w-60,y,a:x+(i?34:265),b:x+w-22,v:1.1+L*.42});x+=w+80+L*30+i%2*40}else end=x+w-110})}
start();
function burst(x,y,color){for(let i=0;i<14;i++)fx.push({x,y,color,v:Math.random()*7-3.5,u:Math.random()*-6,life:28})}
function tick(){t++;if(mode!=='run')return;
if(t%14===0&&ac){let n=beat++%16,f=[220,330,440,0,392,330,294,0,196,294,392,494,440,0,330,0][n]*(1+L*.125);sound([f],.17,'triangle',.05);if(n%4===0)sound([n<8?110:98],.32,'triangle',.07)}
let dir=(K.KeyD||K.ArrowRight||0)-(K.KeyA||K.ArrowLeft||0);if(dir)p.face=dir;p.v+=(dir*5-p.v)*.24;if(p.star)p.star--;
if(buffer>0&&p.j){buffer=0;p.u=-12;p.j--;burst(p.x,p.y,'#80fff4');sound(p.j?[330,494]:[550,825])}buffer--;
p.x=Math.max(15,p.x+p.v);let old=p.y;p.y+=p.u+=.56;
for(let s of tiles)if(p.x>s.x-10&&p.x<s.x+s.w+10&&old<=s.y&&p.y>=s.y){p.y=s.y;p.u=0;p.j=2}
if(p.u>3&&p.j===2)p.j=1;
for(let a of loot)if(!a.got&&Math.abs(a.x-p.x)<26&&Math.abs(a.y-p.y+21)<35){a.got=true;points+=10;if(a.id==='◆')p.shield=1;if(a.id==='★')p.star=420;burst(a.x,a.y,'#ffe358');sound(a.id?[440,550,660,880]:[988,1318])}
for(let b of bots)if(!b.dead){b.x+=b.v;if(b.x>b.b||b.x<b.a)b.v*=-1;if(Math.abs(p.x-b.x)<29&&p.y>b.y-26&&p.y<b.y+38){if(p.u>0&&old<=b.y-22){p.u=-9;p.j=1}else if(!p.star&&p.shield)p.shield=0;else if(!p.star){mode='dead';break}b.dead=true;points+=100;burst(b.x,b.y-18,'#ff6483');sound([180,90],0.08,'sawtooth')}}
fx=fx.filter(a=>{a.x+=a.v;a.y+=a.u+=.3;return --a.life});cam=Math.min(end-800,Math.max(0,p.x-310));if(p.y>590)mode='dead';if(mode==='dead')sound([392,294,196,98],.14);else if(p.x>=end){sound([392,494,587,784,988],.13);if(L===2)mode='win';else{L++;total=points;start()}}}
const ink='#100f2c',white='#fffbe7',gold='#ffd64f';function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),w,h)}function text(str,x,y,size,col=white){c.font=`bold ${size}px monospace`;c.fillStyle=col;c.fillText(str,x,y)}
const palette={k:ink,w:white,g:'#97a5c6',d:'#52608f',a:'#1cecca',b:'#088299',r:'#ff455e',s:'#a32263',y:gold};
function sprite(rows,x,y){rows.split('/').forEach((row,i)=>[...row].forEach((a,j)=>{if(palette[a])box(x+j*3,y+i*3,3,3,palette[a])}))}
function hero(){c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(p.face,1);let run=p.u||Math.abs(p.v)>1&&t%16<8;
if(p.star||p.shield){c.shadowColor=c.strokeStyle=p.star?gold:'#56ffff';c.shadowBlur=14;c.lineWidth=3;c.beginPath();c.arc(0,-23,32+Math.sin(t*.15)*2,0,7);c.stroke();c.shadowBlur=0}
sprite('kkkk/kwggkk/kdgkkgkk/.kkkdggkkk/...kkgkkggk/.....kkkdkk',-34,-25+Math.sin(t*.2)*3);
sprite('..kk......kk./.kgdk.k.k.kdgk/.kwggggggggwk/.kggggggggggk/kggkkkkgkkkkgk/kgkkkwkkkwkkgk/kwkkkkwwwkkkwk/.kwwwwkkwwwwk/..kkwwwwwwkk/...kaaaaaak/..kabawawabk/..kgbbaabbgk/...kbbbbbbk/....kkkkkk',-21,-47+(run?1:0));box(-6,-32,3,3,white);box(9,-32,3,3,white);box(-12,-18,24,3,'#85fff1');box(-8,-14,3,6,white);box(5,-14,3,5,white);sprite(run?'kkk.....kkk/kk.......kk':'.kkk..kkk./.kkk..kkkk',-15,-6);c.restore()}
function draw(){let [name,top,low,sun,neon]=levels[L],g=c.createLinearGradient(0,0,0,390);g.addColorStop(0,top);g.addColorStop(1,low);box(0,0,960,540,g);
for(let i=1;i<85;i++)box((i*149+1920-cam*.08)%960,i*i*31%262,2,2,white);
glow(740-cam*.04,175,218,sun);for(let y=-70;y<=70;y+=4){let w=Math.sqrt(4900-y*y);if(y<0||y%12)box(740-w-cam*.04,175+y,w*2,4,sun)}
for(let j=1;j<=3;j++){c.globalAlpha=.17+j*.19;let shift=cam*j*.16;for(let i=Math.floor(shift/86);i<shift/86+12;i++){let x=i*86-shift,y=95+j*72+Math.floor(112*(1+Math.sin(i*73+j))*.73);box(x,y,84,540,ink);box(x+10,y-18,40,20,ink);box(x+22,y-54,3,54,ink);box(x+21,y-55,5,5,neon);for(let r=0;r<15;r++)for(let q=0;q<5;q++)if((q*7+r*r+i*3)%11<3)box(x+8+q*15,y+12+r*18,8,5,r%3?low:sun)}}c.globalAlpha=1;
skyline(neon,sun);c.save();c.translate(-Math.round(cam),0);
for(let s of tiles){let{x,y,w,h}=s;if(x>cam+960||x+w<cam)continue;box(x,y,w,h,ink);for(let a=0;a<w;a+=40){box(x+a+2,y+7,36,9,'#544a86');box(x+a+3,y+10,6,3,neon);if(h>30)for(let b=y+26;b<540;b+=24)box(x+a+3,b,35,20,'#222044')}panels(x,y,w,h,neon);c.shadowColor=neon;c.shadowBlur=12;box(x,y,w,5,neon);c.shadowBlur=0;box(x,y,w,2,white)}
box(end,290,6,132,white);box(end,290,72,36,ink);text('EXIT',end+10,315,21,neon);
for(let a of loot)if(!a.got&&a.x>cam-40&&a.x<cam+1000){let y=a.y+4*Math.sin(t*.07+a.x);glow(a.x,y,a.id?36:21,a.id==='◆'?neon:gold);if(a.id){box(a.x-17,y-17,34,34,ink);text(a.id,a.x-12,y+10,27,a.id==='★'?gold:'#61fff8')}else{let w=Math.round(3+6*Math.abs(Math.cos(t*.06+a.x)));box(a.x-w,y-9,w*2,19,'#ee8023');box(a.x-w,y-10,w*2,16,gold);box(a.x-2,y-7,4,9,white)}}
for(let b of bots)if(!b.dead)sprite('..k......k../...kkkkkk.../..krrrrrrk../.kryyrrrrrk./krrkkkkkkrrk/krswykkywsrk/ksskkkkkkssk/.kssssssssk./..kkkkkkkk..'+(t%20<10?'/kk......kk':'/..kk......kk'),b.x-18,b.y-30);
hero();for(let a of fx)box(a.x,a.y,4,4,a.color);c.restore();box(20,18,920,48,ink);text(`0${L+1} / ${name}`,36,49,21,neon);text(`SCORE ${points}`,380,49,19,gold);text((p.shield?'◆ SHIELD ':'')+(p.star?'★ '+Math.ceil(p.star/60)+'s':''),575,49,17);text(navigator.maxTouchPoints?'':mute?'M: OFF':'M: SOUND',815,49,17);box(20,66,920*p.x/end,3,neon);
if(mode!=='run'){box(200,190,560,140,ink);text(mode==='win'?'CITY CLEARED!':'ROOFTOP DOWN!',320,256,38,neon);text(navigator.maxTouchPoints?'TAP JUMP TO RETRY':'ENTER  /  PLAY AGAIN',365,300,19)}}
let last=0,acc=0;function loop(now){acc+=Math.min(80,now-last);last=now;while(acc>=1000/60){tick();acc-=1000/60}draw();requestAnimationFrame(loop)}requestAnimationFrame(loop);
