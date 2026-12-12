// Project viewer. Keep swipe, keyboard and index navigation on the same selection.
const work=all('.project')
let selectedWork=0
function showWork(n){
 const next=(n+work.length)%work.length
 const dir=n<selectedWork?-1:1
 const hadFocus=work[selectedWork]===document.activeElement
 selectedWork=next
 work.forEach((item,i)=>{item.hidden=i!==next})
 all('#slices button').forEach((b,i)=>b.setAttribute('aria-pressed',i===next))
 const active=work[next]
 active.style.setProperty('--dir',dir)
 if(hadFocus)active.focus({preventScroll:true})
 music.fx(67+[0,2,4,5,7,9][next])
}
work.forEach((el,i)=>{
 const title=el.querySelector('strong').textContent
 const seg=document.createElement('button')
 seg.setAttribute('aria-label','Show '+title);seg.title=title
 seg.setAttribute('aria-pressed',i===0)
 seg.onclick=()=>showWork(i)
 $('#slices').append(seg)
 const jump=document.createElement('button')
 jump.dataset.tags=el.dataset.tags
 jump.textContent=title
 jump.onclick=()=>{
  $('#workIndex').close()
  showWork(i);el.focus({preventScroll:true})
 }
 $('#directory').append(jump)
})
$('#prevWork').onclick=()=>showWork(selectedWork-1)
$('#nextWork').onclick=()=>showWork(selectedWork+1)
$('#indexBtn').onclick=()=>$('#workIndex').showModal()
function swipe(el,move){
 let start=null,suppress=false
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return
  start=[e.clientX,e.clientY];suppress=false
  if(e.target.hasPointerCapture(e.pointerId)===false)e.target.setPointerCapture(e.pointerId)
 })
 el.addEventListener('pointercancel',()=>start=null)
 el.addEventListener('pointerup',e=>{
  if(!start||!e.isPrimary)return
  let dx=e.clientX-start[0],dy=e.clientY-start[1];start=null
  if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.35){
   suppress=true;move(dx>0?-1:1)
  }
 })
 el.addEventListener('click',e=>{
  if(suppress&&e.detail){suppress=false;e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
swipe($('.projects'),direction=>showWork(selectedWork+direction))
const stations=[
 ['Riyadh Furniture Factory','Software Developer Intern','Jun – Aug 2025','I added feedback and analytics to a Next.js catalogue. In the two months after launch, the team recorded about 20% fewer support tickets.',
  'journey-riyadh.webp','A furniture catalogue in a showroom overlooking the Riyadh skyline.'],
 ['Konect U','AI/ML Intern','Dec 2025 – Mar 2026','I built a search pipeline for roughly 100,000 documents. Combining graph retrieval and vector search helped me trace each answer to a source passage.',
  'journey-konect.webp','A magnifying glass and connected documents above a laptop in a library.'],
 ['Chandigarh University','B.E. (Honours)','Class of 2026','I studied Computer Science and Engineering with a specialization in AI and machine learning. I graduated with a CGPA of 8.50/10.',
  'journey-graduation.webp','A graduate tossing a mortarboard above the university lawn.'],
 ['TSSIND Industries','Software Engineer Intern','Jul – Oct 2026','I integrated Razorpay and handled delayed payment confirmations. Webhooks let the backend update an order even after a customer left checkout.',
  'journey-tssind.webp','A phone showing a successful payment beside a laptop and parcels.']
]
let currentStop=3
function stationAt(n,init=false){
 currentStop=(n+stations.length)%stations.length
 const [company,title,date,words,image,description]=stations[currentStop]
 const scene=$('.journeyScene .train')
 scene.style.backgroundImage='url("'+image+'")'
 scene.setAttribute('aria-description',description)
 $('.rail').style.setProperty('--stop',currentStop)
 all('[data-stop-id]').forEach((el,i)=>el.setAttribute('aria-pressed',currentStop===i))
 $('#stopDetails').innerHTML='<h3>'+company+'</h3><small>'+title+'<span>'+date+'</span></small><p>'+words+'</p>'
 if(!init){
  music.fx([60,64,67,72][currentStop])
  if(!paused&&!reduce.matches){
   $('#stopDetails').animate([{opacity:.12,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:380,easing:'ease-out'})
   $('.train span').animate([{opacity:1,translate:'0'},{opacity:0,translate:'100%'}],{duration:680,easing:'ease-out'})
  }
 }
}
stationAt(3,true)
// Warm the other scenes only when the timeline is near the viewport.
new IntersectionObserver(([entry],observer)=>{
 if(!entry.isIntersecting)return
 observer.disconnect()
 stations.forEach(([,,,,image],i)=>{
  if(i!==currentStop)new Image().src=image
 })
},{rootMargin:'400px'}).observe($('#journey'))
all('[data-stop-id]').forEach((el,i)=>el.onclick=()=>stationAt(i))
$('.train').onclick=()=>stationAt(currentStop+1)
swipe($('.journeyScene'),d=>stationAt(currentStop+d))
document.addEventListener('keydown',e=>{
 if(!boot.hidden||$('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
 let dir=e.key==='ArrowRight'?1:-1
 if(section==='projects'){e.preventDefault();showWork(selectedWork+dir)}
 if(section==='journey'){
  e.preventDefault();stationAt(currentStop+dir)
  if(e.target.closest('.rail'))all('[data-stop-id]')[currentStop].focus({preventScroll:true})
 }
})

// Five points draw the ridge silhouette. The constellation can also be played with S.
const constellation=$('#starscape'),tips=$('#skyTip')
const peaks=[[2,85],[26,22],[48,62],[74,6],[98,84]]
let found=new Set(),hintTimer,delay
function message(text,duration=3500){
 clearTimeout(hintTimer)
 tips.textContent=text
 tips.classList.toggle('lit',!!text)
 hintTimer=setTimeout(()=>{tips.classList.remove('lit')},duration)
}
function clearStars(){
 found.clear()
 constellation.querySelector('svg').replaceChildren()
 all('.point').forEach(b=>b.setAttribute('aria-pressed','false'))
}
function replayStars(){
 if(!body.classList.contains('night'))$('#sky').click()
 if(!reduce.matches&&!paused)shower=clock+8
 message(paused||reduce.matches?'Signal Ridge · Night sky unlocked':'Signal Ridge · Meteor shower unlocked!',4600)
 ;[69,73,76,81].forEach((note,i)=>setTimeout(()=>music.fx(note),i*110))
}
function connectStar(i){
 if(found.size===peaks.length){clearStars();clearTimeout(delay)}
 if(found.has(i))return
 found.add(i);all('.point')[i].setAttribute('aria-pressed','true')
 music.fx([64,67,69,73,76][found.size-1])
 for(const j of [i-1,i+1]){
  if(!found.has(j))continue
  svgNode(constellation.querySelector('svg'),'line',{x1:peaks[j][0],y1:peaks[j][1],x2:peaks[i][0],y2:peaks[i][1],pathLength:'1'})
 }
 if(found.size===5){
  replayStars()
  delay=setTimeout(clearStars,9200)
 }else message('Find the glowing stars · '+found.size+' / 5')
}
peaks.forEach(([x,y],i)=>{
 const b=document.createElement('button')
 b.className='point';b.style.left=x+'%';b.style.top=y+'%'
 b.setAttribute('aria-label','Connect ridge star '+(i+1)+' of 5')
 b.setAttribute('aria-pressed','false')
 b.style.setProperty('--wait',-i*.47+'s')
 b.onclick=()=>connectStar(i)
 const hint=()=>{if(!found.size)message('Connect the five stars',2100)}
 b.onfocus=b.onmouseenter=hint
 constellation.append(b)
})
function findStar(){
 if(section!=='home'||scrollY>60){travel('home');setTimeout(()=>{if(scrollY<60)findStar()},920);return}
 const remaining=peaks.findIndex((_,i)=>!found.has(i))
 if(remaining<0)replayStars()
 else connectStar(remaining)
}

// The dial controls the tempo, voice and chord pattern of the local soundtrack.
const radio=$('#radio'),dial=$('#frequency'),scope=$('#scope').getContext('2d')
const band=[
 [920,'Sunset line','Soft keys over the valley. Try 96.8 for a slower pace.'],
 [968,'Midnight relay','Slow, low notes over a soft bass line.'],
 [1034,'Summit sprint','A faster, syncopated pulse from the arcade.'],
 [1077,'Lost signal','Secret station found. Outside the radio, connect five bright stars in the sky for a meteor shower.']
]
let tuned=0,scopeFrame,lastStation=0
function tune(user){
 const value=Number(dial.value)
 let closest=0
 band.forEach(([f],i)=>{if(Math.abs(value-f)<Math.abs(value-band[closest][0]))closest=i})
 const error=Math.abs(value-band[closest][0])
 tuned=error<=6?closest:-1
 const hz=(value/10).toFixed(1)
 $('#station').value=hz+' MHz'
 $('#channelTitle').textContent=tuned<0?'Scanning…':band[tuned][1]
 $('#broadcast').textContent=tuned<0?(value>1040?'A faint signal near 107.7 MHz…':'Slide toward '+(band[closest][0]/10).toFixed(1)+' MHz to lock on.'):band[tuned][2]
 dial.setAttribute('aria-valuetext',hz+' megahertz, '+$('#channelTitle').textContent)
 all('[data-freq]').forEach(b=>b.setAttribute('aria-pressed',tuned>=0&&Number(b.dataset.freq)===band[tuned][0]))
 if(tuned>=0)lastStation=tuned
 if(user){music.tune(tuned);music.play()}
 drawScope()
}
function drawScope(){
 cancelAnimationFrame(scopeFrame)
 if(!radio.open)return
 const spectrum=music.spectrum()
 const playing=music.enabled()
 scope.clearRect(0,0,410,56)
 for(let x=0;x<410;x+=5){
  const a=playing?spectrum[Math.floor(x/5)]/255:0
  let h=tuned<0?1+Math.abs(Math.sin(x*31))*3:1+Math.round(a*25)
  scope.fillStyle=tuned<0?'#778fb3':'#78f4ce'
  scope.fillRect(x,28-h,3,2*h)
 }
 if(playing&&!paused&&!reduce.matches)scopeFrame=requestAnimationFrame(drawScope)
}
function audioState(){
 $('#receiver').classList.toggle('playing',music.enabled())
 drawScope()
}
$('#receiver').onclick=()=>radio.showModal()
dial.oninput=()=>tune(true)
all('[data-freq]').forEach(b=>b.onclick=()=>{dial.value=b.dataset.freq;tune(true)})
$('#volume').oninput=e=>music.level(Number(e.target.value)/100)
radio.onclose=()=>{
 cancelAnimationFrame(scopeFrame)
 if(tuned<0){
  dial.value=band[lastStation][0]
  tune(false);music.tune(lastStation)
 }
}
new MutationObserver(()=>{if(radio.open)drawScope()}).observe(radio,{attributes:true,attributeFilter:['open']})
document.addEventListener('mixupdate',audioState)
tune(false)
