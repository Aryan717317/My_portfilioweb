const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q))
const body=document.body,boot=$('#boot'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const c=$('#trail').getContext('2d'),sky=$('#air').getContext('2d')
let introFrame=0,animFrame=0,visible=true,paused=reduce.matches,ow=0,oh=0,clock=0,prev=0,ready=false
let shower=0
let stars=Array.from({length:110},()=>[Math.random(),Math.random(),Math.random()])
let sparks=[],cursorX=0,cursorY=0
const assets=[...all('.scene').slice(0,1).map(i=>i.decode()),document.fonts.load('1em Ridge'),document.fonts.load('1em DM')]
Promise.allSettled(assets).then(()=>ready=true)
function resize(){
 ow=sky.canvas.width=Math.round($('#home').offsetWidth/2);oh=sky.canvas.height=Math.round($('#home').offsetHeight/2)
 c.canvas.width=Math.round(innerWidth/2);c.canvas.height=Math.round(innerHeight/2)
}
window.addEventListener('resize',resize);resize()
function endIntro(skip){
 cancelAnimationFrame(introFrame)
 if(boot.hidden)return
 try{sessionStorage.arrived=1}catch{}
 function done(){
  boot.hidden=true;body.classList.remove('intro')
  if(document.activeElement===document.body)window.scrollTo(0,0)
 }
 if(skip||reduce.matches){done();return}
 body.classList.add('reveal')
 let start=performance.now()
 function wipe(now){
  let progress=Math.min(1,(now-start)/700)
  const edge=100-140*(1-(1-progress)**2)
  let points=['0% 0%','100% 0%']
  for(let i=49;i>=0;i--){
   let y=Math.max(0,edge+Math.abs(Math.sin(i*.24))*13+Math.sin(i*6.4)*7+Math.sin(i*1.3)*3+8)
   points.push((i+1)*2+'% '+y+'%',i*2+'% '+y+'%')
  }
  boot.style.clipPath='polygon('+points.join(',')+')'
  if(progress<1)introFrame=requestAnimationFrame(wipe);else done()
 }
 introFrame=requestAnimationFrame(wipe)
}
// Keep the Hindi conjunct and vowel sign together on both typing and deletion.
const greetings=[
 {lang:'en',letters:[...'Hello']},
 {lang:'hi',letters:['न','म','स्ते']},
 {lang:'ar',letters:[...'مرحبا']}
]
const greetingSeconds=.9
function typeGreeting(elapsed){
 const index=Math.min(Math.floor(elapsed/greetingSeconds),greetings.length-1)
 const {lang,letters}=greetings[index]
 const age=elapsed-index*greetingSeconds
 const node=$('#greeting')
 if(!node)return
 if(node.lang!==lang){
  node.lang=lang
  node.dir=lang==='ar'?'rtl':'ltr'
  node.dataset.word=letters.join('')
 }
 // Hold each word, then backspace before the next greeting. Keep the last through the wipe.
 let count=1+Math.floor(age/.075)
 if(index<greetings.length-1&&age>.7)count=Math.max(0,letters.length-Math.floor((age-.7)/.035))
 const word=letters.slice(0,count).join('')
 if(node.firstElementChild.textContent!==word)node.firstElementChild.textContent=word
}
function beginIntro(){
 cancelAnimationFrame(introFrame)
 body.classList.remove('reveal');body.classList.add('intro');boot.hidden=false;boot.style.clipPath=''
 typeGreeting(0)
 const start=performance.now()
 function step(now){
  const t=Math.max(0,(now-start)/1000),f=Math.min(ready||t>4?1:.91,t/(greetings.length*greetingSeconds))
  typeGreeting(t)
  let w=c.canvas.width,h=c.canvas.height,length=Math.min(w*.69,345),sx=(w-length)/2,sy=Math.round(h*.62)
  const glow=c.createLinearGradient(0,0,0,h)
  glow.addColorStop(0,'#050a25');glow.addColorStop(.43,'#10194d');glow.addColorStop(.65,'#3f4387');glow.addColorStop(.73,'#f18a7c');glow.addColorStop(.91,'#09102c')
  c.fillStyle=glow;c.fillRect(0,0,w,h)
  for(let row=0;row<3;row++){
   c.fillStyle=['#252958','#161c43','#070d29'][row]
   for(let i=0;i<w;i+=2){
    let u=i+t*5*(row+1)+row*37
    let top=Math.floor(h*(.76+row*.055-.13*Math.abs(i/w-.5)+.03*Math.sin(u/23)+.015*Math.sin(u/9)+.004*Math.sin(u/1.4)))
    c.fillRect(i,top,2,h-top)
    if(row===2&&i%8===0){
     let ht=Math.floor(7+11*Math.abs(Math.sin(i*251)))
     for(let n=0;n<ht;n++){let trunk=Math.floor(n*.28);c.fillRect(i-trunk,top-ht+n,2*trunk+1,3)}
    }
   }
  }
  for(let [x,y,z] of stars){c.fillStyle='#b4cfff';c.globalAlpha=.5+.4*Math.sin(z*10+t*3);c.fillRect(w*x,h*y,1,1)}c.globalAlpha=1
  for(let i=0;i<30;i++){
   let x=Math.floor(sx+length*i/30),y=sy-Math.floor(i/6)*3
   c.fillStyle=i/30<f?'#ffac58':'#8491cc';c.fillRect(x,y,Math.ceil(length/30)-1,3)
  }
  let x=sx+length*f,y=sy-3*Math.floor(f*4.99)
  catSprite(c,x-10,y-24-Math.abs(Math.sin(t*15))*3,2,t,false)
  if(f<.97)star(c,sx+length,sy-26,6,'#ffcc69')
  $('#percentage').textContent='Climbing the ridge  '+Math.round(f*100)+'%'
  if(f<1)introFrame=requestAnimationFrame(step);else endIntro(false)
 }
 introFrame=requestAnimationFrame(step)
}
$('#enter').onclick=()=>endIntro(true)
$('#listen').onclick=()=>{music.play();endIntro(false)}
if(!boot.hidden)beginIntro()
function render(now){
 let dt=Math.min(.05,(now-prev)/1000);clock+=dt;prev=now
 let t=clock
 sky.clearRect(0,0,ow,oh)
 for(let i=0;i<stars.length;i++){
  let [x,y,z]=stars[i]
  let a=.5+.5*Math.sin(t*(1+z)+x*42)
  if(i<82){
   let xx=Math.round(x*ow+cursorX*z*4),yy=Math.round(y*oh*.48+cursorY*z*2)
   sky.globalAlpha=a*.84;sky.fillStyle='#d3edff';sky.fillRect(xx,yy,1,1)
   if(z>.86&&a>.67){sky.fillRect(xx-2,yy,5,1);sky.fillRect(xx,yy-2,1,5)}
  }else{
   let xx=Math.floor((x*ow+t*(4+z*2))%ow),yy=Math.floor((.62+y*.37)*oh+Math.sin(z*44+t)*8)
   sky.globalAlpha=a*a;sky.fillStyle='#ffe87d';sky.shadowColor='#ffdf5c';sky.shadowBlur=5;sky.fillRect(xx,yy,2,2);sky.shadowBlur=0
  }
 }
 if(shower>t){
  for(let i=0;i<18;i++){
   const life=(t*1.15+i*.16)%1.75
   if(life>1)continue
   const x=ow*(.36+(i*.618)%1-life*.46),y=oh*(life*.48-.03+(i*.23)%.18)
   for(let k=0;k<40;k++){
    sky.globalAlpha=(1-k/40)*Math.sin(life*Math.PI)
    sky.fillStyle=i%2?'#9cefff':'#ffdfa5';sky.fillRect(Math.round(x+k),Math.round(y-k*.55),2,1)
   }
  }
 }
 const phase=t%8
 if(phase<1.7){
  let x=ow*(.8-.41*phase),y=oh*(.01+phase*.205)
  for(let j=0;j<48;j++){sky.fillStyle='#faedd3';sky.globalAlpha=(1-j/48)*Math.min(phase*3,1,(1.7-phase)*2);sky.fillRect(Math.round(x+j*1.5),Math.round(y-j*.45),2,1)}
 }
 for(let p of sparks){p.x+=p.v*dt;p.y+=p.u*dt;p.u+=30*dt;p.life-=dt;sky.globalAlpha=Math.max(0,p.life);sky.fillStyle='#ffcf83';sky.fillRect(p.x,p.y,2,2)}
 sparks=sparks.filter(p=>p.life>0);sky.globalAlpha=1
 if(!paused&&visible&&!document.hidden)animFrame=requestAnimationFrame(render)
}
$('#home').onpointermove=e=>{cursorX=e.clientX/ow-1;cursorY=e.clientY/oh-1}
$('#home').addEventListener('click',e=>{
 if(paused||e.target.closest('a,button'))return
 let r=sky.canvas.getBoundingClientRect()
 for(let i=0;i<18;i++)sparks.push({x:(e.clientX-r.left)/2,y:(e.clientY-r.top)/2,v:Math.cos(i*2.4)*i*3,u:Math.sin(i*2.4)*i*3-20,life:.8})
 music.fx(66+Math.round(e.clientX/innerWidth*12))
})
function refresh(){cancelAnimationFrame(animFrame);body.classList.toggle('paused',paused);$('#motion').textContent=paused?'Animate scenery':'Pause scenery';if(visible)render(performance.now())}
new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe($('#home'))
document.addEventListener('visibilitychange',refresh)
reduce.onchange=()=>{paused=reduce.matches;if(paused&&!boot.hidden)endIntro(true);refresh()}
$('#motion').onclick=()=>{paused=!paused;refresh()}
$('#sky').onclick=()=>{
 let night=body.classList.toggle('night')
 $('#sky use').setAttribute('href',night?'#sun':'#moon')
 $('#sky').title='Switch to '+(night?'sunset':'night')+' (N)'
 $('#sky').setAttribute('aria-label',$('#sky').title)
 music.fx(night?81:73)
}
function menu(open=false){$('#menu').classList.toggle('active',open);$('#burger').setAttribute('aria-expanded',String(open))}
$('#burger').onclick=()=>menu(!$('#menu').classList.contains('active'))
document.addEventListener('click',e=>{if(!e.target.closest('#burger'))menu()})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))menu()})
all('.music').forEach(b=>b.onclick=music.toggle)
all('[data-play]').forEach(b=>b.onclick=game)
all('dialog').forEach(d=>{
 d.querySelector('.close').onclick=()=>d.close()
 d.addEventListener('click',e=>{let r=d.getBoundingClientRect();if(e.target===d&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))d.close()})
})
$('#copy').onclick=async()=>{
 let b=$('#copy'),email='ar22073yan@gmail.com'
 try{await navigator.clipboard.writeText(email);b.textContent='Copied!'}
 catch{let range=document.createRange();range.selectNodeContents($('.contactlinks a'));let s=getSelection();s.removeAllRanges();s.addRange(range);b.textContent='Email selected'}
 setTimeout(()=>b.textContent='Copy email',2200)
}
const ids=['home','projects','lab','journey','about','contact']
let section=''
function track(){
 let chosen=ids.filter(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.45).pop()
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)chosen='contact'
 if(chosen===section)return
 section=chosen;all('nav a').forEach(a=>a.hash==='#'+section?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}
