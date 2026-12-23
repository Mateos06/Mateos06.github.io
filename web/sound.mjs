// Optional workshop sound. Everything is synthesised, nothing is downloaded, and it only runs after the visitor turns it on.
const places={visor:[-3.42,1.45,1.56],rings:[.51,1.31,-5.63],arm:[-6.35,1.6,-3.47],jarvis:[1.82,1.615,.48],rift:[.51,1.31,-5.63],core:[-8.75,2.3,-5],vault:[-8.75,1.75,-9.66],lever:[7.05,1.03,-5],data:[-8.25,1.22,4.95],fire:[-3.75,1.2,-7.3],fire2:[3.75,1.2,12.4]};
const palettes={workshop:{air:[420,.10],hums:[['rings',[55,110.4,165.2],.05],['jarvis',[146.8,220.4],.022]]},
  fortress:{air:[210,.17],hums:[['core',[41.2,61.9,82.6,123.9],.10],['data',[73.4,110.3],.028]]}};
export function createSound(ear,kind='workshop'){
  const palette=palettes[kind];
  const ctx=new AudioContext(),out=ctx.createGain(),limit=ctx.createDynamicsCompressor();out.gain.value=0;out.connect(limit).connect(ctx.destination);
  const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=noise.getChannelData(0);let last=0;for(let i=0;i<d.length;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*3.2;}
  for(let i=0,n=ctx.sampleRate*.25|0;i<n;i++){const k=i/n;d[i]=d[i]*k+d[d.length-n+i]*(1-k);}
  const loop=()=>{const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;s.loopEnd=3.75;return s;};
  const filter=(type,f,q=1)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b;};
  const level=v=>{const g=ctx.createGain();g.gain.value=v;return g;};
  const spot=(name,ref=1.1)=>{const p=new PannerNode(ctx,{panningModel:'HRTF',distanceModel:'inverse',refDistance:ref,rolloffFactor:1.5,positionX:places[name][0],positionY:places[name][1],positionZ:places[name][2]});p.connect(out);return p;};
  const air=loop();air.connect(filter('lowpass',palette.air[0])).connect(level(palette.air[1])).connect(out);air.start();
  if(kind==='fortress')for(const [name,rate] of [['fire',1.35],['fire2',1.1]]){const s=loop(),swell=level(.30),lfo=ctx.createOscillator();s.playbackRate.value=rate;lfo.frequency.value=2.3*rate;lfo.connect(level(.09)).connect(swell.gain);s.connect(filter('bandpass',620,.7)).connect(swell).connect(spot(name,.8));s.start();lfo.start();}
  for(const [name,freqs,gain] of palette.hums){const bus=level(gain);bus.connect(spot(name));freqs.forEach((f,i)=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f;o.connect(level(1/(i+1))).connect(bus);o.start();});}
  function servo(name,from,to,time,gain){const t=ctx.currentTime,p=spot(name),env=level(0),tone=ctx.createOscillator(),band=filter('bandpass',900,2.2),hiss=loop(),air=filter('bandpass',2600,1.4);
    tone.type='sawtooth';tone.frequency.setValueAtTime(from,t);tone.frequency.linearRampToValueAtTime(to,t+time*.35);tone.frequency.linearRampToValueAtTime(from*.9,t+time);
    env.gain.linearRampToValueAtTime(gain,t+.06);env.gain.setValueAtTime(gain,t+time*.8);env.gain.linearRampToValueAtTime(0,t+time);
    tone.connect(band).connect(level(.35)).connect(env);hiss.connect(air).connect(level(1.2)).connect(env);env.connect(p);tone.start(t);hiss.start(t);tone.stop(t+time+.05);hiss.stop(t+time+.05);latch(p,t,gain);latch(p,t+time*.96,gain*1.5);hiss.onended=()=>setTimeout(()=>p.disconnect(),400);}
  function latch(p,t,gain){for(const [f,k] of [[190,1],[1240,.4],[2870,.18]]){const o=ctx.createOscillator(),g=level(0);o.frequency.value=f;g.gain.setValueAtTime(gain*k,t);g.gain.exponentialRampToValueAtTime(.0001,t+.13);o.connect(g).connect(p);o.start(t);o.stop(t+.14);}}
  // A struck body of metal, stone or glass: partials with their own decay.
  function strike(to,partials,gain,decay){const t=ctx.currentTime;for(const [f,k,d=1] of partials){const o=ctx.createOscillator(),g=level(0);o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain*k,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+decay*d);o.connect(g).connect(to);o.start(t);o.stop(t+decay*d+.05);}}
  function surge(to,from,peak,time,gain){const t=ctx.currentTime,s=loop(),b=filter('bandpass',from,1.1),g=level(0);b.frequency.setValueAtTime(from,t);b.frequency.exponentialRampToValueAtTime(peak,t+time*.7);b.frequency.exponentialRampToValueAtTime(from,t+time);g.gain.linearRampToValueAtTime(gain,t+time*.65);g.gain.linearRampToValueAtTime(0,t+time);s.connect(b).connect(g).connect(to);s.start(t);s.stop(t+time+.05);}
  let timer=0,on=false;
  function hear(){const e=ear();if(!e)return;const l=ctx.listener,t=ctx.currentTime,set=(k,v)=>l[k]?.setTargetAtTime(v,t,.06);
    if(l.positionX){['X','Y','Z'].forEach((a,i)=>{set('position'+a,e.at[i]);set('forward'+a,e.forward[i]);set('up'+a,i===1?1:0);});}else{l.setPosition(...e.at);l.setOrientation(...e.forward,0,1,0);}}
  const visible=()=>{if(on)document.hidden?ctx.suspend():ctx.resume();};document.addEventListener('visibilitychange',visible);
  return {
    get state(){return ctx.state;},
    async set(v){on=v;clearInterval(timer);if(v){await ctx.resume();hear();timer=setInterval(hear,80);}out.gain.setTargetAtTime(v?.8:0,ctx.currentTime,.25);if(!v)setTimeout(()=>{if(!on&&ctx.state!=='closed')ctx.suspend();},1200);},
    cue(name){if(!on)return;if(name==='visor')servo('visor',170,330,1.7,.16);if(name==='rings')servo('rings',90,150,1.5,.16);if(name==='arm')for(let i=0;i<6;i++)setTimeout(()=>on&&servo('arm',120+i*14,230+i*10,1.7,.13),i*2150);
      if(name==='rift'){servo('rift',80,210,2.4,.18);surge(out,90,900,3.6,1.5);}
      if(name==='step')strike(out,[[62,1],[93,.5,.6]],.10,.5);
      if(name==='lift')strike(out,[[523,.5],[784,.3,.8],[1318,.14,.5]],.05,1.6);
      if(name==='vault'){servo('vault',46,74,1.9,.20);strike(spot('vault'),[[58,1],[121,.6,.7],[287,.25,.4]],.4,1.8);}
      if(name==='lever'){strike(spot('lever'),[[140,1,.4],[410,.5,.25],[1180,.2,.15]],.35,.8);surge(spot('lever'),120,620,1.9,.8);}},
    dispose(){on=false;clearInterval(timer);document.removeEventListener('visibilitychange',visible);out.gain.setTargetAtTime(0,ctx.currentTime,.12);setTimeout(()=>ctx.close().catch(()=>{}),700);}
  };
}
