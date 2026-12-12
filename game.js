// A scarf-wearing cat shared by the intro, flight game and victory sequence.
const sprite=[
'  d       d  ',
'  dd     dd  ',
'  ddddddddd  ',
'  dddddddddd ',
'  ddddyd ddy ',
'  dddddddddd ',
'  ddddddddd  ',
'  orrrrrrr   ',
'  ddddddd    ',
' ddddddddd   ',
' ddddddddd   ',
'  dd   dd    ']
function catSprite(c,x,y,size,t,flying){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(size,size)
 const px=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(a,b,w,h)}
 let black=flying?'#060923':'#192048',phase=Math.sin(t*15)>0
 for(let j=0;j<sprite.length;j++)for(let i=0;i<sprite[j].length;i++){
  if(sprite[j][i]!==' ')px(i-.26,j-.26,1.52,1.52,j<7?'#9caeff':black)
 }
 for(let i=0;i<7;i++){px(2-i,9-Math.floor(i*.45+Math.sin(t*8+i*.6)),1,2,black)}
 for(let i=0;i<10;i++){px(2-i,6+Math.round(Math.sin(t*10+i*.68)),1,2,i===9?'#ffe16d':'#ff7039')}
 sprite.forEach((row,j)=>[...row].forEach((ch,i)=>{
  if(ch!==' ')px(i+(j===11?(phase?1:-1)*(i>5?-1:1):0),j,1,1,({d:black,y:'#ffd660',o:'#ffbb68',r:'#ff682c'})[ch])
 }))
 if(flying){
  px(-3,11,17,1,'#fff4c1');px(0,12,12,1,'#ff9557');px(14,10,2,1,'#ffe8af')
  px(-6,12,2,1,'#ffbe67');px(-10,12,phase?3:1,1,'#ff8d4a')
 }
 c.restore()
}
function star(c,x,y,r,color){
 c.fillStyle=color;x=Math.round(x);y=Math.round(y)
 c.fillRect(x-r,y-1,r*2+1,3);c.fillRect(x-1,y-r,3,r*2+1)
 c.fillRect(x-2,y-2,5,5);c.fillStyle='#fffad8';c.fillRect(x-1,y-1,3,3)
}
const game=(()=>{
 const box=document.querySelector('#arcade'),canvas=document.querySelector('#flight'),c=canvas.getContext('2d'),panel=box.querySelector('.gamepanel'),go=box.querySelector('#go'),pause=box.querySelector('#pause')
 let state='idle',hold=false,w,h,y,v,t,score,life,next,inv,objects,particles,best=0,frame,last,seed
 try{best=+localStorage.ridgeBest||0}catch{}
 function fit(){
  const ratio=canvas.clientWidth/canvas.clientHeight
  w=canvas.width=Math.round(Math.max(226,ratio*252));h=canvas.height=Math.round(w/ratio)
  if(!Number.isFinite(h))h=canvas.height=252
 }
 function reset(){t=score=inv=v=0;hold=false;y=h*.48;life=3;objects=[];particles=[];next=0;seed=8}
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function display(mode){
  state=mode;hold=false;pause.disabled=mode!=='run';panel.hidden=mode==='run'
  const wins=score>=12
  panel.querySelector('h3').textContent=({idle:'Ridge Rush',paused:'Flight paused',end:wins?'Stars aligned!':'Flight over'})[mode]||''
  panel.querySelector('p').textContent=mode==='idle'?'Collect 12 stars in a minute. Dodge the storm clouds. Hold Space or touch the sky to climb. Release to glide.'+(best?' Best '+best+'/12.':''):mode==='paused'?'You have '+score+' of 12 stars.':'Stars '+score+'/12 · Best '+best+'/12'
  go.textContent=mode==='idle'?'Start flight':mode==='paused'?'Resume':'Fly again'
  if(mode!=='run')go.focus({preventScroll:true})
 }
 function start(){if(state!=='paused')reset();display('run');last=performance.now();music.fx(78)}
 function finish(){
  best=Math.max(best,score);try{localStorage.ridgeBest=best}catch{}
  display('end');music.fx(score===12?90:46)
 }
 function update(dt){
  t+=dt;inv-=dt;next-=dt
  v=Math.max(-h*.73,Math.min(h*.73,v+(hold?-1:1)*dt*h*1.94))
  y+=v*dt
  if(y<14||y>h-16){y=Math.max(14,Math.min(h-16,y));v=0}
  let speed=(w*.245+34)*(1+score*.036),x=w*.18
  if(next<=0){
   let sy=h*(.24+rand()*.53)
   objects.push({x:w+18,y:sy})
   if(t>1.4)objects.push({x:w+18,y:sy+(sy>h*.5?-1:1)*h*.235,bad:true})
   next=Math.max(.99,1.5-score*.044)
  }
  for(const o of objects){
   o.x-=dt*speed
   if(Math.hypot(o.x-x,o.y-y)<(o.bad?18:22)){
    o.hit=true
    if(o.bad&&inv<=0){life--;inv=1.2;music.fx(42)}
    if(!o.bad){score++;music.fx(69+[0,2,4,7,9,12][(score-1)%6])}
    for(let i=0;i<10;i++)particles.push({x:o.x,y:o.y,vx:Math.cos(i*2.4)*45,vy:Math.sin(i*2.4)*45,l:.51,bad:o.bad})
   }
  }
  objects=objects.filter(o=>o.x>-34&&!o.hit)
  for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt}
  particles=particles.filter(p=>p.l>0)
  if(!life||score>=12||t>=60)finish()
 }
 function paint(){
  let sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#09154b');sky.addColorStop(.57,'#5957b2');sky.addColorStop(.86,'#ff9988');sky.addColorStop(1,'#ffcc82')
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  for(let i=0;i<72;i++){c.fillStyle='#fffbcd';c.fillRect((i*237.4+w*10-t*3%w)%w,i*i*33.456%(h*.73),1,1)}
  c.fillStyle='#ffda99';c.beginPath();c.arc(w*.77,h*.71,h*.096,0,Math.PI*2);c.fill()
  for(let n=0;n<3;n++){
   c.fillStyle=['#5351a6','#272f72','#101945'][n]
   for(let i=0;i<w;i+=2){
    let a=(i+t*(12+14*n)+n*114)
    let top=h*(.79+.08*n+.046*Math.sin(a/42)+.03*Math.sin(a/18)+.016*Math.sin(a/4))
    c.fillRect(i,Math.round(top),2,h)
   }
  }
  if(state!=='run'){if(h>260)catSprite(c,Math.round(w/2-10),h*.82,2,0,true);return}
  for(let o of objects){
   if(!o.bad){star(c,o.x,o.y,7,'#ffbf39');continue}
   let x=Math.round(o.x),b=Math.round(o.y)
   c.fillStyle='#312652';c.fillRect(x-14,b-5,28,9);c.fillRect(x-9,b-10,15,6);c.fillRect(x+4,b-7,7,4)
   c.fillStyle='#d190cf';c.fillRect(x-8,b-11,14,2);c.fillRect(x-14,b-6,6,2)
   c.fillStyle='#ffac5d';c.fillRect(x-4,b+4,6,4);c.fillRect(x-1,b+7,5,3);c.fillRect(x-2,b+10,3,3)
  }
  for(let p of particles){c.fillStyle=p.bad?'#ff805a':'#ffefac';c.fillRect(p.x,p.y,2,2)}
  if(inv<0||Math.floor(inv*10)%2)catSprite(c,w*.18-10,y-12,2,t,true)
  c.fillStyle='#fff9da';c.font='12px DM, monospace';c.fillText(score+' / 12',24,20);star(c,12,16,5,'#ffba40')
  c.fillText(Math.max(0,Math.ceil(60-t))+'s',w*.5-10,20)
  for(let i=0;i<life;i++){
   c.fillStyle='#ff7968';let x=w-18-i*16
   c.fillRect(x-5,12,4,3);c.fillRect(x+1,12,4,3);for(let j=0;j<5;j++)c.fillRect(x-5+j,15+j,10-j*2,1)
  }
 }
 function loop(time){
  if(!box.open)return
  if(state==='run'){update(Math.min((time-last)/1000,.04));paint()}
  last=time;frame=requestAnimationFrame(loop)
 }
 function togglePause(){if(state==='run')display('paused');else if(state==='paused')start()}
 go.onclick=start;pause.onclick=togglePause
 canvas.onpointerdown=e=>{if(state==='run'){canvas.setPointerCapture(e.pointerId);hold=true}}
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>hold=false
 document.addEventListener('keyup',e=>{if(e.code==='Space'||e.key==='ArrowUp')hold=false})
 document.addEventListener('keydown',e=>{
  if(!box.open)return
  if(e.code==='Space'||e.key==='ArrowUp'){
   if(state!=='run'&&document.activeElement!==go)return
   e.preventDefault()
   if(!e.repeat&&state!=='run')start()
   if(state==='run')hold=true
  }
  if(!e.repeat&&e.key.toLowerCase()==='p')togglePause()
 })
 window.addEventListener('blur',()=>{if(box.open&&state==='run')display('paused')})
 window.addEventListener('resize',()=>{if(!box.open)return;let W=w,H=h;fit();y*=h/H;objects.forEach(o=>{o.x*=w/W;o.y*=h/H});if(state==='run')display('paused');paint()})
 box.onclose=()=>{cancelAnimationFrame(frame);hold=false}
 return ()=>{box.showModal();fit();reset();display('idle');paint();last=performance.now();frame=requestAnimationFrame(loop)}
})()