window.addEventListener('scroll',track,{passive:true})
const commands=[
 ['1','Home',()=>travel('home')],['2','Projects',()=>travel('projects')],['3','About',()=>travel('about')],['4','Contact',()=>travel('contact')],
 ['L','Trail lab',()=>travel('lab')],['J','My journey',()=>travel('journey')],
 ['R','Tune Ridge FM',()=>$('#radio').showModal()],['S','Find a star',()=>findStar()],
 ['G','Play Ridge Rush',game],['M','Toggle music',music.toggle],['N','Change the sky',()=>$('#sky').click()],['?','Keyboard shortcuts',()=>$('#shortcuts').showModal()],['Esc','Close window',()=>{}]]
commands.forEach(([key,label,fn])=>{
 const b=document.createElement('button')
 b.innerHTML=label+'<kbd>'+key+'</kbd>'
 b.onclick=()=>{$('#shortcuts').close();fn()}
 $('.keylist').append(b)
})
$('#keys').onclick=()=>$('#shortcuts').showModal()
$('#replay').onclick=()=>{$('#shortcuts').close();window.scrollTo({top:0,behavior:'instant'});beginIntro()}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||e.target.matches('textarea,input[type=text],[contenteditable]'))return
 const key=e.key.toUpperCase()
 if(!boot.hidden){
  if(key==='M'){music.play();endIntro(false)}
  else if(['ESCAPE','ENTER',' ','TAB'].includes(key)){if(e.target.closest('#listen')&&key==='ENTER')return;e.preventDefault();endIntro(true)}
  return
 }
 if(key==='ESCAPE')menu()
 const modal=$('dialog[open]')
 if(modal&&key!=='M'){
  if(key==='?'&&modal.id==='shortcuts')modal.close()
  if(modal.id!=='shortcuts'||!['1','2','3','4','L','J','G','N','S','R'].includes(key))return
  modal.close()
 }
 const cmd=commands.find(a=>a[0]===key)
 if(cmd){e.preventDefault();menu();cmd[2]()}
})
const cases=[
 ["Agentic Coding System","I built a local workflow for small Python projects. You approve the plan, then the agent writes the files in dependency order. Tests stay fixed during repairs, and a retry limit prevents the same failure from burning through more calls.","Agentic-Coding-System"],
 ["Foresight","A CPU threshold tells you when a service is already under pressure. I built Foresight to look at the trend leading up to it. Kafka carries the metrics to a PyTorch LSTM, and the remediation service can scale the deployment.","Foresight"],
 ["PaperTrail","I kept the PDF page number attached to every chunk, from ingestion through vector search. That lets readers check an answer against its source. When the evidence is missing, the assistant should say so.","PaperTrail-Agentic-AI"],
 ["CineMatch","I wanted to compare a few options without opening a new page for every film. CineMatch brings ratings and details into the results list so you can check a suggestion and keep browsing.","CineMatch"],
 ["Multimodal emotion recognition","I combined two views of a performance. An LSTM reads acoustic features over time while a ResNet18 processes video frames. A fusion layer uses both to predict a dataset label. These labels describe recorded performances and can’t establish how someone actually feels.","Speech-Based-Emotion-Recognition-Using-Multimodal-Deep-Learning"]]
