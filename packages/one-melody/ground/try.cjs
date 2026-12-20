'use strict';
// Run locally. The score is read-only and the only output is written to stdout.
const table=require('../examples/ground-35.json');
require('./voice.js');require('./keep.js');
const {pool,derive,keys,spell,midi}=globalThis.Shore35;
const {render,wav}=globalThis.BreathTone;
function run([code='V11',format='menu',selection='first']){
 if(!Object.hasOwn(table,code))throw new Error('Choose V00 through V15 or a study letter.');
 const score=table[code];
 const file=s=>Buffer.from(wav(render(s,s===score?code:'mine',{mix:s===score?score.gain:.206},44100),44100));
 if(format==='whole')return file(score);
 if(!code.startsWith('V'))throw new Error('Study letters support whole. Use V00 to V15 to pick notes.');
 const menu=pool(score);
 if(format==='menu')return menu.map((r,j)=>[j+1,spell(r.bass),r.pitches.map((n,i)=>(i+1)+' '+spell(n)).join('   ')].join('\t')).join('\n')+'\n';
 const chosen=selection==='first'?Array(8).fill(0):selection==='last'?menu.map(r=>r.pitches.length-1):
   selection.split(',').map(n=>/^[1-9][0-9]*$/.test(n)?Number(n)-1:NaN);
 const s=derive(menu,chosen,88),melody=s.tones.map(e=>e[0]);
 if(format==='midi')return Buffer.from(midi(s));
 if(format==='wav')return file(s);
 if(format==='pitches')return JSON.stringify({code,positions:chosen.map(n=>n+1),upper:melody.map(n=>spell(n)),bass:s.tones.map(e=>spell(e[1])),keys:[keys(melody),keys(melody.slice(4))]},null,2)+'\n';
 throw new Error('Use menu, pitches, whole, midi or wav.');
}
if(require.main===module){
 try{process.stdout.write(run(process.argv.slice(2)))}
 catch(e){console.error(e.message);process.exitCode=1}
}
module.exports=run;
