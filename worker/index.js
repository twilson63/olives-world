// Serves the leaderboard. A run is saved only after the real game engine has replayed it and reached the same score.
import {DurableObject} from 'cloudflare:workers';
import {replay} from './engine.js';
const MAX_BODY=400000,MAX_TICKS=60*60*60,MAX_EVENTS=60000,KEEP=1000;
const RUDE=new Set('ASS CUM FUC FUK FUQ FAG NIG KKK SEX TIT DIK DIC COK COC CNT KNT JIZ PIS POO SHT SLT HOE WTF'.split(' '));
const headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
const reply=(status,data)=>Response.json(data,{status,headers}),fail=(status,error)=>({status,data:{error}});
const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
function valid(T){
 if(!T||typeof T!=='object'||!int(T.t,0,1e9)||!int(T.held,0,1023)||!int(T.n,1,MAX_TICKS)||!Array.isArray(T.ev)||T.ev.length%2||T.ev.length>MAX_EVENTS)return false;
 let total=0;for(let i=0;i<T.ev.length;i+=2){if(!int(T.ev[i],0,MAX_TICKS)||!int(T.ev[i+1],0,19))return false;total+=T.ev[i]}
 return total<=T.n}
// One object holds the whole board, so saves can never overwrite each other.
export class Leaderboard extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.hits=new Map();
  this.sql.exec('CREATE TABLE IF NOT EXISTS scores(run TEXT PRIMARY KEY,name TEXT NOT NULL,score INTEGER NOT NULL,porch INTEGER NOT NULL,won INTEGER NOT NULL,at TEXT NOT NULL)');
  this.sql.exec('CREATE INDEX IF NOT EXISTS best ON scores(score DESC,at)')}
 top(){return this.sql.exec('SELECT run,name,score,porch,won FROM scores ORDER BY score DESC,at LIMIT 10').toArray().map(s=>({...s,won:!!s.won}))}
 tooMany(ip){const now=Date.now(),recent=(this.hits.get(ip)||[]).filter(x=>now-x<60000);recent.push(now);if(this.hits.size>5000)this.hits.clear();this.hits.set(ip,recent);return recent.length>8}
 async submit(body,ip){
  if(this.tooMany(ip))return fail(429,'Too many tries. Wait a minute, then save again.');
  const name=body&&typeof body.name==='string'?body.name.toUpperCase():'';
  if(!/^[A-Z0-9]{1,3}$/.test(name))return fail(400,'Use one to three letters or numbers.');
  if(RUDE.has(name))return fail(400,'Please pick different initials.');
  const T=body.tape;let result;if(valid(T))try{result=replay(T)}catch(err){console.error('replay failed',err)}
  if(!result||!result.ended||!result.score||result.score!==body.score)return fail(422,'This run couldn’t be checked. Refresh the page to get the latest game.');
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([T.t,T.held,T.n,T.ev])));
  const run=[...new Uint8Array(hash)].slice(0,8).map(b=>b.toString(16).padStart(2,'0')).join('');
  if(this.sql.exec('SELECT 1 FROM scores WHERE run=?',run).toArray().length)return fail(409,'This run is already on the board.');
  const at=new Date().toISOString();this.sql.exec('INSERT INTO scores VALUES(?,?,?,?,?,?)',run,name,result.score,result.porch,result.won?1:0,at);
  const rank=this.sql.exec('SELECT COUNT(*) AS n FROM scores WHERE score>? OR (score=? AND at<=?)',result.score,result.score,at).one().n;
  this.sql.exec('DELETE FROM scores WHERE run IN (SELECT run FROM scores ORDER BY score DESC,at LIMIT -1 OFFSET ?)',KEEP);
  return {status:200,data:{scores:this.top(),run,rank}}}
}
export default{async fetch(request,env){
 if(new URL(request.url).pathname!=='/api/scores')return new Response('Not found',{status:404});
 if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
 try{
  const board=env.LEADERBOARD.get(env.LEADERBOARD.idFromName('main'));
  if(request.method==='GET')return reply(200,{scores:await board.top()});
  if(request.method!=='POST')return reply(405,{error:'Not allowed.'});
  if(+request.headers.get('Content-Length')>MAX_BODY)return reply(413,{error:'This run is too long to save.'});
  const text=await request.text();if(text.length>MAX_BODY)return reply(413,{error:'This run is too long to save.'});
  let body=null;try{body=JSON.parse(text)}catch{}
  const {status,data}=await board.submit(body,request.headers.get('CF-Connecting-IP')||'local');return reply(status,data);
 }catch(err){console.error(err);return reply(503,{error:'The leaderboard isn’t working right now. Try again soon.'})}
}};
