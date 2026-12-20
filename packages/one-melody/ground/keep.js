/* Eight editorial choices over a ground. Inputs are local note arrays, one row per attack.
   The reading, the export and the drawing share the same notes. No audio or storage here. */
(function(g){
'use strict';
const step=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
function spell(n,oct=true){return step[n%12]+(oct?String(Math.floor(n/12)-1):'')}
function pool(s){
 if(s.bt.length!==9)throw Error('Choose an eight-bar miniature.');
 return Array.from({length:8},(_,i)=>{
  const all=s.notes.filter(e=>e[11]===i+1),low=all.find(e=>e[14]===s.labels.length-1);
  const lane=Math.min(...all.filter(e=>e[14]<s.labels.length-1).map(e=>e[14]));
  const top=all.filter(e=>e[14]===lane);
  if(!top.length||!low)throw Error('The line is incomplete.');
  return {bass:low[5],pitches:top.map(e=>e[5]),times:top.map(e=>e[0]),lane}
 })
}
function read(rows,choices){
 if(rows.length!==8||choices.length!==8)throw Error('Eight bars required.');
 return rows.map(({pitches,bass},j)=>{
  let i=choices[j];
  if(!Number.isInteger(i)||i<0||i>=pitches.length)throw Error('Unknown position.');
  return [pitches[i],bass]
 })
}
function derive(rows,choices,tempo=88){
 if(!Number.isFinite(tempo)||tempo<40||tempo>180)throw Error('Out of range.');
 const tones=read(rows,choices),span=180/tempo,notes=[],bt=Array.from({length:9},(_,i)=>i*span);
 tones.forEach((pair,j)=>pair.forEach((n,lane)=>{
  notes.push([j*span,(j+1)*span,spell(n),lane?'B':'S','',n,lane?4:5,span-.067,80,lane?.25:-.23,lane?.68:.94,j+1,0,+(j===7),lane,-1,0])
 }));
 return {tones,tempo,bt,notes,dur:span*8+.38,labels:['Your line','Bass'],title:'Your eight notes',first:1}
}
function midi(s){
 // Format 1, one tempo track and two independent voices in 3/4.
 const text=t=>Array.from(t,c=>c.charCodeAt(0)),
  uint=(n,l=4)=>Array.from({length:l},(_,i)=>(n>>>((l-i-1)*8))&255),
  vl=n=>{let a=[n&127];while((n>>>=7)>0)a.unshift(128|(n&127));return a},
  chunk=(tag,d)=>[...text(tag),...uint(d.length),...d],
  track=a=>chunk('MTrk',[...a,...vl(1440*8),255,47,0]),
  head=chunk('MThd',[0,1,0,3,1,224]),mpq=Math.round(60000000/s.tempo),
  time=track([0,255,88,4,3,2,24,8,0,255,89,2,1,0,0,255,81,3,...uint(mpq,3)]);
 const body=[];
 for(let j=0;j<2;j++){
   const name=text(j?'Bass':'My eight notes');
   const data=[0,255,3,name.length,...name,0,192+j,j?46:73];
   let pause=0;
   for(const pair of s.tones){
    const n=pair[j];
    if(!Number.isInteger(n)||n<0||n>127)throw Error('Bad MIDI pitch.');
    data.push(...vl(pause),144+j,n,j?65:82,...vl(1392),128+j,n,0);
    pause=48
   }
   body.push(...chunk('MTrk',[...data,...vl(pause),255,47,0]))
 }
 return new Uint8Array([...head,...time,...body]);
}
function copyAnswer(z,svg) {
 const s=JSON.parse(JSON.stringify(z)),notes=s.notes.filter(e=>e[14]===0);
 if(notes.length!==10||notes[2][5]!==73)throw Error('Check the third pitch of the reply.');
 notes[2][2]='C5';notes[2][5]=72;s.pgs[0].svg=svg;
 s.title='One note changed';s.src='Study after Bach';s.slug='one-note-changed';
 return s
}
function shape(s){return s.tones.map(e=>e[0]).join('.')}
function keys(list){return 'Breath.html#synth/'+list.slice(0,4).join('.')}
g.Shore35={spell,pool,read,derive,midi,copyAnswer,shape,keys};
})(typeof window==='object'?window:globalThis);
