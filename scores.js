// Shared leaderboard. The game only sends a run to the score server; the server replays it and does the saving.
{const api=document.querySelector('meta[name=score-api]').content,panel=document.querySelector('#scores'),opener=document.querySelector('#hiscores');
const el=(tag,text='',props={})=>Object.assign(document.createElement(tag),{textContent:text},props);
const where=s=>s.won?'All nine porches!':'Porch '+s.porch;
function show(...parts){const card=el('div');card.setAttribute('role','dialog');card.append(...parts);panel.replaceChildren(card);panel.hidden=false}
function close(){panel.hidden=true;panel.replaceChildren();document.activeElement?.blur()}
async function call(options){
 let r;try{r=await fetch(api,options)}catch{throw Error('Can’t reach the leaderboard. Check your connection and try again.')}
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'The leaderboard isn’t working right now. Try again soon.');return d}
function board(d,mine){
 const list=el('ol'),done=el('button','CLOSE',{className:'go',onclick:close}),row=el('div','',{className:'row'});
 d.scores.forEach((s,i)=>{const li=el('li','',{className:s.run===mine?'me':''});li.append(el('span',i+1),el('span',s.name),el('span',where(s)),el('span',s.score));list.append(li)});
 row.append(done);const note=d.rank>d.scores.length?'You’re number '+d.rank+'.':d.scores.length?'':'No scores yet. Be the first!';
 show(el('h2','HIGH SCORES'),list,el('small',note),row);done.focus()}
function ask(tape,result){
 const input=el('input','',{maxLength:3,autocomplete:'off',spellcheck:false,id:'initials',required:true}),save=el('button','SAVE SCORE',{className:'go'}),skip=el('button','NO THANKS',{type:'button',onclick:close});
 input.setAttribute('autocapitalize','characters');input.oninput=()=>{input.value=input.value.toUpperCase().replace(/[^A-Z0-9]/g,'')};
 const status=el('p');status.setAttribute('role','status');const form=el('form'),row=el('div','',{className:'row'});row.append(save,skip);
 form.append(el('label','ENTER YOUR INITIALS',{htmlFor:'initials'}),input,row,status);
 form.onsubmit=async e=>{e.preventDefault();save.disabled=true;status.textContent='Checking your run...';
  try{const d=await call({method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:input.value,score:result.score,tape})});if(!panel.hidden)board(d,d.run)}
  catch(err){status.textContent=err.message;save.disabled=false}};
 show(el('h2','YOUR SCORE'),el('output',result.score),el('small',where(result)),form);if(matchMedia('(pointer:fine)').matches)input.focus()}
if(api){
 onRunEnd=(tape,result)=>{if(result.score)setTimeout(()=>{if(['over','win'].includes(mode)&&panel.hidden)ask(tape,result)},1100)};
 opener.onclick=async()=>{show(el('h2','HIGH SCORES'),el('small','Loading...'));
  try{const d=await call();if(!panel.hidden)board(d)}catch(err){const b=el('button','CLOSE',{className:'go',onclick:close});show(el('h2','HIGH SCORES'),el('small',err.message),b);b.focus()}};
 setInterval(()=>{opener.hidden=!panel.hidden||!['title','over','win'].includes(mode)},200);
 // While the panel is open its keys are for typing, not for playing.
 addEventListener('keydown',e=>{if(panel.hidden)return;if(e.code==='Escape')close();if(!panel.contains(e.target)){e.stopImmediatePropagation();e.preventDefault()}},true);
 panel.addEventListener('keydown',e=>e.stopPropagation());
 opener.addEventListener('keydown',e=>e.stopPropagation());
}}
