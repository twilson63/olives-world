import os,re
r=lambda f:open(f,encoding='utf-8').read()
def w(f,s):
    os.makedirs(os.path.dirname(f) or '.',exist_ok=True)
    open(f,'w',encoding='utf-8').write(s)
h=r('index.html')
h=re.sub(r'<link rel=stylesheet href=([\w.]+)[^>]*>',lambda m:'<style>'+r(m[1])+'</style>',h)
h=re.sub(r'<script src=([\w.]+)[^>]*></script>',lambda m:'<script>'+r(m[1])+'</script>',h)
w('olives-world.html',h)
# For Cloudflare: the page it serves, and the game engine wrapped so the score checker can replay runs.
w('public/index.html',re.sub(r'(<meta name=score-api content=")[^"]*',r'\1/api/scores',h))
w('worker/engine.js','''// Built from olive.js by build.py. Do not edit.
export function replay(T){
const pen=new Proxy({canvas:{addEventListener(){}}},{get:(o,k)=>k in o?o[k]:()=>{},set:()=>true}),window={},navigator={},requestAnimationFrame=()=>{},document={querySelector:()=>({getContext:()=>pen}),addEventListener(){}};
let onkeydown,onkeyup,onblur;
'''+r('olive.js')+'''
const ev=T.ev;for(let i=0;i<CODES.length;i++)if(T.held>>i&1)K[CODES[i]]=1;
t=T.t;start();let i=0,at=0;
for(let f=0;f<T.n;f++){for(;i<ev.length&&at+ev[i]<=f;i+=2){at+=ev[i];const code=CODES[ev[i+1]>>1];if(ev[i+1]&1)onkeydown({code,preventDefault(){}});else onkeyup({code})}tick()}
return {score:points,porch:L+1,won:mode==='win',ended:mode==='win'||mode==='over'}}
''')
