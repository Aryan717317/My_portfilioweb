// Original two-part score. Schedule notes against the audio clock, independently of rendering.
const music=(()=>{
 const bins=new Uint8Array(512)
 let ctx,mix,echo,analyser,on=false,s=0,next=0,timer,channel=0,volume=.65
 const sunset=[[50,57,61,64,66],[45,52,59,61,64],[47,54,57,61,62],[43,50,57,59,62]]
 const night=[[47,54,57,61,66],[43,50,54,57,59],[50,57,61,64,69],[45,52,55,59,64]]
 const melody=[78,81,76,73,74,78,76,69,71,74,78,81,83,81,78,76,74,69,71,73,76,73,71,69,66,69,71,74,78,76,73,69]
 function note(pitch,t,len,volume,type='sine',attack=.018){
  if(!on||!ctx)return
  const osc=ctx.createOscillator(),envelope=ctx.createGain()
  osc.type=type;osc.frequency.value=440*2**((pitch-69)/12)
  envelope.gain.setValueAtTime(.0001,t);envelope.gain.exponentialRampToValueAtTime(volume,t+attack)
  envelope.gain.exponentialRampToValueAtTime(.0001,t+len)
  osc.connect(envelope);envelope.connect(mix);envelope.connect(echo)
  osc.start(t);osc.stop(t+len+.02)
 }
 function compose(){
  if(!on)return
  const moon=document.body.classList.contains('night'),game=document.querySelector('#arcade').open
  const beat=game?.16:channel===1?.37:channel===2?.156:channel===3?.255:moon?.31:.247
  if(next<ctx.currentTime)next=ctx.currentTime+.04
  while(next<ctx.currentTime+.17){
   if(channel===-1&&!game){next+=beat;continue}
   let chord=(channel===1||moon?night:sunset)[Math.floor(s/16)%4],pos=s%16
   if(channel===3){
    const scale=[62,66,69,73,74,78,81,85]
    note(scale[(s*3+Math.floor(s/8))%8],next,2.6,.116)
    if(!pos)note(38,next,6,.12,'sine',.3)
    next+=beat;s++;continue
   }
   if(channel===2){
    if([1,4,7,12,15].includes(pos))note(chord[2],next,.15,.045,'square')
    if(s%4===0)note(35,next,.23,.18)
   }
   if(!pos) chord.forEach((n,i)=>note(n,next+i*.04,beat*23,i?.081:.125,'sine',.34))
   if(pos%8===0)note(chord[0]-12,next,beat*11,.12,'triangle',.04)
   if(channel!==1&&pos%2===0)note(chord[[1,2,3,4,2,3,4,2][pos/2]]+12,next,1.6,moon?.039:.061,'triangle')
   if([0,3,6,10].includes(pos)){
    let n=melody[Math.floor(s/16)%8*4+[0,3,6,10].indexOf(pos)]
    note(channel===1?n-12:n,next,channel===1?3.5:2,.13);note(n+12,next,.55,.016)
   }
   if(game&&s%4===0)note(34,next,.18,.16)
   next+=beat;s++
  }
 }
 async function toggle(){
  if(!ctx){
   ctx=new AudioContext();mix=ctx.createGain();mix.gain.value=0;analyser=ctx.createAnalyser();analyser.fftSize=1024;mix.connect(analyser);analyser.connect(ctx.destination)
   echo=ctx.createDelay();echo.delayTime.value=.37;let level=ctx.createGain();level.gain.value=.22
   echo.connect(level);level.connect(mix);level.connect(echo)
  }
  on=!on;document.dispatchEvent(new Event('mixupdate'))
  document.querySelectorAll('.music').forEach(b=>{b.setAttribute('aria-pressed',String(on));b.lastElementChild.textContent=on?'Music on':'Music off'})
  if(on){await ctx.resume();if(!on)return}
  mix.gain.cancelScheduledValues(ctx.currentTime);mix.gain.setTargetAtTime(on?volume*.83:0,ctx.currentTime,.045)
  clearInterval(timer)
  if(on){next=ctx.currentTime+.05;compose();timer=setInterval(compose,70)}
 }
 document.addEventListener('visibilitychange',()=>{if(ctx){if(document.hidden)ctx.suspend();else if(on)ctx.resume()}})
 return {toggle,enabled:()=>on,spectrum:()=>{if(analyser)analyser.getByteFrequencyData(bins);return bins},
  tune:n=>{if(n!==channel){channel=n;s=0;next=(ctx?.currentTime||0)+.045}},
  level:v=>{volume=v;if(ctx&&on)mix.gain.setTargetAtTime(volume*.83,ctx.currentTime,.05)},
  play:()=>{if(!on)toggle()},fx:(n=83)=>{if(on)note(n,ctx.currentTime,.38,.18,'triangle')}}
})()
