(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pageName=location.pathname.split('/').pop();
if(pageName&&pageName!=='index.html'){
 $$('.detail-navigation').forEach(el=>el.remove());
 const pageNav=document.createElement('nav');pageNav.className='floating-page-nav';pageNav.setAttribute('aria-label','页面导航');
 pageNav.innerHTML='<button type="button" data-page-back aria-label="后退" title="后退">←</button><button type="button" data-page-forward aria-label="前进" title="前进">→</button><a href="index.html" data-page-home aria-label="回首页" title="回首页">🏠</a>';
 document.body.append(pageNav);
 $('[data-page-back]',pageNav).addEventListener('click',()=>history.back());
 $('[data-page-forward]',pageNav).addEventListener('click',()=>history.forward());
}

const FALLBACK=[{label:'关于',href:'about.html',id:'about'},{label:'服务',href:'development-services.html',id:'services'},{label:'实验',href:'experiments.html',id:'experiments'},{label:'现场',href:'body-speech-mind.html',id:'field'},{label:'联系',href:'contact.html',id:'contact'}];
function navMount(items){
 $$('[data-site-nav]').forEach(el=>{const active=el.dataset.active||location.pathname.split('/').pop().replace('.html','');el.innerHTML=items.map(n=>'<a href="'+n.href+'"'+(active===n.id?' aria-current="page"':'')+'>'+n.label+'</a>').join('')});
 const map=$('[data-star-map]');if(!map)return;
 const w=650,h=110,step=(w-110)/(items.length-1),pts=items.map((n,i)=>({n,x:55+i*step,y:i%2?28:52}));
 map.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="group" aria-label="五个空间入口"><path d="'+pts.map((p,i)=>(i?'L':'M')+p.x+','+p.y).join(' ')+'" fill="none" stroke="rgba(190,220,225,.2)"/>'+pts.map(p=>'<a href="'+p.n.href+'" aria-label="'+p.n.label+'"><g class="star-node star-node--'+p.n.id+'" data-star-room="'+p.n.id+'"><circle class="hit" cx="'+p.x+'" cy="'+p.y+'" r="24"/><circle class="core" cx="'+p.x+'" cy="'+p.y+'" r="3.5"/><text class="sparkle" x="'+(p.x+9)+'" y="'+(p.y-8)+'">✦</text><text class="node-label" x="'+p.x+'" y="'+(p.y+31)+'">'+p.n.label+'</text></g></a>').join('')+'</svg>';
 let visited=[];try{visited=JSON.parse(localStorage.getItem('norva-visited-rooms')||'[]')}catch{}
 $$('[data-star-room]').forEach(s=>{if(visited.includes(s.dataset.starRoom))s.classList.add('visited');s.closest('a').addEventListener('click',()=>{if(!visited.includes(s.dataset.starRoom)){visited.push(s.dataset.starRoom);localStorage.setItem('norva-visited-rooms',JSON.stringify(visited))}})});
}
fetch('assets/navigation.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject()).then(d=>navMount(d.items||FALLBACK)).catch(()=>navMount(FALLBACK));
const menu=$('.menu-button'),nav=$('.nav');if(menu&&nav)menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'关闭导航':'打开导航');nav.classList.toggle('open',open);menu.textContent=open?'CLOSE ×':'MENU ＋'});
const labCanvas=$('[data-lab-field]');
if(labCanvas){
 const ctx=labCanvas.getContext('2d');let W=0,H=0,raf=0,points=[];
 const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function fitLab(){const r=labCanvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.7);W=r.width;H=r.height;labCanvas.width=Math.max(1,W*d);labCanvas.height=Math.max(1,H*d);ctx.setTransform(d,0,0,d,0,0);const n=Math.min(170,Math.floor(W*H/4200));points=Array.from({length:n},(_,i)=>({x:Math.random()*W,y:Math.random()*H,ox:Math.random()*W,oy:Math.random()*H,phase:Math.random()*Math.PI*2,speed:.15+Math.random()*.45,size:.45+Math.random()*1.5}))}
 function paintLab(t=0){ctx.clearRect(0,0,W,H);const cx=W*.5,cy=H*.5;for(let i=0;i<points.length;i++){const p=points[i],a=t*.00012*p.speed+p.phase,rx=Math.min(W,H)*(.12+.25*Math.sin(p.phase*.4)),ry=Math.min(W,H)*(.08+.18*Math.cos(p.phase*.7));const tx=cx+Math.cos(a+i*.017)*rx+p.ox*.12,ty=cy+Math.sin(a*1.17+i*.021)*ry+p.oy*.1;p.x+=(tx-p.x)*.012;p.y+=(ty-p.y)*.012;ctx.beginPath();ctx.arc(p.x,p.y,p.size,0,Math.PI*2);ctx.fillStyle='rgba(159,222,210,'+(.2+.38*(.5+.5*Math.sin(a)))+')';ctx.fill();if(i%5===0&&i+1<points.length){const q=points[i+1],dist=Math.hypot(p.x-q.x,p.y-q.y);if(dist<48){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle='rgba(145,185,232,'+(1-dist/48)*.14+')';ctx.lineWidth=.7;ctx.stroke()}}}if(!reducedMotion)raf=requestAnimationFrame(paintLab)}
 fitLab();if(!reducedMotion)raf=requestAnimationFrame(paintLab);else paintLab(0);addEventListener('resize',()=>{cancelAnimationFrame(raf);fitLab();if(!reducedMotion)raf=requestAnimationFrame(paintLab);else paintLab(0)});
 labCanvas.addEventListener('pointermove',e=>{const r=labCanvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;points.forEach(p=>{const d=Math.hypot(p.x-x,p.y-y);if(d<95){p.ox+=(p.x-x)*.015;p.oy+=(p.y-y)*.015}})});
}
const colors={COSMOS:'#bfe6e2',NATURE:'#8fd8cd',SCIENCE:'#a8d9df',HUMAN:'#c0d9d2',ART:'#b7cbdc',CULTURE:'#c4d8d4',TIME:'#9bc9c7',LIFE:'#a9d8c9',AI:'#9edbd5','TECH & AI':'#9edbd5'};
let waterTint='#8fd8cd';
const water=$('#waterCanvas');let ripples=[],wctx,ww=0,wh=0,waterRAF=0;
function fitWater(){if(!water)return;const r=water.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);ww=r.width;wh=r.height;water.width=ww*d;water.height=wh*d;wctx=water.getContext('2d');wctx.setTransform(d,0,0,d,0,0)}
function ripple(x,y,p=1){ripples.push({x,y,r:2,a:.52*p});if(ripples.length>40)ripples.shift();if(water)water.dataset.rippleCount=String(ripples.length)}
function drawWater(t=0){if(!wctx)return;wctx.clearRect(0,0,ww,wh);ripples=ripples.filter(q=>q.a>.01);for(const q of ripples){q.r+=reduced?.2:.55;q.a*=.988;for(let k=0;k<3;k++){const rr=q.r-k*10;if(rr<0)continue;wctx.beginPath();wctx.ellipse(q.x,q.y,rr*1.7,rr*.55,0,0,Math.PI*2);wctx.strokeStyle=waterTint;wctx.globalAlpha=q.a*(1-k*.2);wctx.lineWidth=1;wctx.stroke()}}wctx.globalAlpha=1;for(let i=0;i<9;i++){const x=ww*(.08+i*.105)+Math.sin(t*.00012+i)*14,y=wh*(.18+(i%4)*.18);wctx.beginPath();wctx.arc(x,y,1.3,0,7);wctx.fillStyle=waterTint;wctx.globalAlpha=.12+.07*Math.sin(t*.0004+i);wctx.fill()}wctx.globalAlpha=1;if(!reduced)waterRAF=requestAnimationFrame(drawWater)}
if(water){fitWater();addEventListener('resize',fitWater);if(!reduced)waterRAF=requestAnimationFrame(drawWater);else drawWater();let last=null;water.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'&&e.buttons===0)return;const r=water.getBoundingClientRect(),p={x:e.clientX-r.left,y:e.clientY-r.top};if(!last||Math.hypot(p.x-last.x,p.y-last.y)>20){ripple(p.x,p.y,.5);last=p;if(reduced)drawWater()}});water.addEventListener('pointerleave',()=>last=null);water.addEventListener('pointerdown',e=>{const r=water.getBoundingClientRect();ripple(e.clientX-r.left,e.clientY-r.top,1);if(reduced)drawWater()})}
const one=$('[data-onething]');
if(one){fetch('assets/onething/today.json',{cache:'no-store'}).then(r=>r.ok?r.json():Promise.reject()).then(j=>{const cat=String(j.category||'LIFE').toUpperCase();waterTint=colors[cat]||'#8fd8cd';one.style.setProperty('--one-color',waterTint);const set=(s,v)=>{const el=$(s,one);if(el)el.textContent=v||''};set('[data-one-category]','ONETHING');set('[data-one-title-en]',j.title_en);set('[data-one-title-zh]',j.title_zh);set('[data-one-reveal-en]',j.reveal_en);set('[data-one-reveal-zh]',j.reveal_zh);set('[data-one-meaning-en]',j.meaning_en);set('[data-one-meaning-zh]',j.meaning_zh);}).catch(()=>{one.innerHTML='<p class="onething-fallback">ONETHING 正在更新</p>'})}
$$('[data-random-explore]').forEach(b=>b.addEventListener('click',()=>{const urls=['about.html','development-services.html','body-speech-mind.html','antmonologue.html','photography.html','documentary.html','archive.html','experiment-water.html','experiment-tide.html','experiment-sound.html','experiment-field.html'];location.href=urls[Math.floor(Math.random()*urls.length)]}));
const breath=$('[data-breath]');if(breath){const orb=$('.breath-orb',breath),label=$('[data-breath-label]',breath),button=$('button',breath);let timer=null,phase=0;const stop=()=>{clearTimeout(timer);timer=null;orb.classList.remove('active');orb.textContent='4 / 6';label.textContent='准备好时，开始一次呼吸';button.textContent='开始一次呼吸'};const cycle=()=>{const inhale=phase%2===0;label.textContent=inhale?'吸气 · 4 秒':'呼气 · 6 秒';orb.textContent=inhale?'吸气':'呼气';phase++;timer=setTimeout(cycle,inhale?4000:6000)};button.addEventListener('click',()=>{if(timer){stop();return}phase=0;orb.classList.add('active');button.textContent='结束练习';cycle()})}
$$('[data-water-tone]').forEach(b=>b.addEventListener('click',()=>{waterTint=b.dataset.waterTone;$$('[data-play-canvas]').forEach(x=>x.dataset.currentTone=waterTint);$$('[data-water-tone]').forEach(x=>{const active=x===b;x.classList.toggle('selected',active);x.setAttribute('aria-pressed',String(active))});$$('[data-play-canvas]').forEach(x=>x.style.setProperty('--water-preview',waterTint))}));
let waterAudio=null,soundOn=false,waterAudioContext=null,waterMaster=null,waterNoise=null,dropTimer=0;
const sound=$('[data-water-sound]');
if(sound){
 sound.disabled=false;sound.textContent='水滴与泉流 · OFF';sound.title='开启由 NORVA LAB+ 实时生成的水滴与泉流声';
 const makeWaterSound=()=>{
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)throw new Error('Web Audio API unavailable');
  if(!waterAudioContext){
   waterAudioContext=new AC();
   const ctx=waterAudioContext;
   waterMaster=ctx.createGain();waterMaster.gain.value=.0001;waterMaster.connect(ctx.destination);
   const n=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=n.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.22;
   waterNoise=ctx.createBufferSource();waterNoise.buffer=n;waterNoise.loop=true;
   const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=520;low.Q.value=.35;
   const ripple=ctx.createBiquadFilter();ripple.type='bandpass';ripple.frequency.value=920;ripple.Q.value=.55;
   const bed=ctx.createGain();bed.gain.value=.16;
   waterNoise.connect(low);low.connect(ripple);ripple.connect(bed);bed.connect(waterMaster);waterNoise.start();
  }
  const ctx=waterAudioContext;
  const drop=()=>{
   if(!soundOn||ctx.state!=='running')return;
   const now=ctx.currentTime,f=950+Math.random()*1750;
   const osc=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter();
   osc.type='sine';osc.frequency.setValueAtTime(f,now);osc.frequency.exponentialRampToValueAtTime(f*(.52+Math.random()*.18),now+.11+Math.random()*.1);
   filter.type='lowpass';filter.frequency.value=2600+Math.random()*1800;
   g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.035+Math.random()*.025,now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+.18+Math.random()*.18);
   osc.connect(filter);filter.connect(g);g.connect(waterMaster);osc.start(now);osc.stop(now+.42);
   if(Math.random()>.72){const second=ctx.createOscillator(),sg=ctx.createGain();second.type='sine';second.frequency.value=f*1.48;sg.gain.setValueAtTime(.0001,now+.035);sg.gain.exponentialRampToValueAtTime(.018,now+.045);sg.gain.exponentialRampToValueAtTime(.0001,now+.22);second.connect(sg);sg.connect(waterMaster);second.start(now+.035);second.stop(now+.24);}
   dropTimer=window.setTimeout(drop,90+Math.random()*360);
  };
  return {ctx,drop};
 };
 sound.addEventListener('click',async()=>{
  try{
   if(!soundOn){
    const system=makeWaterSound();await system.ctx.resume();soundOn=true;
    waterMaster.gain.cancelScheduledValues(system.ctx.currentTime);waterMaster.gain.setTargetAtTime(.62,system.ctx.currentTime,.8);
    system.drop();sound.textContent='水滴与泉流 · ON';sound.setAttribute('aria-pressed','true');
   }else{
    soundOn=false;clearTimeout(dropTimer);waterMaster.gain.setTargetAtTime(.0001,waterAudioContext.currentTime,.22);
    sound.textContent='水滴与泉流 · OFF';sound.setAttribute('aria-pressed','false');
   }
  }catch(err){soundOn=false;sound.textContent='水声暂不可用';sound.setAttribute('aria-pressed','false');}
 });
}
const waterStudy=$('[data-play-canvas]');
if(waterStudy&&!waterStudy.closest('.home-water')){const c=waterStudy.getContext('2d');let W=0,H=0,marks=[],tone='#8fd8cd',raf=0;function fitStudy(){const r=waterStudy.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;waterStudy.width=W*d;waterStudy.height=H*d;c.setTransform(d,0,0,d,0,0)}function drawStudy(){c.clearRect(0,0,W,H);marks=marks.filter(m=>m.a>.012);for(const m of marks){m.r+=.7;m.a*=.986;for(let k=0;k<3;k++){c.beginPath();c.ellipse(m.x,m.y,m.r*(1.35+k*.22),m.r*(.48+k*.08),0,0,Math.PI*2);c.strokeStyle=tone;c.globalAlpha=m.a*(1-k*.22);c.lineWidth=1;c.stroke()}}c.globalAlpha=1;for(let i=0;i<8;i++){const y=H*(.18+i*.09);c.beginPath();for(let x=0;x<=W;x+=5){const yy=y+Math.sin(x*.012+i*.7+performance.now()*.0003)*3;x?c.lineTo(x,yy):c.moveTo(x,yy)}c.strokeStyle=tone;c.globalAlpha=.08;c.stroke()}c.globalAlpha=1;if(!reduced)raf=requestAnimationFrame(drawStudy)}fitStudy();addEventListener('resize',fitStudy);if(!reduced)drawStudy();else drawStudy();waterStudy.addEventListener('pointerdown',e=>{const r=waterStudy.getBoundingClientRect();marks.push({x:e.clientX-r.left,y:e.clientY-r.top,r:1,a:.65})});waterStudy.addEventListener('pointermove',e=>{if(e.buttons!==1)return;const r=waterStudy.getBoundingClientRect();marks.push({x:e.clientX-r.left,y:e.clientY-r.top,r:1,a:.32})});$$('[data-water-tone]').forEach(b=>b.addEventListener('click',()=>{tone=b.dataset.waterTone;waterStudy.dataset.currentTone=tone;waterStudy.style.setProperty('--water-preview',tone)}));}
const tide=$('[data-tide-canvas]');
if(tide){const c=tide.getContext('2d');let W=0,H=0,phase=0,moon=0;const controls=$$('[data-tide-control]'),readouts={};function fit(){const r=tide.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;tide.width=W*d;tide.height=H*d;c.setTransform(d,0,0,d,0,0)}function updateMoon(){const epoch=Date.UTC(2000,0,6,18,14),syn=29.530588853,days=(Date.now()-epoch)/86400000;moon=((days%syn)+syn)%syn/syn}updateMoon();setInterval(updateMoon,3600000);function render(t){c.clearRect(0,0,W,H);const now=new Date(),hour=now.getHours()+now.getMinutes()/60,dayPhase=hour/24*Math.PI*2,amp=Number($('[data-tide-control="amplitude"]')?.value||5),density=Number($('[data-tide-control="density"]')?.value||6);for(let row=0;row<15;row++){c.beginPath();for(let x=0;x<=W;x+=4){const nx=x/W,base=H*.22+row*H*.043,moonPull=.5+.5*Math.cos(moon*Math.PI*2),y=base+Math.sin(nx*7+dayPhase+phase+row*.32)*amp*(2+moonPull*3)+Math.sin(nx*17-phase*.45+row*.21)*density*.65;if(x===0)c.moveTo(x,y);else c.lineTo(x,y)}c.strokeStyle='rgba(143,216,205,'+(0.12+row*.009)+')';c.lineWidth=.8;c.stroke()}c.fillStyle='rgba(191,230,226,.72)';c.font='11px ui-monospace,monospace';c.fillText('LUNAR PHASE  '+Math.round(moon*100)+'%',18,25);c.fillText('LOCAL TIME  '+now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}),18,43);const timeRead=$('[data-tide-time]'),moonRead=$('[data-tide-moon]'),cycleRead=$('[data-tide-cycle]');if(timeRead)timeRead.textContent=now.toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});if(moonRead)moonRead.textContent=Math.round(moon*100)+'%';if(cycleRead)cycleRead.textContent=['RISING','HIGH','FALLING','LOW'][Math.floor((hour/24*4))%4];phase+=.003;if(!reduced)requestAnimationFrame(render)}fit();addEventListener('resize',fit);controls.forEach(input=>input.addEventListener('input',()=>{const out=$('[data-readout="'+input.dataset.tideControl+'"]');if(out)out.textContent=input.value}));render(0)}
const micCanvas=$('[data-mic-canvas]'),micButton=$('[data-mic-start]'),micStatus=$('[data-mic-status]');
if(micCanvas&&micButton){const c=micCanvas.getContext('2d');let stream=null,ac=null,analyser=null,source=null,raf=0;function fit(){const r=micCanvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);micCanvas.width=r.width*d;micCanvas.height=r.height*d;c.setTransform(d,0,0,d,0,0)}fit();addEventListener('resize',fit);function paint(){if(!analyser)return;const W=micCanvas.clientWidth,H=micCanvas.clientHeight,arr=new Uint8Array(analyser.fftSize);analyser.getByteTimeDomainData(arr);c.clearRect(0,0,W,H);const mid=H/2;c.beginPath();for(let i=0;i<arr.length;i++){const x=i/(arr.length-1)*W,y=mid+(arr[i]-128)/128*H*.42*(1+Number($('[data-mic-sensitivity]')?.value||1));i?c.lineTo(x,y):c.moveTo(x,y)}c.strokeStyle='#9edbd5';c.lineWidth=1.5;c.shadowBlur=16;c.shadowColor='#8fd8cd';c.stroke();c.shadowBlur=0;let sum=0;for(const v of arr)sum+=(v-128)**2;const level=Math.sqrt(sum/arr.length)/128;const meter=$('[data-mic-level]');if(meter)meter.textContent=Math.round(level*100)+'%';raf=requestAnimationFrame(paint)}micButton.addEventListener('click',async()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;cancelAnimationFrame(raf);if(ac)await ac.close();analyser=null;micButton.textContent='开启麦克风';micStatus.textContent='麦克风已关闭';return}try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false});ac=new AudioContext();await ac.resume();analyser=ac.createAnalyser();analyser.fftSize=1024;source=ac.createMediaStreamSource(stream);source.connect(analyser);micButton.textContent='关闭麦克风';micStatus.textContent='正在读取声音 · 音频仅在本机浏览器处理';paint()}catch(err){micStatus.textContent=err.name==='NotAllowedError'?'麦克风权限未开启，请在浏览器设置中允许访问。':'无法访问麦克风，请检查设备与浏览器权限。'}})}
const fieldCanvas=$('[data-field-canvas]'),fieldInput=$('[data-field-word]'),fieldButton=$('[data-field-create]');
if(fieldCanvas&&fieldInput&&fieldButton){const c=fieldCanvas.getContext('2d');let particles=[],W=0,H=0,raf=0;function fit(){const r=fieldCanvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;fieldCanvas.width=W*d;fieldCanvas.height=H*d;c.setTransform(d,0,0,d,0,0)}function make(){const word=(fieldInput.value||'').trim().slice(0,8)||'水';const off=document.createElement('canvas'),o=off.getContext('2d');off.width=600;off.height=180;o.fillStyle='#fff';o.font='100px sans-serif';o.textAlign='center';o.textBaseline='middle';o.fillText(word,300,90);const pixels=o.getImageData(0,0,600,180).data;particles=[];for(let y=0;y<180;y+=5)for(let x=0;x<600;x+=5)if(pixels[(y*600+x)*4+3]>100){particles.push({tx:W/2-300+x,ty:H/2-90+y,x:Math.random()*W,y:Math.random()*H})}if(particles.length>1800)particles=particles.filter((_,i)=>i%2===0)}function draw(){c.clearRect(0,0,W,H);particles.forEach((p,i)=>{p.x+=(p.tx-p.x)*.045;p.y+=(p.ty-p.y)*.045;c.beginPath();c.arc(p.x,p.y,1.2,0,Math.PI*2);c.fillStyle='rgba(159,219,213,'+(.35+.5*Math.sin(i*.1)*Math.sin(i*.1))+')';c.fill()});if(!reduced)raf=requestAnimationFrame(draw)}fit();addEventListener('resize',()=>{fit();if(fieldInput.value)make()});fieldButton.addEventListener('click',()=>{cancelAnimationFrame(raf);make();draw()});fieldInput.addEventListener('keydown',e=>{if(e.key==='Enter')fieldButton.click()});}
})();