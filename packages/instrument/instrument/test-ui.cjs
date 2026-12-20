'use strict';
// Functional DOM and transport tests. Use the real audio renderer, a controlled clock and an in-memory sound device.
const fs=require('fs'),A=require('node:assert/strict'),{JSDOM,VirtualConsole}=require('jsdom');
process.chdir(__dirname);
async function trial(page){
 const errs=[],vc=new VirtualConsole(),played=[],osc=[],written=[],streams=new Map();let ctx,stamp=0,now,nextId=0;
 vc.on('jsdomError',e=>errs.push(e.message));vc.on('warn',s=>errs.push(s));
 class Knob{setValueAtTime(v,t){A(Number.isFinite(v+t))}linearRampToValueAtTime(v,t){A(Number.isFinite(v+t))}cancelScheduledValues(){}}
 class Node{connect(n){A(n);return n}disconnect(){}}
 class Audio{
  constructor(){ctx=this;ctx.currentTime=0;ctx.state='suspended';this.destination=new Node()}
  resume(){this.state='running';return Promise.resolve()}
  createGain(){return Object.assign(new Node(),{gain:new Knob()})}
  createStereoPanner(){return Object.assign(new Node(),{pan:new Knob()})}
  createPeriodicWave(a,b){A.equal(a.length,b.length);A(b.some(x=>x!==0));return {a,b}}
  createOscillator(){const o=Object.assign(new Node(),{frequency:new Knob(),detune:new Knob(),setPeriodicWave(){},start(){o.on=true},stop(){o.on=false}});osc.push(o);return o}
  createBuffer(n,m,h){const buf={length:m,numberOfChannels:n,duration:m/h,channels:[new Float32Array(m),new Float32Array(m)],getChannelData(j){return this.channels[j]}};return buf}
  createBufferSource(){let o=Object.assign(new Node(),{start(t=0,x=0){A(o.buffer);A(x>=0&&x<=o.buffer.duration);played.push(o);o.active=true;o.t0=x},stop(){o.active=false}});return o}
 }
 let dom=new JSDOM(fs.readFileSync(page,'utf8').replace(/<script src="(voice|reply|keys)\.js"><\/script>/g,(_,id)=>'<script>'+fs.readFileSync(id+'.js','utf8')+'</script>'),{url:'https://local.invalid/',runScripts:'dangerously',virtualConsole:vc,beforeParse(w){
  w.scrollTo=()=>{};w.Blob=Blob;w.TextDecoder=TextDecoder;w.AudioContext=Audio;w.Math=Math;
  w.requestAnimationFrame=f=>{now=f;return ++stamp};w.cancelAnimationFrame=()=>{now=null};
  w.URL.createObjectURL=b=>{let id='blob:test-'+(++nextId);streams.set(id,b);return id};w.URL.revokeObjectURL=id=>streams.delete(id);
  w.HTMLAnchorElement.prototype.click=function(){if(this.download)written.push([this.download,streams.get(this.href)])};
 }});
 const w=dom.window,d=w.document,$=id=>d.getElementById(id),qa=s=>Array.from(d.querySelectorAll(s)),click=id=>{A($(id),id);$(id).click()};
 function frame(s){ctx.currentTime+=s;if(now)now()}
 const turn=async()=>{await new Promise(resolve=>setImmediate(resolve));A.deepEqual(errs,[]);A($('fault').hidden,$('fault').textContent)};
 function end(){let n=played.at(-1);A(n.active);n.active=false;n.onended()}
 function keys(){return qa('#call button').map(x=>x.textContent).join('-')}
 const firstCall='D4-F4-A4-G4';
 try{
 await turn();A.equal(qa('#ivory button').length,13);A.equal(keys(),firstCall);
 click('holdCall');w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'a'}));A.equal(keys(),firstCall);A(osc.at(-1).on);
 w.dispatchEvent(new w.KeyboardEvent('keyup',{key:'a'}));A(!osc.at(-1).on);
 click('holdCall');qa('[data-preset]')[3].click();A(!$('spreadRow').hidden);A.equal($('r').value,'265');
 const touch=(kind,i,id)=>{let n=qa('#ivory button')[i],e=new w.Event(kind,{bubbles:true,cancelable:true});Object.assign(e,{pointerId:id,button:0});n.dispatchEvent(e)};
 touch('pointerdown',0,5);touch('pointerdown',2,6);A.equal(osc.filter(o=>o.on).length,6);touch('pointerup',0,5);touch('pointercancel',2,6);A(!osc.some(o=>o.on));A.notEqual(keys(),firstCall);
 click('lower');A.equal(qa('#ivory button')[0].dataset.key,'48');A($('lower').disabled);click('higher');click('resetWave');
 A.equal(keys(),firstCall);
 click('reply');await turn();frame(1);A(qa('#exchange .here').length===1);
 let before=$('exchange').textContent;click('fresh');await turn();A.notEqual($('exchange').textContent,before);end();
 click('quick');await turn();A.equal($('r').value,'30');A($('tail').textContent.includes('370'));end();click('linger');await turn();A($('tail').textContent.includes('500'));end();
 $('a').value=101;$('a').dispatchEvent(new w.Event('input'));A.equal($('a-out').textContent,'101 ms');
 click('saveMidi');click('saveWav');click('saveRecipe');await turn();
 A.deepEqual(written.map(([n,b])=>b.type),['audio/midi','audio/wav','application/json']);
 const wav=Buffer.from(await written[1][1].arrayBuffer());A.equal(wav.toString('ascii',0,4),'RIFF');A.equal(wav.length,wav.readUInt32LE(40)+44);
 const r=await written[2][1].text();A.equal(JSON.parse(r).controls.a,101);click('resetWave');
 await $('loadRecipe').onchange({target:{files:[new Blob([r])]}});A($('saved').textContent.includes('restored'));click('saveRecipe');A.equal(await written.at(-1)[1].text(),r);
 await $('loadRecipe').onchange({target:{files:[new Blob(['{"format":"bad"}'])]}});A($('saved').textContent.includes('Choose'));
 click('audition');await turn();A(played.at(-1).active);click('allOff');A(!played.at(-1).active);
 click('reply');click('allOff');await turn();A(!played.at(-1).active);
 console.log('OK. Chords, cancel, locking, octave, three bars, release times, WAV, MIDI, settings round trip and error handling.');
 }finally{dom.window.close()}
}
trial('index.html').catch(e=>{console.error(e);process.exitCode=1});
