'use strict';
// Render a study to a new folder for import into a DAW.
const data=require('../examples/wave-scores.json'),fs=require('node:fs');
require('./voice.js');
const argument=process.argv[2]||'--list',rate=48000;
if(argument==='--list'){
  for(const [id,s] of Object.entries(data))console.log(id,s.title,'·',s.src,Math.round(s.dur*1000)/1000+'s');
}else if(Object.hasOwn(data,argument)||argument==='--all'){
  const folder=fs.mkdtempSync('reading-');
  const keys=argument==='--all'?Object.keys(data):[argument];
  for(const k of keys){
    const s=data[k],pair=BreathTone.render(s,k,{mix:s.mix},rate);
    fs.writeFileSync(folder+'/'+k+'.wav',new Uint8Array(BreathTone.wav(pair,rate)),{flag:'wx'});
  }
  console.log(folder);
}else{
  console.error('Use --list, --all or one track letter.');
  process.exitCode=2;
}
