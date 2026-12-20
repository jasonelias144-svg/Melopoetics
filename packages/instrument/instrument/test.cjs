'use strict';
const A=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
require('./voice.js');require('./reply.js');
process.chdir(__dirname);
const data=require('../examples/wave-scores.json');
const {render,pcm,wav,patches}=BreathTone,R=Reply34;
const hash=x=>crypto.createHash('sha256').update(new Uint8Array(x)).digest('hex');
for(const rate of [32000,44100,48000]){
 for(const one of [true,false]){
  const a=R.contrast(data.S,true,one,rate),b=R.contrast(data.S,false,one,rate);
  A.equal(hash(pcm(a))===hash(pcm(b)),one);
  const diff=a.map((ch,i)=>ch.reduce((n,x,j)=>n+(x!==b[i][j]),0));
  if(one)A.deepEqual(diff,[0,0]);else A.ok(diff.every(x=>x>rate*.75));
  if(rate===32000)console.log('Equality by channel',one?'one stop':'two stops',a[0].length,diff);
 }
}
for(const ms of [30,900]){
 const patch={...patches.clear,r:ms};
 const z=render(data.H,'H',{patch,mix:.18})[0].subarray(Math.round(1.7*32000),Math.round(1.99*32000));
 A.equal(z.every(x=>x===0),ms===30)
}
let count=0;
for(const test of [[48,48,48,48],[62,65,69,67],[84,72,48,72],[48,84,48,84],[84,84,83,80]]){
 let every=R.replies(test);A.equal(new Set(every.map(x=>x.join(','))).size,256);
 for(let a of every){
  let q=R.score(test,a,75,30);A.equal(q.plain.length,20);
  const lane=k=>q.plain.filter(p=>p[2]===k).map(p=>p[1]);
  A.deepEqual(lane(0),test.concat(test,test));A.deepEqual(lane(1),a.concat(a.map(x=>x+12)));
  A.ok(a.every((n,i)=>[3,4,8,9].includes(test[i]-n)&&n<test[i]&&n+12>test[i]));count++
 }
}
let ex=[62,65,69,67],ans=R.choose(ex,[],0);
A.deepEqual(ans,[58,57,60,64]);
A.notDeepEqual(R.choose(ex,ans,0),ans);
const edit=R.score(ex,ans,75,30);
let wavFile=wav(render(edit,'demo',{patch:patches.nib,mix:.139},44100),44100);
A.equal(wavFile.byteLength,44+Math.round(edit.dur*44100)*4);

A.equal(Buffer.from(wavFile).toString('ascii',0,4),'RIFF');
A.equal(Buffer.from(wavFile).readUInt32LE(24),44100);
let song=Buffer.from(R.midi(edit,6));
A.equal(song.toString('ascii',0,4),'MThd');
A.equal(song.readUInt16BE(12),480);
A.equal(song.readUInt32BE(18),song.byteLength-22);
A.throws(()=>R.replies([0,0,0,0]));
A.throws(()=>R.replies([62,65,'69',67]));
A.throws(()=>R.replies([62,65,69]));
A.deepEqual(R.delta(ex),[3,4,-2]);
A.deepEqual(R.match(ex,[[106,'3 4 -2',26,2,'']]).map(x=>x.model),[106]);
A.equal(Object.keys(data).length,24);
let att=0,heads=0;
for(const [key,s] of Object.entries(data)){
  heads+=s.notes.length;
  att+=s.notes.filter(e=>e[7]>0).length;
  const buf=render(s,key,{mix:s.mix},32000);
  for(const ch of buf)A.ok(ch.every(x=>Number.isFinite(x)&&Math.abs(x)<1)&&ch.some(x=>Math.abs(x)>.05));
}
A.equal(heads,612);A.equal(att,609);
const sig=k=>hash(pcm(render(data[k],k,{mix:data[k].mix})));
A.equal(sig('I'),sig('J'));A.notEqual(sig('K'),sig('L'));A.notEqual(sig('L'),sig('M'));
A.notEqual(sig('N'),sig('O'));
const tones=k=>data[k].notes.filter(e=>!e[14]).slice(0,4).map(e=>e[5]);
A.deepEqual(tones('P'),tones('V').map(v=>v+3));
A.deepEqual(tones('V'),tones('Y'));
const example=require('../examples/pair-1.json');
A.deepEqual(example.answer,ans);A.deepEqual(example.call,ex);
const lessons=require('../examples/figures-79-84.json');
A.deepEqual(lessons.map(w=>w.figure),[79,80,81,82,83,84]);
A.equal(lessons.flatMap(w=>w.writers).length,30);
for(const row of lessons)for(const key of row.keys)A(data[key]);
console.log('OK. All 24 performances. Three sample rates, two forms of exchange, two releases, '+count+' replies, limits and exports.');
if(process.argv[2]==='--render'){
 // Write into a new directory so an earlier take can never be overwritten.
 const dir=fs.mkdtempSync('take-');
 fs.writeFileSync(dir+'/wave.wav',new Uint8Array(wavFile));
 fs.writeFileSync(dir+'/wave.mid',song);
 fs.writeFileSync(dir+'/wave.json',JSON.stringify(example,null,2));
 console.log(dir);
}
