// With `npx wrangler dev` running: node worker/test.cjs http://localhost:8787
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync(path.join(__dirname,'..','olive.js'),'utf8');
// Plays a scrappy random run with the same key handlers a player uses, until the lives run out.
function play(seed,retries=0){
 let s=seed*7919+1;const rnd=()=>(s=(s*1103515245+12345)%2147483648)/2147483648,pen=new Proxy({canvas:{addEventListener(){}}},{get:(o,k)=>k in o?o[k]:()=>{},set:()=>true}),w={rnd,retries,seed,document:{querySelector:()=>({getContext:()=>pen}),addEventListener(){}},navigator:{},requestAnimationFrame(){}};
 w.window=w;vm.createContext(w);vm.runInContext(code,w);
 return JSON.parse(vm.runInContext(`(()=>{let got;onRunEnd=(tape,result)=>got={tape,result};const down=code=>onkeydown({code,preventDefault(){}}),up=code=>onkeyup({code});
 for(let i=0;i<seed*13;i++)tick();if(seed%2)down('ArrowRight');down('Enter');up('Enter');
 for(let f=0;f<60000;f++){if(mode==='over'){if(!retries--)break;down('Enter');up('Enter')}
  if(rnd()<.05)rnd()<.85?down('ArrowRight'):up('ArrowRight');if(rnd()<.01){down('KeyA')}if(rnd()<.2)up('KeyA');if(rnd()<.06){down('Space');up('Space')}if(rnd()<.03){down('KeyX');up('KeyX')}if(rnd()<.002)onblur();tick()}
 return JSON.stringify(got)})()`,w))}
module.exports={play};
if(require.main===module)(async()=>{
 const at=process.argv[2]||'http://localhost:8787',{replay}=await import('./engine.js');
 const runs=[1,2,3,4,5,6,7,8,9,10,11,12].map(i=>play(i+Date.now()%5000,i%4===0?1:0)).filter(r=>r.result.score>0);assert(runs.length>=8);
 for(const r of runs){const got=replay(r.tape);assert.deepEqual([got.score,got.porch,got.won,got.ended],[r.result.score,r.result.porch,r.result.won,true])}
 console.log('ok  replay matches',runs.length,'real runs');
 let who=Date.now()%1e6;const post=async(body,ip='test-'+ ++who)=>{const r=await fetch(at+'/api/scores',{method:'POST',headers:{'Content-Type':'application/json','CF-Connecting-IP':ip},body:typeof body==='string'?body:JSON.stringify(body)});return {code:r.status,...await r.json()}};
 const entry=(r,name='AAA')=>({name,score:r.result.score,tape:r.tape}),[a,b]=runs;
 const first=await post(entry(a,'cat'));assert.equal(first.code,200);assert(first.rank>=1);console.log('ok  a real run is saved');
 assert.equal((await post(entry(a,'BOB'))).code,409);console.log('ok  the same run can’t be saved twice');
 const forged=[{...entry(b),score:999999},{...entry(b),tape:{...b.tape,n:b.tape.n-60}},{...entry(b),tape:{...b.tape,ev:b.tape.ev.slice(0,20)}},{...entry(b),tape:null},{...entry(b),tape:{...b.tape,ev:['x',1]}},{...entry(b),tape:{...b.tape,n:1e12}},{...entry(b),tape:{t:0,held:0,n:5,ev:[]},score:0}];
 for(const f of forged)assert.equal((await post(f)).code,422);console.log('ok ',forged.length,'forged or broken runs are refused');
 for(const name of ['','ABCD','<b>','A B','😀',null,'ass'])assert.equal((await post(entry(b,name))).code,400);assert.equal((await post('not json')).code,400);assert.equal((await post('x'.repeat(500000))).code,413);console.log('ok  bad initials, junk and oversized data are refused');
 for(const method of ['PUT','DELETE'])assert.equal((await fetch(at+'/api/scores',{method})).status,405);console.log('ok  there is no other way to change the board');
 const rest=await Promise.all(runs.slice(1).map((x,i)=>post(entry(x,'P'+i))));assert(rest.every(x=>x.code===200));assert.equal(new Set(rest.map(x=>x.run)).size,rest.length);console.log('ok ',rest.length,'saves at the same moment all land');
 const {scores}=await (await fetch(at+'/api/scores')).json();assert(scores.length<=10&&scores.every((s,i)=>!i||scores[i-1].score>=s.score));console.log('ok  the board lists the top ten, highest first');
 const codes=[];for(let i=0;i<10;i++)codes.push((await post(entry(a),'busy-'+who)).code);assert.equal(codes[9],429);console.log('ok  rapid-fire saves are slowed down');
})().catch(e=>{console.log('FAILED',e);process.exit(1)});
