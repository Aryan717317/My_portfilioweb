// Draw actual pixels in the same scale as the music intro and game.
const curtain=$('#crossing'),ctx2=curtain.getContext('2d')
let crossing=0
function travel(dest,record=true){
 const el=document.getElementById(dest)
 if(!el||!ids.includes(dest))return
 menu()
 cancelAnimationFrame(crossing)
 const target=el.getBoundingClientRect().top
 const go=()=>{
  if(record&&location.hash!=='#'+dest)history.pushState(null,'','#'+dest)
  el.scrollIntoView({behavior:'instant',block:'start'})
  el.setAttribute('tabindex','-1')
  el.focus({preventScroll:true})
  track();parallax()
 }
 if(paused||reduce.matches||Math.abs(target)<30){curtain.hidden=true;go();return}
 const start=performance.now(),w=curtain.width=Math.ceil(innerWidth/4),h=curtain.height=Math.ceil(innerHeight/4)
 const sign=target>0?1:-1
 curtain.hidden=false
 let moved=false
 const fill=ctx2.createLinearGradient(0,0,0,h)
 fill.addColorStop(0,'#090c32');fill.addColorStop(1,body.classList.contains('night')?'#10435e':'#373074')
 function sweep(now){
  const p=Math.min(1,(now-start)/860),enter=p<.5
  if(!enter&&!moved){go();moved=true;music.fx(67+ids.indexOf(dest)*2)}
  const t=enter?2*p:2*(p-.5)
  const a=t*t*(3-2*t)
  ctx2.clearRect(0,0,w,h)
  ctx2.save()
  if(sign===-1){ctx2.translate(0,h);ctx2.scale(1,-1)}
  // Each successive range hides the previous one. Swap sections while fully opaque.
  for(let l=0;l<3;l++){
   ctx2.fillStyle=l===2?fill:l?'#605da4':body.classList.contains('night')?'#8af6dd':'#ffae6c'
   for(let x=0;x<w;x+=2){
    const profile=Math.sin(x*.054+l)*.039+Math.sin(x*.104+l)*.019+Math.sin(x*2)*.009
    const top=Math.floor(h*((enter?1.1:.105)-a*1.28+profile+(l-1)*.036*(enter?1:-1)))
    if(enter)ctx2.fillRect(x,top,2,2*h)
    else ctx2.fillRect(x,0,2,Math.max(0,top+h))
   }
  }
  ctx2.restore()
  ctx2.globalAlpha=Math.max(0,Math.min(1,(p-.24)*8,(.76-p)*8))
  for(let n=0;n<46;n++){
   ctx2.fillStyle='#9bb5ed';ctx2.fillRect(Math.floor((n*137+w-p*25)%w),Math.floor(n*n*17.33%h),1,1)
  }
  catSprite(ctx2,w*(.05+.90*p)-6,h*.5-8+Math.sin(p*15)*2,1,p,true)
  ctx2.globalAlpha=1
  if(p<1)crossing=requestAnimationFrame(sweep)
  else{curtain.hidden=true}
 }
 crossing=requestAnimationFrame(sweep)
}
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href^="#"]')
 if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!ids.includes(link.hash.slice(1)))return
 e.preventDefault();travel(link.hash.slice(1))
})
if('scrollRestoration' in history)history.scrollRestoration='manual'
window.addEventListener('popstate',()=>travel(location.hash.slice(1)||'home',false))
function forest(){
 all('.woods canvas').forEach((el,i)=>{
  const w=el.width=Math.ceil(innerWidth/3),h=el.height=60,c=el.getContext('2d')
  c.fillStyle=i?getComputedStyle(body).getPropertyValue('--ink').trim():body.classList.contains('night')?'#123155':'#1c265f'
  for(let x=0;x<w;x+=2){
   const base=Math.floor(34+11*Math.sin(x/41+i)+6*Math.cos(x/16+3*i))
   c.fillRect(x,base,2,h)
   let height=Math.round(7+13*Math.abs(Math.sin(x*3.97)))
   if(x%6===0){
    for(let y=0;y<height;y++){
     const dx=Math.floor(y*.25-(y%5===0?.5:0))
     c.fillRect(x-dx,base-height+y,dx*2+1,2)
    }
   }
  }
 })
}
const pages=all('.page,footer'),woods=all('.woods canvas')
function parallax(){
 const v=innerHeight,y=scrollY
 $('header').classList.toggle('dock',y>54)
 const cut=Math.min(1,y/(v*.68))
 const still=paused||reduce.matches
 woods.forEach((el,i)=>el.style.transform='translateY(-'+(still?0:cut*(i?48:100))+'px)')
 $('.woods').style.opacity=still?0:Math.min(1,cut*3.5)
 $('.hud').style.opacity=still||$('.hud').matches(':focus-within')?1:Math.max(0,1-y/110)
 $('.world').style.translate=still?'none':'0 '+Math.round(Math.min(y,v)*.165)+'px'
 $('.hud').style.visibility=(!still&&y>120&&!$('.hud').matches(':focus-within'))?'hidden':'visible'
 for(const p of pages){
  const b=p.getBoundingClientRect()
  const reveal=still?1:Math.min(1,Math.max(0,(v-b.top)/(v*.32)))
  p.style.setProperty('--in',reveal)
 }
}
let pending=false
addEventListener('scroll',()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;parallax()})},{passive:true})
addEventListener('resize',()=>{forest();parallax()})
$('#sky').addEventListener('click',forest)
$('.hud').addEventListener('focusin',parallax)
$('#motion').addEventListener('click',parallax)
reduce.addEventListener('change',parallax)
forest();parallax();track()
function group(selector,fn){
 const list=all(selector)
 list.forEach(b=>b.addEventListener('click',()=>{
  list.forEach(other=>other.setAttribute('aria-pressed',String(other===b)))
  fn(b)
 }))
}
group('[data-filter]',b=>{
 all('#directory button').forEach(el=>el.hidden=b.dataset.filter!=='all'&&el.dataset.tags!==b.dataset.filter)
 parallax()
})
const kit=[
 ['PyTorch · LangGraph · ChromaDB','I use PyTorch for sequence models and LangGraph to control when an assistant should retrieve more evidence. PaperTrail keeps its document embeddings in ChromaDB.'],
 ['Python · FastAPI · PostgreSQL','I build Python APIs for document ingestion and retrieval. In checkout flows, I verify payment signatures and handle repeated status updates.'],
 ['Docker · Kafka · Kubernetes','My coding agent uses isolated test runs. In Foresight, Kafka transports telemetry and Kubernetes handles workload changes.']
]
function equipment(b){
 let [tools,story]=kit[b.dataset.kit]
 $('#kitinfo').innerHTML='<small>'+tools+'</small><p>'+story+'</p>'
}
group('[data-kit]',equipment);equipment($('[data-kit]'))
$('#write').onclick=()=>{$('#note').showModal();$('#words').focus()}
$('#letterform').onsubmit=e=>{
 e.preventDefault()
 const msg=$('#words').value.trim()
 if(!msg)return $('#words').focus()
 location.href='mailto:ar22073yan@gmail.com?subject=Hello%20from%20Signal%20Ridge&body='+encodeURIComponent(msg)
}
// Fixed fictional trails. Distances are edge weights, independent of drawing scale.
const stops=[['Camp',53,267],['Pines',127,165],['Pass',151,69],['Tower',327,151],['Lake',373,277],['Summit',414,54]]
const edges=[[0,1,2],[0,2,8],[1,2,3],[1,3,2],[2,5,5],[2,3,6],[3,5,3],[3,4,2],[0,4,9]]
const bridge=3
let end=5
function shortest(dest,closed){
 const dist=stops.map(()=>Infinity),prior=[],seen=new Set()
 dist[0]=0
 while(seen.size<stops.length){
  let a=-1
  for(let n=0;n<dist.length;n++)if(!seen.has(n)&&(a===-1||dist[n]<dist[a]))a=n
  if(a===dest||dist[a]===Infinity)break
  seen.add(a)
  edges.forEach(([u,v,cost],k)=>{
   if((closed&&k===bridge)||(u!==a&&v!==a))return
   const n=u===a?v:u
   if(dist[n]>dist[a]+cost){dist[n]=dist[a]+cost;prior[n]=a}
  })
 }
 const path=[]
 for(let n=dest;n!==undefined;n=prior[n])path.unshift(n)
 return {dist:dist[dest],path}
}
const svgNode=(parent,name,attrs,txt)=>{
 const el=document.createElementNS('http://www.w3.org/2000/svg',name)
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
 if(txt!==undefined)el.textContent=txt
 parent.append(el);return el
}
for(let [x,y] of [[17,55],[41,46],[25,31],[354,206],[384,206],[398,191],[423,202],[410,213],[157,214],[140,212],[149,200],[170,198],[288,287],[302,299],[275,304],[31,171],[14,183]])svgNode($('#terrain'),'use',{href:'#pine',x,y})
for(let [x,y] of [[287,3],[321,19],[65,1],[405,286]])svgNode($('#terrain'),'use',{href:'#peak',x,y})
function plotRoute(){
 let closed=$('#bridge').checked,{path,dist}=shortest(end,closed)
 let roads=$('#roads'),markers=$('#markers')
 roads.replaceChildren();markers.replaceChildren()
 const points=path.map(n=>stops[n].slice(1).join(',')).join(' ')
 edges.forEach(([a,b,d],i)=>{
  const [,x,y]=stops[a],[,X,Y]=stops[b],blocked=closed&&i===bridge
  svgNode(roads,'line',{x1:x,y1:y,x2:X,y2:Y,stroke:blocked?'#ff846c':'#7786a5','stroke-width':3,'stroke-dasharray':blocked?'4 8':'6 5'})
  svgNode(markers,'text',{x:(x+X)/2,y:(y+Y)/2+5,class:blocked?'blocked':'weight'},blocked?'×':d)
 })
 svgNode(roads,'polyline',{points,class:'trail',pathLength:1})
 stops.forEach(([name,x,y],n)=>{
  svgNode(markers,'circle',{cx:x,cy:y,r:9,fill:path.includes(n)?'var(--accent)':'#879bd2',stroke:'#111d3c','stroke-width':4})
  svgNode(markers,'text',{x:x+([0,-31,-14,-16,0,8][n]),y:y+([28,-18,-17,-18,28,-18][n]),class:n===end?'destination':''},name)
 })
 $('#km').textContent=dist+' km'
 $('#route').textContent=path.map(n=>stops[n][0]).join(' · ')
 $('#map').setAttribute('aria-label','Shortest route from camp, '+dist+' kilometres via '+path.slice(1).map(n=>stops[n][0]).join(', ')+'. Bridge '+(closed?'closed':'open')+'.')
}
group('[data-stop]',b=>{end=Number(b.dataset.stop);plotRoute();music.fx(76)})
$('#bridge').onchange=()=>{plotRoute();music.fx($('#bridge').checked?57:71)}
plotRoute()
