const cvs=document.getElementById('game'),ctx=cvs.getContext('2d'),hud=document.getElementById('hud');
const TILE=40,GRAV=0.55,MOVE=0.7,MAXVX=4.5,JUMP=-12,FRICTION=0.85;
const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(['ArrowUp','ArrowDown','Space'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;});
const MAP=[
"...............................................................................",
"...............................................................................",
"................o.o.o........................................................",
"..............#####..............o..o.........................................",
"................................#####........................................",
"..........o......................................................o..........",
"........#####.....................o.o.o.o.........................o..........",
"................................#########......##.........o.o.....#....F.....",
"...P..........E.................E..................E..E.......E..............",
"################################################################################",
"################################################################################",
];
const ROWS=MAP.length,COLS=MAP[0].length;
let solids=[],coins=[],enemies=[],flag=null,player,score=0,camX=0,state='play';
function init(){
  solids=[];coins=[];enemies=[];flag=null;score=0;camX=0;state='play';
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const ch=MAP[r][c],x=c*TILE,y=r*TILE;
    if(ch==='#')solids.push({x,y,w:TILE,h:TILE});
    if(ch==='o')coins.push({x:x+10,y:y+10,got:false});
    if(ch==='E')enemies.push({x,y,w:TILE,h:TILE,vx:1,alive:true,onGround:false});
    if(ch==='P')player={x,y,w:30,h:36,vx:0,vy:0,onGround:false,face:1};
    if(ch==='F')flag={x:x+14,y:y};
  }
}
init();
function rectHit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function moveAndCollide(e){
  e.x+=e.vx;
  for(const s of solids)if(rectHit(e,s)){if(e.vx>0)e.x=s.x-e.w;else if(e.vx<0)e.x=s.x+s.w;e.vx=0;}
  e.y+=e.vy;e.onGround=false;
  for(const s of solids)if(rectHit(e,s)){
    if(e.vy>0){e.y=s.y-e.h;e.onGround=true;}else if(e.vy<0)e.y=s.y+s.h;
    e.vy=0;
  }
}
function update(){
  if(state!=='play')return;
  if(keys.ArrowLeft||keys.KeyA){player.vx-=MOVE;player.face=-1;}
  if(keys.ArrowRight||keys.KeyD){player.vx+=MOVE;player.face=1;}
  player.vx*=FRICTION;
  player.vx=Math.max(-MAXVX,Math.min(MAXVX,player.vx));
  if((keys.ArrowUp||keys.KeyW||keys.Space)&&player.onGround){player.vy=JUMP;player.onGround=false;}
  player.vy=Math.min(14,player.vy+GRAV);
  moveAndCollide(player);
  for(const en of enemies){
    if(!en.alive)continue;
    en.vy=Math.min(14,en.vy+GRAV||0);
    en.x+=en.vx;
    for(const s of solids)if(rectHit(en,s)){en.vx*=-1;en.x+=en.vx*2;}
    en.y+=en.vy;en.onGround=false;
    for(const s of solids)if(rectHit(en,s)){if(en.vy>0){en.y=s.y-en.h;en.onGround=true;}en.vy=0;}
    const aheadX=en.vx>0?en.x+en.w+2:en.x-2;
    let groundAhead=false;
    for(const s of solids)if(aheadX>s.x&&aheadX<s.x+s.w&&en.y+en.h+4>s.y&&en.y+en.h+4<s.y+s.h)groundAhead=true;
    if(!groundAhead&&en.onGround)en.vx*=-1;
    if(rectHit(player,en)){
      if(player.vy>0&&player.y+player.h-en.y<18){en.alive=false;player.vy=-7;score+=100;}
      else state='dead';
    }
  }
  for(const c of coins)if(!c.got&&rectHit(player,{x:c.x-4,y:c.y-4,w:18,h:18})){c.got=true;score+=10;}
  if(flag&&rectHit(player,{x:flag.x-6,y:0,w:40,h:ROWS*TILE}))state='won';
  if(player.y>ROWS*TILE+200)state='dead';
  camX=Math.max(0,Math.min(COLS*TILE-cvs.width,player.x-cvs.width/3));
}
function drawRaccoon(p){
  ctx.save();ctx.translate(p.x+p.w/2,p.y+p.h/2);ctx.scale(p.face,1);
  ctx.fillStyle='#8a8a8a';ctx.beginPath();ctx.ellipse(-16,4,9,6,0.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#222';ctx.beginPath();ctx.ellipse(-20,2,3,4,0.5,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#777';ctx.fillRect(-12,-6,24,24);
  ctx.fillStyle='#999';ctx.beginPath();ctx.arc(0,-12,11,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#333';ctx.beginPath();ctx.arc(-7,-21,4,0,Math.PI*2);ctx.arc(7,-21,4,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#222';ctx.fillRect(-10,-16,20,6);
  ctx.fillStyle='#fff';ctx.fillRect(-6,-15,4,4);ctx.fillRect(3,-15,4,4);
  ctx.fillStyle='#12b3a0';ctx.fillRect(-12,-4,24,5);
  ctx.restore();
}
function draw(){
  ctx.clearRect(0,0,cvs.width,cvs.height);
  ctx.save();ctx.translate(-camX,0);
  for(const s of solids){ctx.fillStyle='#6b4a2b';ctx.fillRect(s.x,s.y,s.w,s.h);ctx.fillStyle='#3fa34d';ctx.fillRect(s.x,s.y,s.w,6);}
  ctx.fillStyle='#ffd23f';
  for(const c of coins)if(!c.got){ctx.beginPath();ctx.arc(c.x+5,c.y+5,7,0,Math.PI*2);ctx.fill();}
  for(const en of enemies)if(en.alive){
    ctx.fillStyle='#c0392b';ctx.beginPath();ctx.ellipse(en.x+20,en.y+24,17,15,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.fillRect(en.x+10,en.y+16,6,6);ctx.fillRect(en.x+24,en.y+16,6,6);
    ctx.fillStyle='#000';ctx.fillRect(en.x+12,en.y+18,3,3);ctx.fillRect(en.x+26,en.y+18,3,3);
  }
  if(flag){
    ctx.fillStyle='#555';ctx.fillRect(flag.x,flag.y-160,5,200);
    ctx.fillStyle='#e74c3c';ctx.beginPath();ctx.moveTo(flag.x+5,flag.y-160);ctx.lineTo(flag.x+45,flag.y-145);ctx.lineTo(flag.x+5,flag.y-130);ctx.fill();
  }
  drawRaccoon(player);
  ctx.restore();
  hud.textContent='Score '+score+'   Coins '+coins.filter(c=>c.got).length+'/'+coins.length+
    (state==='won'?'   LEVEL CLEAR! Press R':state==='dead'?'   Ouch! Press R to retry':'');
  if(state!=='play'&&keys.KeyR)init();
}
function loop(){update();draw();requestAnimationFrame(loop);}
loop();
