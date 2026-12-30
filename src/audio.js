// Render independent, local sound effects. No recordings or music are loaded.
const sound=(()=>{
  let ctx,bus;
  const sr=24000,tau=Math.PI*2,lanes=new Map();
  const random=Math.random,signed=()=>random()*2-1;
  function start(){
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext;
      ctx=new Audio();
      bus=ctx.createGain();bus.gain.value=.76;bus.connect(ctx.destination);
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  function fadeEnds(d){
    const n=sr*.012|0;
    for(let i=0;i<n;i++){d[i]*=i/n;d[d.length-i-1]*=i/n}
  }
  // Air filtered through a sash, two independent wet panes and resonant sill impacts.
  function rain(){
    const length=sr*13,buf=ctx.createBuffer(2,length,sr);
    for(let ch=0;ch<2;ch++){
      const d=buf.getChannelData(ch);
      let air=0,wall=0,roof=0;
      for(let i=0;i<length;i++){
        air+=.48*(signed()-air);wall+=.068*(air-wall);roof+=.009*(wall-roof);
        const u=i/length*tau;
        d[i]=(.053*(air-wall)+.114*wall+.20*roof)*(1+.116*Math.sin(2*u)+.086*Math.sin(5*u+ch));
      }
      for(let k=0;k<1140;k++){
        const at=Math.floor(random()*length),near=k<145;
        const f=(near?360+random()*870:1100+random()*2500)*tau/sr;
        const amp=near?.014+random()**3*.078:.008+random()*.021;
        const decay=near?120+random()*320:32+random()*115;
        for(let j=0;j<decay*4;j++){
          const q=j/decay;
          d[(at+j)%length]+=amp*Math.exp(-q)*(signed()*.45+Math.sin(f*j*(1+.052*q))*.55);
        }
      }
      fadeEnds(d);
    }
    return {buffer:buf};
  }
  // A low turbulent draft and clusters of wood splitting under pressure.
  function hearth(){
    const buf=ctx.createBuffer(1,19*sr,sr),d=buf.getChannelData(0),marks=[];
    let a=0,b=0,c=0,breath=0;
    for(let i=0;i<d.length;i++){
      a+=(signed()-a)*.066;b+=(a-b)*.033;c+=(b-c)*.012;
      breath+=.00042*(signed()-breath);
      d[i]=((b-c)*.36+(a-b)*.033)*(.72+Math.min(.83,Math.abs(breath)*21));
    }
    function split(at,amp,wood){
      const f=tau*(wood?128+random()*220:740+random()*2870)/sr;
      const len=wood?480+random()*590:38+random()*106;
      const tone=f*(1.45+random());
      let e=1,loss=Math.exp(-1/len),p=0;
      for(let j=0;j<len*5;j++){
        const bang=Math.exp(-j/(wood?21:9));
        p+=(signed()-p)*.58;
        d[(at+j)%d.length]+=amp*(bang*p*1.4+e*(.32*Math.sin(f*j)+.13*Math.sin(tone*j)*e+.66*p));
        e*=loss;
      }
    }
    for(let k=0;k<45;k++){
      const at=Math.floor(random()*d.length),big=k<15;
      if(big){marks.push(at/sr);split(at,.078+random()*.13,true)}
      const n=1+Math.floor(random()*(big?12:5));
      for(let j=0;j<n;j++){
        const pos=at+Math.floor(sr*random()**2*(big?.38:.105));
        split(pos,(.023+.123*random()**3)*(big?1:.67),false);
      }
    }
    for(let i=0;i<270;i++)split(Math.floor(random()*d.length),.007+.019*random(),false);
    for(let i=0;i<d.length;i++)d[i]=d[i]/(1+Math.abs(d[i])*.72);
    fadeEnds(d);
    return {buffer:buf,marks};
  }
  // 33 1/3 rpm. A scratch returns every revolution, loose dust does not.
  function vinyl(){
    const turn=43200,buf=ctx.createBuffer(1,turn*9,sr),d=buf.getChannelData(0);
    let bass=0,flow=0,grain=0;
    for(let i=0;i<d.length;i++){
      const t=i/sr,phase=i*tau/turn;
      bass+=.029*(signed()-bass);flow+=.009*(bass-flow);grain+=.5*(signed()-grain);
      d[i]=(.072*(bass-flow)+.012*grain)*(.86+.18*Math.sin(phase)+.08*Math.sin(phase*3.0))
        +.0048*Math.sin(tau*50*t+.1*Math.sin(phase))+.0019*Math.sin(tau*100*t);
    }
    function tic(at,v){
      const sign=random()>.5?1:-1;
      for(let j=0;j<222;j++){
        const impulse=(Math.cos(j*.594)*.42+Math.cos(j*1.23)*.19+signed()*.35)*Math.exp(-j/15);
        d[(at+j)%d.length]+=v*sign*(impulse+.27*Math.sin(j*.106)*Math.exp(-j/45));
      }
    }
    for(let rev=0;rev<9;rev++){
      const start=turn*rev+13888;
      tic(start,.109+random()*.064);tic(start+398,.057);
      for(let j=0;j<13;j++)tic(start+(random()*1350|0),.023+random()*.038);
      for(let j=0;j<92;j++)tic((random()*turn|0)+rev*turn,.009+random()**5*.097);
    }
    fadeEnds(d);return {buffer:buf};
  }
  function needle(lane){
    const b=ctx.createBuffer(1,Math.floor(sr*.46),sr),d=b.getChannelData(0);
    for(let j=0;j<d.length;j++){
      const s=j/sr;
      d[j]=.125*Math.sin(tau*91*s)*Math.exp(-s*37)+signed()*.23*Math.exp(-s*420)
        +signed()*.039*Math.exp(-Math.abs(s-.11)*51)+.038*Math.sin(tau*152*s)*Math.exp(-Math.abs(s-.045)*90);
    }
    const src=ctx.createBufferSource();src.buffer=b;src.connect(lane.level);src.start(ctx.currentTime+.08);
    src.onended=()=>src.disconnect();
  }
  function flare(){
    const lane=lanes.get('hearth');
    if(!lane?.source)return 0;
    const t=(ctx.currentTime-lane.zero)%lane.buffer.duration;
    let power=0;
    for(const m of lane.marks)if(t>=m&&t<m+.47)power+=Math.exp(-(t-m)*7);
    return Math.min(1,power);
  }
  function ramp(g,to,time=.056){
    const t=ctx.currentTime;
    g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(to,t,time);
  }
  // Across the bay, the rain is wide and diffuse. The other two sources
  // sit on the hearth and the record cabinet, with a deliberately narrow pan.
  let listenerX=979,span=1500;
  const origin={rain:777,hearth:1512,vinyl:1801};
  function locate(id,lane,instant=false){
    const side=(origin[id]-listenerX)/Math.max(540,span*.7);
    const v=Math.tanh(side)*(id==='rain'?.19:.43);
    if(!lane.pan||!instant&&Math.abs(v-lane.position)<.012)return;
    lane.position=v;
    if(instant)lane.pan.pan.value=v;
    else lane.pan.pan.setTargetAtTime(v,ctx.currentTime,.075);
  }
  function listener(x,width){
    if(x===listenerX&&span===width)return;
    listenerX=x;span=width;
    for(const [id,lane] of lanes)if(lane.source)locate(id,lane);
  }
  function fabric(v,instant=false){
    const lane=lanes.get('rain');
    if(!lane||!instant&&(!lane.source||Math.abs(lane.open-v)<.016&&v>0&&v<1))return;
    lane.open=v;
    // Heavy linen absorbs the high patter before the lower roof noise.
    const cutoff=1600+v**.7*8400,amount=.69+.31*Math.sqrt(v);
    if(instant){
      lane.filter.frequency.value=cutoff;lane.room.gain.value=amount;
    }else{
      const t=ctx.currentTime;
      lane.filter.frequency.setTargetAtTime(cutoff,t,.055);
      lane.room.gain.setTargetAtTime(amount,t,.07);
    }
  }
  function toggle(id,on,restart=false){
    let lane=lanes.get(id);
    try{
      if(on){
        start();
        if(!lane){
          const level=ctx.createGain();level.gain.value=0;
          const pan=ctx.createStereoPanner?.();
          let tail=level,filter,room;
          if(id==='rain'){
            filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=-3;
            room=ctx.createGain();tail=level.connect(filter).connect(room);
          }
          if(pan)tail=tail.connect(pan);
          tail.connect(bus);
          lane={level,pan,filter,room,...({hearth,vinyl,rain})[id]()};lanes.set(id,lane);
        }
        const fresh=!lane.source;
        if(fresh){
          locate(id,lane,true);if(id==='rain')fabric(curtains.lightLevel,true);
          const src=ctx.createBufferSource();src.buffer=lane.buffer;src.loop=true;
          const pos=id==='vinyl'?0:random()*lane.buffer.duration;
          src.connect(lane.level);src.start(0,pos);lane.zero=ctx.currentTime-pos;lane.source=src;
        }
        ramp(lane.level,1,id==='vinyl'?.015:.086);
        if(id==='vinyl'&&(fresh||restart))needle(lane);
      }else if(lane?.source){
        const src=lane.source;
        ramp(lane.level,0,.027);src.stop(ctx.currentTime+.19);
        src.onended=()=>src.disconnect();lane.source=null;
      }
    }catch(err){console.warn(err);return false}
    const input=document.querySelector('[data-sound="'+id+'"]');
    input.setAttribute('aria-pressed',String(on));
    get('sounds').classList.toggle('audible',!!get('mixer').querySelector('[aria-pressed=true]'));
    if(id==='vinyl'){
      actions.motor(on);
      const control=get('stylus');
      control.setAttribute('aria-pressed',String(on));
      control.querySelector('span').textContent=on?'抬起唱针':'落下唱针';
    }
    return true;
  }

  function pluck(hz){
    try{
      start();
      const rate=ctx.sampleRate,buf=ctx.createBuffer(1,Math.floor(rate*1.8),rate),d=buf.getChannelData(0);
      const len=Math.round(rate/hz);
      for(let i=0;i<len;i++)d[i]=(Math.random()-.5)*.24;
      for(let i=len;i<d.length;i++){
        d[i]=.496*(d[i-len]+d[i-len+1]);
        if(i>d.length-1500)d[i]*=(d.length-i)/1500;
      }
      const src=ctx.createBufferSource();src.buffer=buf;
      const wood=ctx.createBiquadFilter();wood.frequency.value=2600;wood.type='lowpass';
      src.connect(wood).connect(bus);src.onended=()=>{src.disconnect();wood.disconnect()};src.start();
    }catch(err){console.warn(err)}
  }
  document.addEventListener('visibilitychange',()=>{if(ctx)ramp(bus,document.hidden?0:.76)});
  // British double ring, generated at the time of the call.
  function bell(){
    if(!ctx||ctx.state!=='running')return;
    const gate=ctx.createGain();
    gate.gain.value=0;gate.connect(bus);
    const now=ctx.currentTime;
    const nodes=[410,432,824,866,1241,1301].map((freq,i)=>{
      const o=ctx.createOscillator(),gain=ctx.createGain();
      o.frequency.value=freq;
      gain.gain.value=[.037,.034,.018,.015,.007,.005][i];
      o.connect(gain).connect(gate);o.start(now);o.stop(now+8.4);
      return o;
    });
    for(let i=0;i<3;i++)for(const offset of [0,.39]){
      const t=now+i*3.2+offset;
      gate.gain.setTargetAtTime(.8,t,.009);
      gate.gain.setTargetAtTime(0,t+.285,.026);
    }
    nodes[0].onended=()=>gate.disconnect();
    return ()=>ramp(gate,0,.012);
  }
  function effect(type){
    if(!ctx||ctx.state!=='running')return;
    const len=type==='key'?1.65:type==='cloth'?.72:.32;
    const buffer=ctx.createBuffer(1,Math.round(len*sr),sr);
    const out=buffer.getChannelData(0);
    let smooth=0;
    for(let i=0;i<out.length;i++){
      const t=i/sr,w=signed();
      smooth+=.17*(w-smooth);
      if(type==='key'){
        for(const [at,pitch] of [[0,3350],[.08,2280],[.16,3960],[.47,760],[.56,610],[.88,322],[1.13,159]]){
          const dt=t-at;
          if(dt<0||dt>.38)continue;
          out[i]+=Math.exp(-dt*(pitch>1000?27:16))*(Math.sin(tau*pitch*dt)*.05+Math.sin(tau*pitch*1.43*dt)*.025+w*.11*Math.exp(-dt*70));
        }
        if(t>.61&&t<1.1)out[i]+=.032*smooth*Math.sin(6.4*t)**2;
      }else if(type==='paper'){
        const crack=signed()**7;
        const burst=Math.sin(Math.PI*t/len)**2*(.26+.74*Math.abs(Math.sin(42*t))**5);
        out[i]=(.14*(w-smooth)+.11*crack)*burst;
      }else if(type==='cloth'){
        out[i]=.072*smooth*Math.sin(Math.PI*t/len)**2*(.72+.28*Math.sin(t*45));
      }else{
        out[i]=(type==='line'?.027:.052)*(w-smooth)*Math.exp(-t*13)+.077*smooth*Math.exp(-t*73);
      }
    }
    const src=ctx.createBufferSource();src.buffer=buffer;src.connect(bus);src.start();
    src.onended=()=>src.disconnect();
  }
  function unlock(){try{start()}catch{}}
  return {toggle,pluck,flare,bell,unlock,listener,fabric,line:()=>effect('line'),tuning:()=>effect('tune'),key:()=>effect('key'),cloth:()=>effect('cloth'),paper:()=>effect('paper'),isOn:id=>!!lanes.get(id)?.source};
})();
