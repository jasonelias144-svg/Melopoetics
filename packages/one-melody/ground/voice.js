/* An instrument for the School of Melopoetics. One source for the master, the keys and the phrase maker. */
(function(g){
'use strict';
const tau=2*Math.PI, Hz=n=>440*Math.pow(2,(n-69)/12), lim=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const patches={
 breath:{tone:'vowel',a:64,d:260,s:78,r:265,voices:3},
 nib:{tone:'wire',a:2,d:104,s:26,r:30,voices:1},
 gallery:{tone:'pipe',a:19,d:86,s:88,r:900,voices:1},
 clear:{tone:'pipe',a:9,d:92,s:86,r:64,voices:1}
};
// Spectral models for the vowel stops. Each row has three resonances in Hz.
const vowels=[[580,1080,2430],[415,830,2430],[755,1230,2670],[470,1750,2480]];
const size=2048,memo=new Map();
function wave(key,tone,shape=0){
 const id=[key,tone,shape].join('|');
 if(memo.has(id))return memo.get(id);
 const f=Hz(key), out=new Float32Array(size+1), spec=[0];
 const a=vowels[shape%4],form=(f,c,w)=>Math.exp(-Math.pow((f-c)/w,2));
 let powers=0;
 for(let j=1;j<=Math.min(36,Math.floor(10400/f));j++){
   const h=j*f;
   let gain;
   if(tone==='pipe')gain=[0,1,.34,.14,.09,.024,.032,.02,.011][j]||0;
   else if(tone==='wire')gain=[0,1,.61,.36,.20,.14,.085,.03,.06,.033,.028,.022,.013][j]||0;
   else gain=(.41+1.36*form(h,a[0],168)+1.15*form(h,a[1],205)+.45*form(h,a[2],292))/Math.pow(j,1.12);
   spec.push(gain);powers+=gain*gain;
 }
 for(let j=1;j<spec.length;j++){
   let gain=spec[j]/Math.sqrt(powers);spec[j]=gain;
   if(gain===0)continue;
   for(let i=0;i<size;i++)out[i]+=gain*Math.sin(tau*j*i/size);
 }
 out[size]=out[0];const v={out,spec};memo.set(id,v);return v;
}
function shape(p,t){
 const a=Math.max(.001,p.a*.001),d=Math.max(.001,p.d*.001),s=p.s*.01;
 return t<=a?t/a:t<a+d?1-(1-s)*(t-a)/d:s;
}
function member(p,j,lane){
 // Three small, different pitch centres. Single ranks play in equal temperament.
 return p.voices===1?[0,0,0]:[[-4.7*(p.width??1),-.21,0],[.23*(p.width??1),.03,.39],[4.15*(p.width??1),.2,.84]][j];
}
function pat(note,settings){
 const [on,en,name,who,lyric,n,timbre,d,vel,pan,level,b,blur,fade,lane]=note;
 if(settings)return settings;
 if(timbre===8)return {...patches.clear,a:14,r:115};
 if(timbre===4)return {tone:'wire',a:2,d:300,s:17,r:184,voices:1};
 if(timbre===5)return {tone:'pipe',a:23,d:111,s:72,r:90,voices:1};
 if(timbre<4)return patches.clear;
 return {...patches.breath,voices:1,a:34,r:120};
}
function voice(L,R,rate,note,config,amp,start,stop,rich){
 let [on,en,name,who,lyric,n,timbre,d,vel,pan,level,b,blur,fade,lane]=note;
 if(!d||on>=stop||on+d+config.r*.001<=start)return;
 const keytime=Math.round(d*rate), k1=Math.round((on-start)*rate),freq=Hz(n),
 release=Math.max(1,Math.round(rate*config.r/1000)),
 peak=Math.pow(260/freq,.115)*(.82+vel/480)*level*amp/Math.sqrt(config.voices),
 a=Math.max(1,rate*.001*config.a),dec=Math.max(1,rate*.001*config.d),s=config.s*.01,
 rel0=shape(config,d),total=keytime+release, last=Math.min(total,L.length-k1);
 for(let j=0;j<config.voices;j++){
   let [cents,place,phi]=member(config,j,lane);
   const vocal=config.tone==='vowel',vib=vocal&&rich, vp=2*Math.PI*(4.54+.23*j+lane*.107)/rate,
     {out}=wave(n,config.tone,vocal?(timbre===7?1:timbre===6?0:2):0),
     x=lim(pan+place,-.94,.94),gl=peak*Math.sqrt((1-x)*.5),gr=peak*Math.sqrt((1+x)*.5),
     inc=size*freq/rate*Math.pow(2,cents/1200),fadeAt=.42*keytime,
     scale=vib?.00205:0;
   let phase=size*((phi+.05*lane)%1),drift=1;
   for(let i=0;i<last;i++){
     if(vib && !(i&31))drift=1+scale*Math.min(1,i/(.29*rate))*Math.sin(i*vp+2.3*j+lane*1.3+b*.33);
     let v;
     if(i>=keytime){const r=(total-i)/release;v=rel0*r*r}
     else if(i<a)v=i/a;
     else if(i<a+dec)v=1+(s-1)*(i-a)/dec;
     else v=s;
     if(fade&&i>fadeAt)v*=Math.max(.012,1-(i-fadeAt)/(keytime-fadeAt));
     if(note[16])v*=.75+.25*Math.sin(6*tau*Math.min(i,keytime)/rate);
     const pos=phase|0,q=(out[pos]+(out[pos+1]-out[pos])*(phase-pos))*v;
     if(i+k1>=0){L[i+k1]+=q*gl;R[i+k1]+=q*gr}
     phase+=inc*drift;if(phase>=size)phase-=size;
   }
 }
}
function render(score,key,opts={},rate=32000){
 const begin=opts.begin??0,end=opts.end??score.dur,count=Math.round((end-begin)*rate),
 L=new Float32Array(count),R=new Float32Array(count),rich=key.startsWith('V')&&!opts.patch;
 let mix=opts.mix??(rich?.111:.18);
 for(let e of score.notes){
   if(!e[7]||(opts.lanes&&!opts.lanes.includes(e[14])))continue;
   if(opts.same){e=e.slice();e[9]=0;e[10]=.94;e[8]=78;e[14]=0;e[6]=0}
   let p=pat(e,opts.patch);
   if(rich){
     if(e[6]===4)p={tone:'wire',voices:1,a:1.9,d:263,s:12,r:143};
     else if(e[6]===5)p={tone:'pipe',voices:1,a:17,d:116,s:72,r:120};
     else if(e[6]===6||e[6]===7)p={...patches.breath,a:32,d:172,s:77,r:172,voices:3,width:.65};
     else if(e[6]===0)p={tone:'pipe',voices:1,a:26,d:240,s:68,r:178};
   }
   voice(L,R,rate,e,p,mix,begin,end,rich);
 }
 // Short reflections with finite length. There is no feedback. The study pairs stay dry.
 if(rich){
  const t=Math.round(rate*.043),u=Math.round(rate*.104),k=Math.round(rate*.168);
  const p=Math.round(.216*rate),q=Math.round(.264*rate);
  for(let i=count-1;i>=k;i--){
   if(i>=q){L[i]+=.033*R[i-p]+.02*L[i-q];R[i]-=.024*L[i-p]-.032*R[i-q]}
   L[i]+=.145*R[i-t]+.117*L[i-u]-.058*R[i-k];
   R[i]+=.139*L[i-t]+.104*R[i-u]+.062*L[i-k];
  }
 }
 return [L,R];
}
function pcm(pair,header=0){
 const b=new ArrayBuffer(4*pair[0].length+header),v=new DataView(b);
 for(let j=0;j<pair[0].length;j++)for(let l=0;l<2;l++)v.setInt16(header+4*j+2*l,Math.round(32766*lim(pair[l][j],-1,1)),true);
 return b;
}
function wav(pair,rate){
 const b=pcm(pair,44),v=new DataView(b);
 function str(off,s){for(let i=0;i<s.length;i++)v.setUint8(off+i,s.charCodeAt(i))}
 str(0,'RIFF');v.setUint32(4,b.byteLength-8,true);str(8,'WAVEfmt ');v.setUint32(16,16,true);
 for(let [off,x] of [[20,1],[22,2],[32,4],[34,16]])v.setUint16(off,x,true);
 v.setUint32(24,rate,true);v.setUint32(28,4*rate,true);str(36,'data');v.setUint32(40,b.byteLength-44,true);
 return b;
}
// Live keys use the same partials and envelope. They keep sounding until the key is released.
function startKey(ctx,dest,n,p){
 const tick=ctx.currentTime,gate=ctx.createGain(),src=[];
 const a=Math.max(.001,p.a/1000),d=Math.max(.001,p.d/1000),s=p.s*.01;
 gate.gain.setValueAtTime(0,tick);gate.gain.linearRampToValueAtTime(1,tick+a);gate.gain.linearRampToValueAtTime(s,tick+a+d);
 gate.connect(dest);
 const {spec}=wave(n,p.tone),pw=ctx.createPeriodicWave(new Float32Array(spec.length),new Float32Array(spec),{disableNormalization:true});
 for(let j=0;j<p.voices;j++){
  const [cent,x]=member(p,j,0),o=ctx.createOscillator(),v=ctx.createGain();
  o.frequency.value=Hz(n);o.detune.value=cent;o.setPeriodicWave(pw);
  v.gain.value=.111*Math.pow(260/Hz(n),.115)/Math.sqrt(p.voices);
  o.connect(v);
  if(ctx.createStereoPanner){let pane=ctx.createStereoPanner();pane.pan.value=x;v.connect(pane);pane.connect(gate)}
  else v.connect(gate);
  src.push(o);o.start(tick);
 }
 let active=true;
 return function(silence=false){
  if(!active)return;active=false;
  const now=ctx.currentTime,end=now+(silence?.008:Math.max(.008,p.r/1000)),lev=shape(p,now-tick);
  gate.gain.cancelScheduledValues(now);gate.gain.setValueAtTime(lev,now);
  for(let i=1;i<=16;i++)gate.gain.linearRampToValueAtTime(lev*(1-i/16)**2,now+(end-now)*i/16);
  for(const o of src)o.stop(end+.01);
 };
}
g.BreathTone={Hz,patches,wave,pat,shape,render,pcm,wav,startKey};
})(typeof window==='object'?window:globalThis);
