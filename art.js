function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'88');g.addColorStop(1,col+'00');box(x-r,y-r,r*2,r*2,g)}
function skyline(neon,sun){
for(let i=0;i<15;i++){let x=(i*263+3600-cam*.31-t*.13%1200)%1200-100,y=155+i*83%170;c.globalAlpha=.13;for(let j=0;j<4;j++)box(x+j*14,y-j*5,116-j*22,5,sun)}c.globalAlpha=1;
for(let i=0;i<7;i++){let x=i*252-cam*.23,y=230+Math.sin(i*69)*65;if(x<-100||x>980)continue;let col=i%2?neon:sun;box(x,y,82,370,'#181535');box(x+8,y-14,52,14,ink);box(x+12,y-16,43,2,col);for(let j=0;j<15;j++){box(x+7,y+8+j*15,68,7,'#302753');box(x+8+(j*17%42),y+8+j*15,17,4,col+'77')}
if(i%2){glow(x+40,y+40,84,col);box(x-6,y+12,97,40,col);box(x-4,y+14,93,36,ink);text(['SODA','WAVE','LUNA'][L],x+8,y+41,27,col)}else{box(x+21,y-62,3,50,ink);box(x+18,y-64,9,5,'#ff7585');glow(x+22,y-62,18,'#ff4567')}}
for(let i=0;i<48;i++){let x=(i*313+1920-cam*.2+t*.31)%960,y=(i*137+540-t*.33%540)%540;c.globalAlpha=.45+.4*Math.sin(i+t*.06);box(x,y,3,3,sun);if(i%6===0){box(x-3,y+1,9,1,white);box(x+1,y-3,1,9,white)}}c.globalAlpha=1}
function panels(x,y,w,h,n){for(let i=0;i<w;i+=40){let a=x+i;box(a+4,y+15,32,3,'#353255');if(h>30){box(a+3,y+26,34,90,'#141538');for(let j=0;j<6;j++)box(a+8,y+33+j*12,24,5,j===1&&i%120===0?n+'77':'#292855');box(a+3,y+26,34,2,n+'66')}}box(x,y+5,w,15,n+'26')}
