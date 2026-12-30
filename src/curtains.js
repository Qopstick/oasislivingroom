// Two photographed lighting setups. Only this small section of the bay moves.
// An alpha matte keeps the palm, sill, sleeve and guitar in front of the cloth.
const curtains=(()=>{
  const X=527,Y=76,W=502,H=386,centre=782;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  let resting,bay,pane,cloth,photos,mask,texture,drag,lit=1,street;
  let amount=1,target=1,velocity=0,hem=1,swish=0,last=0,lead=0;
  function surface(w=W,h=H,read=false){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    return c.getContext('2d',{willReadFrequently:read});
  }
  function init(plates){
    photos=plates;
    const far=get('far');
    bay=node('plane',far);
    bay.id='bay';
    get('shadedRoom').after(bay);
    pane=surface();cloth=surface();
    for(const ctx of [pane,cloth]){
      const c=ctx.canvas;
      c.id=ctx===pane?'aperture':'drapes';
      Object.assign(c.style,at(X,Y,W,H));
      bay.appendChild(c);
    }
    // The brick terrace sits behind the sash and rain on the glass. Reuse
    // the exposed window crop, with enough overscan for a few pixels of travel.
    const recess=node('detail',bay,{...at(681,216,182,207),overflow:'hidden'});
    recess.id='recess';
    street=surface(182,207);
    street.canvas.id='street';
    recess.appendChild(street.canvas);
    cloth.canvas.before(recess);
    // The cornice slopes around two corners. Keep its silhouette fixed in
    // world coordinates even when the leading edge is being pulled quickly.
    mask=surface(W,H,true);
    mask.drawImage(images.room,X,Y,W,H,0,0,W,H);
    const data=mask.getImageData(0,0,W,H),p=data.data;
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
      const a=x+X,b=y+Y;
      const rail=111-Math.max(0,650-a,a-894)*.23;
      let alpha=smooth((b-rail+2)/3)*smooth((456+.6*Math.sin(a*.22)-b)/3);
      alpha*=smooth(x/27)*smooth((W-x)/28);
      if(a<650&&b>260&&b<433){
        const leaf=smooth((144-p[i])/86)*smooth((b-260)/36)*smooth((650-a)/12);
        alpha*=1-leaf;
      }
      if(a<643&&b>440)alpha*=smooth((449-b)/6);
      if(a>999&&b>418)alpha*=smooth((1017-a)/10);
      p[i+3]=255*alpha;
    }
    mask.putImageData(data,0,0);
    texture=surface();
    bay.hidden=true;
  }
  function matte(ctx){
    ctx.globalCompositeOperation='destination-in';
    ctx.drawImage(mask.canvas,0,0);
    ctx.globalCompositeOperation='source-over';
  }
  function light(open,closed){
    if(!pane)return;
    function crop(ctx,{a,b,v}){
      ctx.drawImage(photos[a],X,Y,W,H,0,0,W,H);
      if(v){
        ctx.globalAlpha=v;
        ctx.drawImage(photos[b],X,Y,W,H,0,0,W,H);
        ctx.globalAlpha=1;
      }
    }
    // These caches change with the hour, never with pointer movement.
    crop(pane,open);
    matte(pane);
    street.drawImage(pane.canvas,681-X,216-Y,182,207,0,0,182,207);
    resting=closed;
    crop(texture,closed);
    // Replace the leaves embedded in the left edge with unobstructed folds
    // from the very same curtain. The actual leaves remain on the matte.
    texture.drawImage(texture.canvas,128,0,94,H,0,0,127,H);
    const edge=texture.createLinearGradient(0,0,W,0);
    edge.addColorStop(0,'#110c072a');
    edge.addColorStop(.42,'#150e0800');
    edge.addColorStop(.493,'#d3b49412');
    edge.addColorStop(.53,'#140f0800');
    edge.addColorStop(1,'#110c0722');
    texture.fillStyle=edge;texture.fillRect(0,0,W,H);
    if(!bay.hidden&&!cloth.canvas.hidden)paint();
  }
  function side(right){
    const ctx=cloth,sign=right?1:-1;
    const reach=right?244:253;
    const width=reach-(right?219:226)*amount;
    const delay=(amount-hem)*216;
    const wind=Math.sin(amount*Math.PI);
    const along=lead*sign*wind*4;
    ctx.save();
    // Each strip is taken from the original photographed linen. The rail
    // travels first, the lower edge catches up under gravity.
    for(let i=0;i<381;i+=5){
      const v=i/381;
      const belly=Math.sin(v*Math.PI);
      const sway=(right?1.07:.93)*delay*v*v;
      const edge=Math.max(1,width+sway+belly*(wind*(6+sign*1.8)-delay*.21)+along+
        (.64+wind)*Math.sin(v*6.3+sign*3.8+amount*4));
      const srcWidth=reach-1.5-wind*7;
      // The top remains attached to the bay track. Folds gather against
      // each other, rather than reducing the width of every pleat equally.
      const pick=i<53?37+i*.3:i;
      const row=6;
      ctx.drawImage(texture.canvas,right?W-srcWidth:0,pick,srcWidth,row,right?W-edge:0,i,edge,row);
    }
    ctx.restore();
  }
  function paint(){
    cloth.clearRect(0,0,W,H);
    side(false);side(true);
    cloth.globalCompositeOperation='source-atop';
    const glow=cloth.createLinearGradient(0,0,W,0);
    const n=Number(world.style.getPropertyValue('--night'))||0;
    const a=(1-n)*(.055+.31*amount)*(world.classList.contains('rainy')?.48:1);
    const stops=[0,.5-amount*.396,.5,.5+amount*.396,1];
    for(const [i,t] of stops.entries())glow.addColorStop(t,'rgba(255,200,125,'+(i%2?a:a*amount*.69)+')');
    cloth.fillStyle=glow;cloth.fillRect(0,0,W,H);
    if(lit<.075){
      cloth.globalCompositeOperation='source-over';
      cloth.globalAlpha=1-smooth(lit/.075);
      const {a,b,v}=resting;
      cloth.drawImage(photos[a],X,Y,W,H,0,0,W,H);
      if(v){cloth.globalAlpha*=v;cloth.drawImage(photos[b],X,Y,W,H,0,0,W,H)}
      cloth.globalAlpha=1;
    }
    matte(cloth);
    cloth.canvas.style.opacity=1-smooth((Math.min(amount,hem)-.953)/.047);
  }
  function render(){
    if(!bay)return;
    const shut=amount===0&&hem===0,open=amount===1&&hem===1;
    lit=clamp(.72*amount+.28*hem);
    const brightness=lit*(1.42-.42*lit);
    // Separate the light reaching the room from the brighter gap in the window.
    interior.reveal(brightness);
    world.classList.toggle('shut',shut);
    world.classList.toggle('parted',!open&&!shut);
    bay.style.setProperty('--opening',amount);
    world.querySelector('.sill').style.opacity=1-lit;
    bay.hidden=false;
    pane.canvas.hidden=cloth.canvas.hidden=open;
    if(!open&&resting)paint();
    sound.fabric(lit);
    if(clock)clock.aperture(lit);
  }
  function depth(dx,dy){
    if(!street)return;
    const x=Math.max(-5.4,Math.min(5.4,-dx*4.65));
    const y=Math.max(-3.9,Math.min(3.9,-dy*2.8));
    street.canvas.style.transform='translate3d('+x+'px,'+y+'px,0) scale(1.075)';
  }
  function canPull(){
    return years.current>=2010&&years.current<2025;
  }
  function grab(e){
    if(!(canPull()||years.current===2025)||!e.isPrimary)return;
    const bounds=world.getBoundingClientRect(),scale=1953/bounds.width;
    const dx=(e.clientX-bounds.left)*scale-centre;
    drag={x:e.clientX,y:e.clientY,scale,dx,id:e.pointerId,active:false};
  }
  function slide(e){
    if(!drag||drag.id!==e.pointerId)return false;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.active){
      if(Math.hypot(x,y)<=7)return false;
      const dir=Math.abs(drag.dx)<41?(amount<.5?1:-1)*Math.sign(x):Math.sign(drag.dx);
      if(Math.abs(y)>Math.abs(x)*.95||amount<.02&&dir*x<0||amount>.98&&dir*x>0){
        drag=null;return false;
      }
      drag.active=true;drag.dir=lead=dir;drag.base=amount;
      drag.origin=target;drag.pos=amount;drag.time=performance.now();drag.speed=0;
      velocity=swish=0;last=drag.time;
      sound.cloth();
    }
    const t=performance.now(),m=clamp(drag.base+x*drag.dir*drag.scale/221);
    if(t-drag.time>3){
      drag.speed=(m-drag.pos)*1000/(t-drag.time);
      drag.pos=m;drag.time=t;
    }
    amount=m;wake();return true;
  }
  function cancel(){
    if(drag?.active){
      target=drag.origin;velocity=0;wake();
    }
    drag=null;
  }
  function release(e){
    if(!drag||drag.id!==e.pointerId)return false;
    if(!drag.active){drag=null;return false}
    if(e.type!=='pointerup'){cancel();return true}
    const speed=performance.now()-drag.time<85?drag.speed:0;
    const open=amount+Math.min(.17,Math.max(-.17,speed*.065))>(drag.origin?.64:.36);
    drag=null;target=Number(open);
    velocity=Math.max(-2,Math.min(2,speed));
    last=performance.now();wake();
    return true;
  }
  function setYear(y,prev){
    cancel();
    const shut=y>=2010&&y<2025;
    const was=prev>=2010&&prev<2025;
    world.classList.toggle('quietYears',shut);
    if(shut&&was)return;
    if(y===2025){
      if(!was){
        amount=hem=target=velocity=swish=0;
        render();
      }
      open(true);return
    }
    amount=target=hem=shut?0:1;
    lead=velocity=swish=0;
    render();
  }
  function open(value){
    drag=null;lead=0;
    target=Number(value);
    if(target===amount&&hem===target){
      if(target===1)homecoming.opened();
      return;
    }
    sound.cloth();
    last=performance.now();wake();
  }
  const wake=frames.repeat(now=>{
    if(!bay)return false;
    const held=drag?.active;
    const elapsed=Math.max(1,Math.min(65,now-last));
    last=now;
    if(lessMotion.matches){
      amount=hem=held?amount:target;
    }else{
      // Small fixed substeps keep the weight of the hem consistent across screens.
      const count=Math.ceil(elapsed/8),dt=elapsed/1000/count;
      for(let i=0;i<count;i++){
        if(!held){
          velocity+=((target-amount)*76-velocity*14)*dt;
          amount=clamp(amount+velocity*dt);
        }
        swish+=((amount-hem)*170-22*swish)*dt;
        hem=clamp(hem+swish*dt);
      }
    }
    const atRest=Math.abs(amount-hem)<.0015&&Math.abs(swish)<.03;
    const done=!held&&atRest&&Math.abs(amount-target)<.0015;
    if(done){amount=hem=target;swish=velocity=0}
    render();
    if(done&&target===1)homecoming.opened();
    if(done||held&&atRest)return false;
    return 0;
  },false);
  return {init,light,depth,setYear,open,grab,slide,release,cancel,canPull,toggle(){open(!target)},get amount(){return amount},get lightLevel(){return lit}};
})();
