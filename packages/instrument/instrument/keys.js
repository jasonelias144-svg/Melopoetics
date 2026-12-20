(()=>{
'use strict';
const $=id=>document.getElementById(id),qa=(selector,r=document)=>Array.from(r.querySelectorAll(selector));
const engine=window.BreathTone,noteKit=window.Reply34;
const book = {"H": {"dur": 7.55, "notes": [[0.4, 0.8, "D4", "I", "", 62, 0, 0.4, 76, 0, 1.0, 1, 0, 0, 0, -1], [0.8, 1.2, "F4", "I", "", 65, 0, 0.3999999999999999, 80, 0, 1.0, 1, 0, 0, 0, -1], [1.2, 1.6, "A4", "I", "", 69, 0, 0.40000000000000013, 76, 0, 1.0, 1, 0, 0, 0, -1], [2.0, 2.4, "G4", "I", "", 67, 0, 0.3999999999999999, 76, 0, 1.0, 2, 0, 0, 0, -1], [2.4, 2.8, "E4", "I", "", 64, 0, 0.3999999999999999, 80, 0, 1.0, 2, 0, 0, 0, -1], [2.8, 3.2, "C♯4", "I", "", 61, 0, 0.40000000000000036, 76, 0, 1.0, 2, 0, 0, 0, -1], [3.6, 4.0, "D4", "I", "", 62, 0, 0.3999999999999999, 76, 0, 1.0, 3, 0, 0, 0, -1], [4.0, 4.4, "F4", "I", "", 65, 0, 0.40000000000000036, 80, 0, 1.0, 3, 0, 0, 0, -1], [4.4, 4.8, "A4", "I", "", 69, 0, 0.39999999999999947, 76, 0, 1.0, 3, 0, 0, 0, -1], [5.2, 5.6, "G4", "I", "", 67, 0, 0.39999999999999947, 76, 0, 1.0, 4, 0, 0, 0, -1], [5.6, 6.0, "E4", "I", "", 64, 0, 0.40000000000000036, 80, 0, 1.0, 4, 0, 0, 0, -1], [6.0, 6.4, "C♯4", "I", "", 61, 0, 0.40000000000000036, 76, 0, 1.0, 4, 0, 0, 0, -1]]}};
const gapNames=['Quill','Pipe','Gallery','Choir'];
const button=(name,fn,root)=>{let b=document.createElement('button');b.type='button';b.textContent=name;b.addEventListener('click',fn);root.append(b);return b};
const say=t=>$('status').textContent=t;
let audio=null,live=null,guard=null,dest=null,source=null,token=0,frame=0,heardAt=0,nowPlaying="";
const mouse=new Map(),touches=new Map(),notesDown=new Map();
const crisis=t=>{$('fault').hidden=!t;$('fault').textContent=t||''};
function unlock(){
 try{
  if(!audio||audio.state==='closed'){
   const C=window.AudioContext||window.webkitAudioContext;
   audio=new C();
   if(audio.createDynamicsCompressor){
    guard=audio.createDynamicsCompressor();guard.threshold.value=-9;guard.ratio.value=12;guard.attack.value=.002;guard.release.value=.12;guard.connect(audio.destination)
   }
   live=audio.createGain();live.gain.value=.92;live.connect(guard||audio.destination);
   dest=audio.createGain();dest.connect(audio.destination);
  }
  const done=audio.state==='running'?Promise.resolve():Promise.resolve(audio.resume());
  return done.then(()=>{crisis('');return audio});
 }catch(e){return Promise.reject(e)}
}
function trouble(e){stop();crisis('The audio could not start. Tap a key to try again in a browser that supports Web Audio.');console.warn('Audio did not start',e?.name)}
function liftAll(){
 for(const stopKey of notesDown.values())stopKey(true);
 notesDown.clear();touches.clear();mouse.clear();
 for(let b of qa('#ivory button.down'))b.classList.remove('down');
 if(live&&audio){live.disconnect();live=audio.createGain();live.gain.value=.92;live.connect(guard||audio.destination)}
}
function instant(){
 return source?Math.max(0,audio.currentTime-heardAt):0;
}
function halt(){
 ++token;
 if(frame)cancelAnimationFrame(frame);frame=0;
 if(source){const old=source;source=null;old.onended=null;try{old.stop()}catch{}old.disconnect()}
 nowPlaying="";
 $('reply').textContent='Hear the reply';$('audition').textContent='Play call';$('gap').textContent='Play the rest study';
 qa('#exchange .here').forEach(b=>b.classList.remove('here'));
}
function stop(){halt();liftAll()}
function audioBuffer(arr,rate){
 const b=audio.createBuffer(2,arr[0].length,rate);arr.forEach((r,i)=>b.getChannelData(i).set(r));return b
}
// A playable desk. Keep the notes, the voice that renders them and the clock independently editable.
let hold=false,preset='nib',patch,oct=4,slot=0,call=[62,65,69,67],answer=[],pulse=75;
const map='awsedftgyhujk',natural=[0,2,4,5,7,9,11,12],layout=['nib','clear','gallery','breath'],ranges=['a','d','s','r','width','pulse'];
function controls(){
 const v=n=>+$(n).value;
 patch={tone:engine.patches[preset].tone,voices:engine.patches[preset].voices,a:v('a'),d:v('d'),s:v('s'),r:v('r'),width:v('width')/100};
 pulse=v('pulse');
 $('spreadRow').hidden=patch.voices===1;
 for(let n of ranges)$(n+'-out').textContent=v(n)+(n==='width'||n==='s'?'%':n==='pulse'?' bpm':' ms');
 $('patchName').textContent=gapNames[layout.indexOf(preset)]+'  /  '+patch.voices+(patch.voices===1?' voice':' voices');
 const overlapped=patch.r>400;
 $('tail').textContent=engine.shape(patch,.4)===0?'With sustain at zero the tone has already faded at the lift. Raise sustain to hear the tail.':overlapped?'The release extends '+(patch.r-400)+' ms past the next attack.':patch.r===400?'The release ends at the next attack.':(400-patch.r)+' ms remain between the end of the release and the next key.';
 const sx=ms=>15+ms*.26;
 let p='';
 for(let i=0;i<=2000;i+=4){
  let a=i<400?engine.shape(patch,i/1000):engine.shape(patch,.4)*Math.max(0,1-(i-400)/patch.r)**2;
  p+=(i?' L':'M')+sx(i).toFixed(1)+' '+(96-a*77).toFixed(2);
 }
 $('envelope').innerHTML='<svg role="img" aria-label="The key is held for 400 milliseconds. The shaded interval is the written rest." viewBox="0 0 550 138"><rect x="119" y="10" width="104" height="86" fill="#e7e7e7"/><path d="M15 96H535 M119 9V99M223 9V99" fill="none" stroke="#666" stroke-dasharray="4 4"/><path d="'+p+'" stroke="black" fill="none" stroke-width="3"/><g font-family="Arial,sans-serif" font-size="18"><text x="13" y="122">Strike</text><text x="119" y="122" text-anchor="middle">Lift</text><text x="225" y="122">Next note</text><text x="171" y="31" text-anchor="middle">Rest</text></g></svg>';
}
function choosePreset(k){
 preset=k;const p=engine.patches[k];
 for(const n of ['a','d','s','r'])$(n).value=p[n];
 $('width').value=100;
 for(const el of qa('[data-preset]'))el.setAttribute('aria-pressed',String(el.dataset.preset===k));
 controls()
}
qa('[data-preset]').forEach(b=>b.onclick=()=>choosePreset(b.dataset.preset));
ranges.forEach(n=>$(n).oninput=controls);
function drawCall(){
 const pitches=call.map(noteKit.pitch);
 qa('#call button').forEach((b,i)=>{
  b.textContent=pitches[i];b.setAttribute('aria-pressed',String(i===slot));b.setAttribute('aria-label','Replace note '+(i+1)+', '+pitches[i])
 });
 $('intervals').textContent=noteKit.delta(call).map(v=>v<0?'−'+(-v):v===0?'0':'+'+v).join('   ·   ')+' st';
 graph();
}
for(let i=0;i<4;i++)button('',()=>{if(hold)lockCall(false);slot=i;drawCall()},$('call'));
function graph(){
 const s=noteKit.score(call,answer,pulse,patch.r),arr=s.plain,hi=Math.max(...arr.map(d=>d[1])),lo=Math.min(...arr.map(d=>d[1]));
 let fig='<svg viewBox="0 0 552 167" role="img" aria-label="Three bars. Call, duet below, duet above.">';
 let X=j=>24+46*j,Y=p=>123-106*(p-lo)/Math.max(12,hi-lo);
 for(let j=0;j<12;j++)fig+='<rect x="'+(j*46+1)+'" y="0" width="45" height="138" fill="white" data-idx="'+j+'"/>';
 for(let j=0;j<3;j++){
  const k=184*j;
  fig+='<path stroke="#999" stroke-width=".8" d="M'+k+' 6v127"/><text x="'+(k+92)+'" y="158" text-anchor="middle" font-size="18" font-family="Arial,sans-serif">'+['Your call','Reply below','Reply above'][j]+'</text>';
  for(let l=0;l<2;l++){
   const pts=arr.filter(a=>Math.floor(a[0]/4)===j&&a[2]===l);if(!pts.length)continue;
   fig+='<polyline fill="none" stroke="#111" stroke-width="1.9" '+(l?'stroke-dasharray="5 3"':'')+' points="'+pts.map(([z,n])=>X(z)+','+Y(n)).join(' ')+'"/>';
   pts.forEach(([step,q])=>fig+='<circle cx="'+X(step)+'" cy="'+Y(q)+'" r="5.2" stroke="#111" stroke-width="2" fill="'+(l?'white':'#111')+'"/>')
  }
 }
 $('exchange').innerHTML=fig+'</svg><p class="note">The solid line is yours. The answer plays '+answer.map(noteKit.pitch).join(' · ')+', then repeats one octave higher.</p>';
}
function suggest(v=Math.random()){answer=noteKit.choose(call,answer,v);drawCall()}
function lockCall(f){hold=f;$('holdCall').setAttribute('aria-pressed',String(f));$('holdCall').textContent=f?'Unlock':'Lock';say(f?'The call is locked. The keys play freely.':'The next key replaces a note.') }
$('holdCall').onclick=()=>lockCall(!hold);
function change(n){if(hold)return;call[slot]=n;slot=(slot+1)%4;suggest(.15)}
function resetWave(){call=[62,65,69,67];slot=0;answer=[];suggest(0)}
function labelKey(m){return noteKit.pitch(m)}
function layoutKeys(){
 liftAll();
 const root=$('ivory');root.replaceChildren();
 for(let i=0;i<13;i++){
  const n=12*(oct+1)+i,b=document.createElement('button');b.type='button';b.dataset.key=String(n);
  b.setAttribute('aria-label','Play '+labelKey(n)+', computer key '+map[i].toUpperCase());b.title=labelKey(n)+'  /  '+map[i].toUpperCase();b.setAttribute('aria-keyshortcuts',map[i]);
  if(!natural.includes(i)){b.className='sharp';b.style.left=(natural.filter(e=>e<i).length*12.5-4.05)+'%'}
  else b.textContent=labelKey(n).slice(0,-1);
  b.addEventListener('click',ev=>{if(ev.detail===0){const id='key'+n;attack(n,id);const f=notesDown.get(id);setTimeout(()=>{if(notesDown.get(id)===f)release(id)},460)}});
  root.append(b)
 }
 $('pName').textContent='C'+oct+' – C'+(oct+1);$('lower').disabled=oct<=3;$('higher').disabled=oct>=5
}
$('lower').onclick=()=>{if(oct>3){oct--;layoutKeys()}};
$('higher').onclick=()=>{if(oct<5){oct++;layoutKeys()}};
function release(id){
 const f=notesDown.get(id);if(!f)return;f(false);notesDown.delete(id);
 if(!Array.from(notesDown.values()).some(v=>v.n===f.n))$('ivory').querySelector('[data-key="'+f.n+'"]')?.classList.remove('down')
}
function attack(n,id){
 release(id);
 if(!hold)halt();
 if(notesDown.size>=12)release(notesDown.keys().next().value);
 change(n);$('pName').textContent=labelKey(n);unlock().catch(trouble);
 if(!audio)return;
 try{
  let f=engine.startKey(audio,live,n,patch);f.n=n;notesDown.set(id,f);
  $('ivory').querySelector('[data-key="'+n+'"]')?.classList.add('down');
 }catch(e){trouble(e)}
}
const keys=$('ivory');
keys.addEventListener('pointerdown',ev=>{
 const b=ev.target.closest('[data-key]');if(!b||ev.button!==0)return;ev.preventDefault();
 keys.setPointerCapture?.(ev.pointerId);touches.set(ev.pointerId,+b.dataset.key);attack(+b.dataset.key,ev.pointerId)
});
keys.addEventListener('pointermove',ev=>{
 if(!touches.has(ev.pointerId))return;
 const b=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-key]'),n=b?+b.dataset.key:null;
 if(n!==touches.get(ev.pointerId)){
  release(ev.pointerId);touches.set(ev.pointerId,n);if(n!==null)attack(n,ev.pointerId)
 }
});
for(const evt of ['pointercancel','pointerup','lostpointercapture'])keys.addEventListener(evt,ev=>{touches.delete(ev.pointerId);release(ev.pointerId)});
window.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){stop();return}
 if(ev.repeat||ev.ctrlKey||ev.metaKey||ev.altKey||ev.target?.matches?.('input,select,textarea'))return;
 const i=map.indexOf(ev.key.toLowerCase());
 if(i<0||ev.key.length!==1)return;
 ev.preventDefault();mouse.set(i,true);attack(12*(oct+1)+i,'pc'+i)
});
window.addEventListener('keyup',ev=>{const i=map.indexOf(ev.key.toLowerCase());mouse.delete(i);release('pc'+i)});
window.addEventListener('blur',liftAll);
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)liftAll()});
$('allOff').onclick=()=>{stop();say('All notes off.')};
$('resetWave').onclick=()=>{stop();lockCall(false);resetWave()};
function take(kind='reply'){
 if(kind==='gap')return book.H;
 let take=noteKit.score(call,answer,pulse,patch.r);
 if(kind==='audition'){take.notes=take.notes.filter(e=>e[0]<take.bt[1]);take.dur=take.bt[1]+patch.r/1000+.1}
 return take
}
const optsFor=p=>({mix:p.voices===3?.125:p.tone==='wire'?.139:.174,patch:p});
function demo(kind,force=false){
 if(!force&&nowPlaying===kind){stop();return}
 stop();const t=token,p={...patch},s=take(kind);nowPlaying=kind;$(kind).textContent='Stop';
 unlock().then(()=>{
  if(token!==t)return null;
  return audioBuffer(engine.render(s,'custom',optsFor(p),32000),32000)
 }).then(b=>{
   if(!b||token!==t)return;
   let src=audio.createBufferSource();src.buffer=b;src.connect(dest);source=src;
   src.onended=()=>{if(t===token)halt()};
   heardAt=audio.currentTime;src.start();
   let j=-1;
   if(kind==='gap')return;
   const mark=()=>{
    if(t!==token)return;
    const i=Math.floor(instant()*s.bpm/60);
    if(i!==j){
     qa('#exchange .here').forEach(b=>b.classList.remove('here'));
     $('exchange').querySelector('[data-idx="'+i+'"]')?.classList.add('here');j=i
    }
    frame=requestAnimationFrame(mark)
   };mark()
 }).catch(e=>{if(t===token)trouble(e)})
}
for(let k of ['reply','audition','gap'])$(k).onclick=()=>demo(k);
$('fresh').onclick=()=>{suggest();demo('reply',true)};
for(const [name,val] of [['quick',30],['linger',900]])$(name).onclick=()=>{$('r').value=val;controls();demo('gap',true)};
function save(data,type,extension){
 const a=document.createElement('a');
 const blob=new Blob([data],{type}),link=URL.createObjectURL(blob);
 a.href=link;a.download='Wave-'+call.join('-')+'_'+answer.join('-')+'.'+extension;
 a.textContent='Open '+extension.toUpperCase()+' again';$('saved').replaceChildren(a);
 a.click();
 setTimeout(()=>{URL.revokeObjectURL(link);if(a.isConnected)$('saved').textContent='Generate another copy with the buttons above.'},90000)
}
$('saveWav').onclick=()=>{
 const s=take(),hz=44100,r=engine.render(s,'custom',optsFor(patch),hz);
 let peak=0;for(const row of r)for(const v of row)peak=Math.max(peak,Math.abs(v));
 if(peak>.95)for(const row of r)for(let i=0;i<row.length;i++)row[i]*=.95/peak;
 save(engine.wav(r,hz),'audio/wav','wav')
};
$('saveMidi').onclick=()=>save(noteKit.midi(take(),patch.tone==='vowel'?53:patch.tone==='wire'?6:19),'audio/midi','mid');
$('saveRecipe').onclick=()=>save(JSON.stringify({format:'melopoetics/pair-1',call,answer,preset,controls:Object.fromEntries(ranges.map(r=>[r,+$(r).value]))},null,2),'application/json','json');
$('loadRecipe').onchange=async ev=>{
 const file=ev.target.files[0];if(!file)return;
 try{
  if(file.size>3000)throw Error('too long');
  const r=JSON.parse(await file.text());
  if(r.format!=='melopoetics/pair-1'||!layout.includes(r.preset)||!Array.isArray(r.call)||!Array.isArray(r.answer)||r.answer.length!==4||!r.answer.every(Number.isInteger))throw Error();
  if(!noteKit.replies(r.call).some(a=>r.answer.every((k,i)=>a[i]===k)))throw Error();
  for(const id of ranges){const n=r.controls[id];if(!Number.isInteger(n)||n<+$(id).min||n>+$(id).max)throw Error()}
  stop();lockCall(false);choosePreset(r.preset);call=r.call.slice();answer=r.answer.slice();slot=0;
  for(const n of ranges)$(n).value=r.controls[n];controls();drawCall();
  $('saved').textContent='Your notes and sound are restored.'
 }catch{$('saved').textContent='Choose a settings file saved from this instrument.'}
 ev.target.value=''
};
choosePreset('nib');layoutKeys();resetWave();
})();
