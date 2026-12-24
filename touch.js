const held=new Map();
function release(e){const b=held.get(e.pointerId);if(!b)return;held.delete(e.pointerId);if(![...held.values()].includes(b)){b.classList.remove('down');onkeyup({code:b.dataset.key})}}
for(const b of document.querySelectorAll('nav button')){
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b);b.classList.add('down');let code=b.dataset.key;onkeydown({code:code==='Space'&&mode!=='run'?'Enter':code,preventDefault(){}});document.querySelector('#audio').textContent=mute?'×':'♫'};
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;
}
addEventListener('blur',()=>{for(const pointerId of held.keys())release({pointerId})});
// Block browser gestures, leaving simultaneous pointer input intact.
for(const event of ['gesturestart','gesturechange','dblclick','touchmove','touchend']){
 document.addEventListener(event,e=>{if(e.cancelable&&!e.target.closest?.('#scores,#hiscores'))e.preventDefault()},{passive:false});
}
