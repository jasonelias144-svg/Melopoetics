/* A four-note reply. The second singer must fit on either side of the call.
   All times in this file are relative to the start of this one take. */
(function(g){
'use strict';
const names=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const pitch=n=>names[(n+1200)%12]+(Math.floor(n/12)-1);
const delta=a=>a.slice(1).map((n,i)=>n-a[i]);
const token=a=>delta(a).join(' ');
function match(call,index){
 const key=token(call);
 return index.filter(([_,s])=>s===key||s.startsWith(key+' ')).map(([model,s,page,col,flag])=>({model,page,col,flag,full:s===key}));
}
function replies(call){
 if(call.length!==4||call.some(n=>!Number.isInteger(n)||n<48||n>84))throw Error('Play four notes between C3 and C6.');
 // Thirds and sixths exchange places when the answer rises an octave. Prefer gentle motion.
 // The tonic is only a guess. Prefer Dorian or minor/major scales which fit the input.
 // Bias toward the first note as center, but let chromatic calls override it.
 const pool=[],modes=[[0,2,3,5,7,8,10],[0,2,4,5,7,9,11],[0,2,3,5,7,9,10]];
 const fits=[];
 for(let offset=0;offset<12;offset++)for(let m=0;m<modes.length;m++){
  const pitchClasses=new Set(modes[m].map(n=>(n+call[0]+offset)%12));
  const error=call.filter(n=>!pitchClasses.has(n%12)).length;
  fits.push([error*10+(offset?2:0)+(m===2?.25:0),pitchClasses]);
 }
 const scale=fits.sort((a,b)=>a[0]-b[0])[0][1];
 function take(answer,cost){
  const i=answer.length;
  if(i===4){pool.push([cost,answer]);return}
  for(const d of [3,4,8,9]){
   const n=call[i]-d;
   let add=scale.has(n%12)?0:5.7;
   if(i){
    let leap=n-answer[i-1],jump=call[i]-call[i-1];
    add+=.75*Math.abs(leap)+.79*Math.max(0,Math.abs(leap)-4);
    if(leap*jump<0)add-=2.4;
    if(leap===jump)add+=.45;
    if(leap===0&&jump===0)add+=1;
    if(i===3&&Math.abs(leap)<=2)add-=.7;
   }
   take(answer.concat(n),cost+add);
  }
 }
 take([],0);
 return pool.sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
}
function choose(call,last,coin){
 const a=replies(call).slice(0,16).filter(x=>x.join('/')!==last.join('/'));
 return a[Math.max(0,Math.min(a.length-1,Math.floor(coin*a.length)))];
}
function score(call,answer,bpm,release){
 const notes=[],beat=60/bpm,bt=[0,4*beat,8*beat,12*beat],plain=[];
 const row=(k,m,lane)=>{
  const on=k*beat,en=(k+1)*beat;
  notes.push([on,en,pitch(m),lane?'II':'I','',m,lane?7:6,beat,76,lane?.35:-.35,lane?.88:1,1+Math.floor(k/4),0,0,lane]);
  plain.push([k,m,lane]);
 };
 for(let i=0;i<12;i++){
  row(i,call[i%4],0);
  if(i>=4)row(i,answer[i%4]+(i>=8?12:0),1);
 }
 return {notes,plain,bt,bpm,dur:bt[3]+release*.001+.06};
}
function midi(s,program=53){
 const enc=t=>Array.from(t,v=>v.charCodeAt(0)),n2=x=>[x>>8&255,x&255],n4=x=>[x>>>24,x>>16&255,...n2(x)];
 const tick=480,us=Math.round(60000000/s.bpm),q=[0,255,81,3,...n4(us).slice(1),0,255,88,4,4,2,24,8];
 const put=(a,t)=>{q.push(...(t?[0x83,96]:[0]),...a)};
 for(let i=0;i<2;i++){put([192+i,program]);put([176+i,10,i===0?44:83])}
 for(let k=0;k<=12;k++){
  let wait=k>0;
  for(const [step,midi,lane] of s.plain.filter(z=>z[0]===k-1)){put([128+lane,midi,0],wait);wait=false}
  for(const [step,midi,lane] of s.plain.filter(z=>z[0]===k)){put([144+lane,midi,lane?67:76],wait);wait=false}
 }
 put([255,47,0]);
 return new Uint8Array([...enc('MThd'),...n4(6),...n2(0),...n2(1),...n2(tick),...enc('MTrk'),...n4(q.length),...q]);
}
// Exchange or reattack? The pitch pair and beat grid match in both scores.
// Equalise every audible source parameter, then sort by pitch to eliminate even
// floating point differences from changing the order of addition.
function contrast(s,trade,one,rate=32000){
 const notes=s.notes.map(row=>{
  const e=row.slice();
  if(!trade&&e[0]===s.notes[4][0]){
   e[5]=e[14]===0?65:69;
   e[2]=pitch(e[5]);
  }
  return e
 });
 if(one)notes.sort((a,b)=>a[0]-b[0]||a[5]-b[5]);
 return g.BreathTone.render({notes:notes,dur:s.dur},'S',{mix:.28,same:one},rate);
}

g.Reply34={contrast,pitch,delta,match,replies,choose,score,midi};
})(typeof window==='object'?window:globalThis);
