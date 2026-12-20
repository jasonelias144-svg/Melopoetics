'use strict';
const run=require('./try.cjs'),a=require('node:assert/strict');
const b=require('../examples/ground-35.json'),f=require('../examples/figures-85-89.json');
const {pool}=globalThis.Shore35;
const get=(key,p='first')=>JSON.parse(run([key,'pitches',p]));
a.deepEqual(f.map(x=>x.figure),[85,86,87,88,89]);a.equal(f.reduce((v,x)=>v+x.writers.length,0),42);
for(const row of f)for(const k of row.keys)a(Object.hasOwn(b,k));
a.equal(Object.keys(b).length,34);a.equal(pool(b.V11).reduce((n,x)=>n+x.pitches.length,0),78);
a.deepEqual(get('V00').upper,get('V11').upper);
a(get('V12').upper.every((p,i)=>p!==get('V11').upper[i]));
a.notDeepEqual(get('V11').upper,get('V11','last').upper);
a.deepEqual(get('V11','1,1,1,1,1,1,1,1'),get('V11'));
a.equal(get('V11').keys[0],'Breath.html#synth/74.69.67.74');
a.throws(()=>run(['V11','midi','0']));a.throws(()=>run(['__proto__']));
a.throws(()=>run(['X','wav']));a.throws(()=>run(['V11','wav','99,1,1,1,1,1,1,1']));
for(const s of Object.keys(b).filter(n=>n.startsWith('V'))){
 const result=get(s);a.equal(result.bass.length,8);
 a.deepEqual(result.bass.map(t=>t.slice(0,-1)),['G','F♯','E','D','B','C','D','G']);
 a.equal(run([s,'midi']).readUInt16BE(10),3)
}
const wav=run(['V11','wav']);a.equal(wav.readUInt32LE(40)+44,wav.length);
a.equal(Buffer.compare(run(['V00','whole']),run(['V15','whole'])),0);
a.notEqual(Buffer.compare(run(['C','whole']),run(['D','whole'])),0);
a.deepEqual(b.Y.notes.map(e=>e[5]),b.X.notes.map(e=>e[5]+14));
console.log('Passed. 16 parts, 18 trials, 42 accounts, 78 choices, 10 imitated attacks and identical Aria audio.');
