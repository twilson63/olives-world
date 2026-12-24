function porch(){
 const [,,,,,wood,trim,far,near,drift]=levels[L];
 for(let i=-2;i<16;i++){let x=i*90-cam*.2%90,y=235+36*Math.sin(i+Math.floor(cam*.2/90));box(x, y,110,350,far);for(let k=0;k<4;k++)box(x+10*k,y-10*k,90-18*k,45,near)}
 if(drift)for(let i=0;i<34;i++)box((i*173+Math.sin(t*.02+i)*26-cam*.3%960+1920)%960,(i*97+t*(.6+i%4*.25))%310,5,5,drift);
 box(0,303,960,237,'#211831');
 for(let x=-Math.round(cam*.5)%7;x<960;x+=7)box(x,0,1,310,'#22173844');for(let y=0;y<310;y+=7)box(0,y,960,1,'#22173844');
 for(let x=-Math.round(cam*.5)%32;x<960;x+=32){box(x,315,8,180,wood);box(x,315,3,180,trim)}
 box(0,303,960,17,wood);box(0,303,960,5,trim);
 for(let x=-Math.round(cam*.5)%240;x<960;x+=240){box(x,0,20,540,wood);box(x,0,5,540,trim);for(let i=0;i<7;i++)box(x-42+i*6,80+i*6,104-i*12,6,wood);
 for(let j=1;j<6;j++){let a=x+10+j*40,y=88+6*j*(6-j);box(a,75,2,y-75,ink);glow(a,y,25,'#ffda79');box(a-4,y,10,13,'#fff2b3')}
 box(x+47,73,2,86,wood);box(x+29,158,38,15,'#c56642');box(x+34,173,28,6,wood);for(let j=0;j<8;j++)box(x+19+j*7,146-5*(j%3),9,13+(j%4)*6,j%2?'#67ae68':'#336547')}
 box(0,0,960,80,wood);box(0,73,960,7,trim)
}
function plank({x,y,w,h}){box(x,y,w,h,ink);for(let b=0;b<h;b+=24){box(x+3,y+b+2,w-6,19,b?'#8c4941':'#c47547');box(x+5,y+b+4,w-10,3,'#eca169');for(let j=12;j<w;j+=80)box(x+j,y+b+10,4,4,'#5d3239')}box(x,y,w,5,'#ffdf9b')}
function grapes(x,y){box(x,y-18,4,10,ink);box(x+4,y-17,10,6,'#88e046');for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){let a=x-15+i*5+j*10,b=y-11+i*9;box(a,b,12,12,'#351444');box(a+2,b+2,8,8,'#ac47ef');box(a+3,b+2,4,3,'#ffeaff')}}
