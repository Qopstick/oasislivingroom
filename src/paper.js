// Project the photographed right-hand page around its existing crease.
// The page has no invented front, text or headlines.
const newspaper=(()=>{
  const outlines=[
    new Path2D('M617 699 Q636 694 656 684 L715 720 L715 732 L669 745 Q643 728 616 716 Z'),
    new Path2D('M655 684 Q677 675 697 667 Q732 696 763 707 Q739 714 714 721 Q677 702 655 684 Z')
  ];
  const cleared=new Path2D('M615 696 Q655 685 697 663 Q732 693 771 705 L773 725 L668 754 L613 721 Z');
  const crease=new Path2D('M656 684 Q677 702 714 721');
  const cache=new WeakMap();
  let run=null;
  function floor(ctx,img){
    // Continue the same floorboards into the footprint vacated by the fold.
    // The seams converge. Project texture from the planks above and below
    // the paper onto the same pair of joints, then blend across the grain.
    const patch=document.createElement('canvas');
    patch.width=174;patch.height=110;
    const paint=patch.getContext('2d');
    paint.translate(-605,-650);
    const left=y=>696-.109*(y-660),width=y=>48.65+.16*(y-660);
    for(let y=650;y<760;y++){
      const sample=(sy,alpha,dh)=>{
        const scale=width(sy)/width(y);
        paint.globalAlpha=alpha;
        paint.drawImage(img,left(sy)-(left(y)-605)*scale,sy,174*scale,dh,605,y,174,1);
      };
      const blend=Math.min(1,Math.max(0,(y-697)/57));
      sample(618+(y-650)*.4,1,.4);
      if(blend)sample(749+(y-697)*.87,blend,.87);
    }
    const mask=patch.cloneNode();
    const m=mask.getContext('2d');
    m.translate(-605,-650);
    m.shadowColor='black';m.shadowBlur=11;m.fill(cleared);
    paint.globalAlpha=1;paint.globalCompositeOperation='destination-in';
    paint.drawImage(mask,605,650);ctx.drawImage(patch,605,650);
  }
  function page(ctx,img,side){
    ctx.save();ctx.clip(outlines[side]);
    ctx.drawImage(img,611,660,160,90,611,660,160,90);
    ctx.restore();
  }
  function draw(ctx,img,progress){
    const t=progress*Math.PI,c=Math.cos(t),s=Math.sin(t);
    ctx.save();
    ctx.fillStyle='#1e0e0470';
    ctx.shadowColor='#1008039e';ctx.shadowBlur=7;
    ctx.translate(0,1);
    ctx.fill(outlines[0]);
    ctx.restore();
    page(ctx,img,0);
    if(progress<.1){
      ctx.save();
      ctx.globalAlpha=1-progress*10;
      ctx.clip(new Path2D('M713 720 L764 706 L765 714 L714 731 Z'));
      ctx.drawImage(img,710,700,60,36,710,700,60,36);
      ctx.restore();
    }
    // Use the actual diagonal on the boards as the hinge, not the screen axis.
    const dx=42.5*(c-1),dy=-15*(c-1)-51*s;
    function pivot(x,y){
      ctx.translate(656,684);
      ctx.transform(1+x*36/2512,y*36/2512,-x*58/2512,1-y*58/2512,0,0);
      ctx.translate(-656,-684);
    }
    if(s>.02){
      ctx.save();pivot(dx+14*s,dy+61*s);
      ctx.fillStyle='rgba(34,17,4,'+(.36-.2*s)+')';
      ctx.shadowBlur=5+18*s;ctx.shadowColor='#2b1708ad';
      ctx.fill(outlines[1]);ctx.restore();
    }
    if(progress>.85){
      ctx.save();ctx.translate(0,2.5);pivot(dx,dy);
      ctx.fillStyle='rgba(67,41,17,'+(progress-.85)*5+')';
      ctx.fill(outlines[1]);ctx.restore();
    }
    ctx.save();
    pivot(dx,dy);
    page(ctx,img,1);
    ctx.fillStyle='rgba(255,216,159,'+(.21*s)+')';ctx.fill(outlines[1]);
    ctx.strokeStyle='rgba(55,33,14,'+(.31+.24*s)+')';ctx.lineWidth=1;
    ctx.stroke(outlines[1]);ctx.restore();
    ctx.strokeStyle='rgba(58,30,9,'+(.12+.38*s)+')';ctx.lineWidth=1;ctx.stroke(crease);
  }
  function folded(img){
    if(cache.has(img))return cache.get(img);
    const c=document.createElement('canvas');c.width=174;c.height=110;
    const ctx=c.getContext('2d',{alpha:false});
    ctx.translate(-605,-650);
    ctx.drawImage(img,605,650,174,110,605,650,174,110);
    floor(ctx,img);draw(ctx,img,1);
    cache.set(img,c);
    return c;
  }
  function show(state,v){
    const {ctx,base}=state;
    ctx.drawImage(base,0,0);
    ctx.save();ctx.scale(3,3);ctx.translate(-578,-609);
    draw(ctx,images.room,v);
    if(v===0){
      ctx.strokeStyle='#fff1baad';ctx.lineWidth=1;
      ctx.setLineDash([2.5,2.5]);ctx.stroke(crease);
    }
    ctx.restore();state.value=v;
  }
  const animate=frames.repeat(now=>{
    if(!run||!run.canvas.isConnected||!get('worktop').open){run=null;return false}
    if(run.held){show(run,run.held.pos);return false}
    const u=lessMotion.matches?1:Math.min(1,Math.max(0,now-run.start)/run.duration);
    show(run,run.from+(run.to-run.from)*u*u*(3-2*u));
    if(u<1)return 0;
    run.button.disabled=false;
    if(run.to===1){
      run.done();run=null;
    }
    return false;
  },false);
  function inspect(host,button,done){
    const canvas=document.createElement('canvas'),base=document.createElement('canvas');
    base.width=canvas.width=642;base.height=canvas.height=486;
    const ctx=canvas.getContext('2d'),back=base.getContext('2d');
    back.scale(3,3);back.translate(-578,-609);
    back.drawImage(images.room,578,609,214,162,578,609,214,162);
    floor(back,images.room);
    const state={ctx,base,canvas,button,done,held:null,value:0};
    host.appendChild(canvas);
    show(state,0);
    const settle=to=>{
      run=state;
      state.held=null;
      button.disabled=true;
      state.from=state.value;state.to=to;
      state.start=performance.now();state.duration=180+310*Math.abs(to-state.from);
      animate();
    };
    button.onclick=()=>{sound.paper();settle(1)};
    canvas.onpointerdown=e=>{
      if(button.disabled||e.button!==0||!e.isPrimary||state.value===1||state.held)return;
      canvas.setPointerCapture(e.pointerId);
      run=state;
      state.held={x:e.clientX,y:e.clientY,id:e.pointerId,width:canvas.getBoundingClientRect().width,pos:0};
      sound.paper();
    };
    canvas.onpointermove=e=>{
      const d=state.held;
      if(!d||e.pointerId!==d.id)return;
      d.pos=Math.min(1,Math.max(0,(d.x-e.clientX+.35*(d.y-e.clientY))/(d.width*.43)));
      animate();
    };
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
      const d=state.held;
      if(!d||e.pointerId!==d.id)return;
      settle(e.type==='pointerup'&&(d.pos>.35||Math.hypot(d.x-e.clientX,d.y-e.clientY)<6)?1:0);
    };
  }
  return {inspect,folded};
})();