function study(i){
 const [title,description,repo]=cases[i]
 $('#content').innerHTML='<h2 id="worktitle">'+title+'</h2><p>'+description+'</p><div class="demo"></div>'+(repo?'<a class="source" href="https://github.com/Aryan717317/'+repo+'" target="_blank" rel="noopener"><svg><use href="#git"/></svg>View repository</a>':'<a class="source" href="mailto:ar22073yan@gmail.com?subject=PaperTrail">Ask me about PaperTrail</a>')
 const d=$('.demo')
 if(i===0){
  let step=0
  d.innerHTML='<small>Interactive walkthrough · Fixed example</small><code aria-live="polite"></code><button></button>'
  function show(){
   let text=['Plan\nCreate add(a, b) and verify that add(2, 3) returns 5.','def add(a, b):\n    return a - b\n\nTest ready · add(2, 3) == 5','FAIL · Expected 5, got −1\nThe agent subtracted b. The test stays unchanged.','Repair\n−   return a - b\n+   return a + b','PASS · add(2, 3) returned 5\nOne repair. No change to the test.']
   d.querySelector('code').textContent=text[step]
   d.querySelector('button').textContent=['Approve plan','Run test','Inspect repair','Retest','Start over'][step]
  }
  show();d.querySelector('button').onclick=()=>{step=(step+1)%5;show();music.fx(63+step*4)}
 }else if(i===1){
  d.innerHTML='<small>Illustrative CPU trace · Synthetic data</small><svg viewBox="0 0 320 100" role="img" aria-label="CPU usage rises past a 90 percent limit at minute eight"><path stroke="#ffb560" stroke-dasharray="4 4" d="M0 15h320"/><polyline points="0,80 32,75 64,78 96,69 128,67 160,53 192,42 224,25 256,12 288,6 320,10" fill="none" stroke="#98e2ff" stroke-width="3"/><circle fill="#fff2ba" r="5"/></svg><label>Minute <output></output><input type="range" min="0" max="10" value="5" aria-label="Minute of CPU trace"></label><div aria-live="polite"></div>'
  const slider=d.querySelector('input')
  function plot(){let t=+slider.value,y=[80,75,78,69,67,53,42,25,12,6,10][t];d.querySelector('circle').setAttribute('cx',32*t);d.querySelector('circle').setAttribute('cy',y);d.querySelector('output').value=t+' · CPU '+(105-y)+'%';d.lastChild.textContent=t<5?'Load is steady.':t<8?'Early warning. CPU crosses 90% in '+(8-t)+' min.':'The service has crossed the 90% threshold.'}
  slider.oninput=plot;plot()
 }else if(i===2){
  d.innerHTML='<small>Illustrative Q&A · Sample field notes</small><div aria-live="polite"></div><button>Show page 7</button><button>Try a missing fact</button>'
  let missing=false,source=false
  function question(){d.querySelector('div').textContent=missing?'What was the wind speed? The notes don’t report wind speed.':source?'Field notes, page 7 — “At 18:40 the ridge station switched to battery power.”':'When did the station switch to battery power? At 18:40, according to page 7.';d.children[2].textContent=source?'Back to answer':'Show page 7';d.children[3].textContent=missing?'Original question':'Try a missing fact'}
  d.children[2].onclick=()=>{source=!source;missing=false;question()}
  d.children[3].onclick=()=>{missing=!missing;source=false;question()};question()
 }
 if(i===3){
  d.innerHTML='<small>Interface example · Fictional films</small><div class="movies"><button>Northbound</button><button>The Last Relay</button><button>Red Sand</button></div><p aria-live="polite"></p>'
  const samples=['Northbound · 96 min · Adventure — Two hikers follow an abandoned railway through a mountain pass.','The Last Relay · 108 min · Mystery — A radio operator receives a message from a station that closed decades ago.','Red Sand · 87 min · Drama — A family retraces an old caravan route to recover a lost photograph.']
  d.querySelectorAll('button').forEach((b,j)=>{b.onclick=b.onfocus=b.onmouseenter=()=>{d.querySelector('p').textContent=samples[j];d.querySelectorAll('button').forEach(a=>a.setAttribute('aria-pressed',String(a===b)))}})
  d.querySelector('button').click()
 }
 if(i===4){
  d.innerHTML='<small>Explore the model architecture</small><div><button>Audio</button><button>Video</button><button>Fusion</button></div><p aria-live="polite"></p>'
  const stages=['MFCC features summarize the sound spectrum in short windows. An LSTM then reads the windows in sequence.','A ResNet18 encoder converts the visual content of facial frames into numerical features.','The classifier combines both sets of features to choose one of the training dataset’s emotion categories.']
  d.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{d.querySelector('p').textContent=stages[j];d.querySelectorAll('button').forEach(a=>a.setAttribute('aria-pressed',String(a===b)))})
  d.querySelector('button').click()
 }
 $('#study').showModal();$('#study').scrollTop=0
}
all('button.project').forEach(b=>b.onclick=()=>study(+b.dataset.index))

$('.laptop').onclick=()=>study(0)
