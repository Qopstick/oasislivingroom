function setupRain(camera){
  const button=get('weather');
  const pane=document.createElement('canvas');
  const x0=542,y0=114;
  pane.id='drops';
  pane.width=934;
  pane.height=632;
  pane.setAttribute('aria-hidden','true');
  get('drapes').before(pane);
  const ctx=pane.getContext('2d');
  ctx.scale(2,2);
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const windows=new Path2D();
  for(const corners of [
    [[681,216],[864,216],[864,423],[681,423]],
    [[555,192],[625,204],[625,419],[556,413]],
    [[923,206],[991,191],[991,413],[923,421]],
    [[681,146],[862,146],[862,195],[681,195]],
    [[556,126],[620,141],[620,182],[556,169]],
    [[928,142],[991,125],[991,168],[928,183]]
  ]){
    windows.moveTo(corners[0][0]-x0,corners[0][1]-y0);
    for(const [x,y] of corners.slice(1))windows.lineTo(x-x0,y-y0);
    windows.closePath();
  }
  ctx.clip(windows);
  let seed=1973;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  const beads=Array.from({length:775},()=>[rand()*467,rand()*316,.32+rand()**4*1.55]);
  const trails=Array.from({length:32},()=>({
    x:rand()*467,y:rand()*365,v:3+rand()*21,width:1+rand()*1.2,phase:rand()*6
  }));
  const showers=Array.from({length:245},()=>[rand()*526,rand()*348,150+rand()*165]);
  function drop(x,y,r){
    ctx.fillStyle='rgba(32,51,60,.38)';
    ctx.beginPath();
    ctx.ellipse(x,y,r,r*1.22,.19,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle='rgba(231,247,255,.73)';
    ctx.beginPath();
    ctx.arc(x-r*.22,y+r*.41,r*.53,0,Math.PI*2);
    ctx.fill();
  }
  const glass=document.createElement('canvas');
  glass.width=pane.width;glass.height=pane.height;
  let prepared=false;
  function prepare(){
    if(prepared)return;
    ctx.fillStyle='rgba(148,178,195,.13)';
    ctx.fillRect(0,0,467,316);
    for(const b of beads)drop(...b);
    glass.getContext('2d').drawImage(pane,0,0);
    prepared=true;
  }
  function draw(t){
    ctx.clearRect(0,0,467,316);
    ctx.drawImage(glass,0,0,467,316);
    ctx.strokeStyle='rgba(230,244,255,.43)';
    ctx.lineWidth=.65;
    ctx.beginPath();
    for(const [x0,y0,speed] of showers){
      const y=(y0+t*speed)%348-19;
      const x=x0-y*.16;
      const length=speed*.048;
      ctx.moveTo(x,y);
      ctx.lineTo(x-length*.16,y+length);
    }
    ctx.stroke();
    for(const d of trails){
      const y=(d.y+t*d.v+Math.sin(t*2+d.phase)*d.v*.46)%380-15;
      const bend=v=>d.x+Math.sin(v*.13+d.phase)*.63+Math.cos(v*.05)*1.3;
      ctx.beginPath();
      ctx.moveTo(bend(y),y);
      for(let j=3;j<37;j+=3)ctx.lineTo(bend(y-j),y-j);
      ctx.strokeStyle='rgba(224,240,252,.37)';
      ctx.lineWidth=d.width*.61;
      ctx.stroke();
      drop(bend(y),y,d.width*1.3);
    }
  }
  const wake=frames.repeat(now=>{
    if(!world.classList.contains('rainy')||world.classList.contains('shut'))return false;
    prepare();draw(now/1000);
    return reduced.matches?false:55;
  });
  button.onclick=()=>{
    const wet=world.classList.toggle('rainy');
    sound.toggle('rain',wet);
    button.setAttribute('aria-pressed',String(wet));
    button.title=wet?'切换晴天':'切换雨天';
    button.setAttribute('aria-label',button.title);
    button.querySelector('span').textContent=wet?'雨天':'晴天';
    camera.wake(true);
    clock.refresh();
    wake();
  };
  new MutationObserver(wake).observe(world,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener('change',wake);
}
