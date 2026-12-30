function lookAround() {
  const limit=(x,min,max)=>Math.max(min,Math.min(max,x));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const mini=get('out'),plus=get('in'),reset=get('homeView');
  const layers=['middle','front','near','air','glass'].map(get);
  const thread=get('thread');
  const pointers=new Map();
  const rest=()=>document.body.classList.add('resting','explored');
  let timer,pendingTap=null;
  function wake(used=false) {
    clearTimeout(timer);
    document.body.classList.remove('resting');
    if(used) document.body.classList.add('explored');
    timer=setTimeout(rest,used?4200:8100);
  }
  let w,h,scale,framing,cam,goal,anim=0,stamp=0,vx=0,vy=0,moveTime=0;
  let pxTarget=0,pyTarget=0,pxNow=0,pyNow=0,hasMoved=false;
  const maxZoom=3.25;
  function bounds(p) {
    p.z=limit(p.z,1,maxZoom);
    const a=w/(2*scale*p.z)+1.8, b=h/(2*scale*p.z)+1.8;
    p.x=limit(p.x,a,W-a);
    p.y=limit(p.y,b,H-b);
    return p;
  }
  function fit(refresh=true) {
    w=view.clientWidth; h=view.clientHeight;
    scale=Math.max(w/(W-6),h/(H-6))*(w/h<2.36?1.045:1);
    const visible=w/scale;
    // Portrait centres the cherry guitar and the hanging globe.
    const center=visible<530?1146:visible<780?1118:visible<1090?1040:visible<1340?995:979;
    framing=bounds({x:center,y:H/2+8,z:1});
    if(!cam||!hasMoved) cam={...framing};
    goal={...bounds(cam)};
    vx=vy=0;
    draw();
    if(refresh&&get('story').open)view.dispatchEvent(new Event('storyresize'));
  }
  function draw() {
    const {x,y,z}=cam;
    const s=scale*z;
    sound.listener(x,w/s);
    const dx=w*.5-x*s,dy=h*.5-y*s;
    world.style.transform='matrix('+[s,0,0,s,dx,dy].join(',')+')';
    const r=reduced.matches?0:1;
    const travel=(x-W/2)/W;
    const a=(-pxNow-1.7*travel)*r,b=(-pyNow-(y-H/2)/H)*r;
    const place=(i,u,v)=>layers[i].style.transform='translate3d('+u+'px,'+v+'px,0)';
    curtains.depth(a,b);
    place(0,a*3.2,b*1.7);
    place(1,a*7,b*3);
    place(2,limit(a*11,-12,12),limit(b*5,-5,5));
    place(3,a*6.5,b*2.1);
    place(4,limit(a*8,-6,6),limit(b*4,-3,3));
    const offset=limit(a*25,-37,37);
    get('jamb').style.transform='translate3d('+px(offset)+','+px(b*14)+',0)';
    thread.style.transform='matrix(1,0,'+a*6.5/59.7+','+(1+b*2.1/59.7)+',0,0)';
    mini.disabled=goal.z<1.001;
    plus.disabled=goal.z>maxZoom-.001;
  }
  function schedule(){
    if(anim)return;
    stamp=performance.now();
    anim=frames.once(frame);
  }

  function frame(now) {
    const dt=limit(now-stamp,1,44);
    stamp=now;
    if(!pointers.size && (vx||vy)) {
      const fall=Math.exp(-dt/162);
      const xx=cam.x+vx*(1-fall)*162,yy=cam.y+vy*(1-fall)*162;
      cam=bounds({x:xx,y:yy,z:cam.z});
      vx=xx===cam.x&&Math.abs(vx)>.004?vx*fall:0;
      vy=yy===cam.y&&Math.abs(vy)>.004?vy*fall:0;
      goal={...cam};
    }
    const k=reduced.matches?1:1-Math.exp(-dt/63);
    // Interpolating the reciprocal scale keeps the point under the mouse still.
    const inv=1/cam.z+(1/goal.z-1/cam.z)*k;
    cam.x+=(goal.x-cam.x)*k; cam.y+=(goal.y-cam.y)*k; cam.z=1/inv;
    const t=reduced.matches?1:1-Math.exp(-dt/72);
    pxNow+=(pxTarget-pxNow)*t; pyNow+=(pyTarget-pyNow)*t;
    const shifting=Math.abs(pxTarget-pxNow)+Math.abs(pyTarget-pyNow)>.002;
    const moving=Math.abs(cam.x-goal.x)+Math.abs(cam.y-goal.y)+Math.abs(cam.z-goal.z)*500>.55;
    if(!shifting){pxNow=pxTarget;pyNow=pyTarget}
    if(!moving)cam={...goal};
    draw();
    anim=(moving||shifting||vx||vy)?frames.once(frame):0;
  }
  function zoomBy(factor, x=w/2,y=h/2) {
    if(pointers.size)return;
    vx=vy=0; wake(true); hasMoved=true;
    const z=limit(goal.z*factor,1,maxZoom);
    const d=(1/goal.z-1/z)/scale;
    goal=bounds({x:goal.x+(x-w/2)*d,y:goal.y+(y-h/2)*d,z});
    schedule();
  }
  function home() {
    wake(true); hasMoved=false; vx=vy=0;
    pxTarget=pyTarget=0;
    goal={...framing};
    schedule();
  }
  function grip() {
    const [a,b]=pointers.values();
    if(!b)return {x:a.x,y:a.y,d:1};
    return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,d:Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function track(e) {
    return {x:e.clientX,y:e.clientY};
  }
  view.addEventListener('pointerdown',e=>{
    if(e.button!==0||pointers.size>=2)return;
    pendingTap=pointers.size===0&&e.target.closest('[data-item]')?{...track(e),el:e.target.closest('[data-item]')}:null;
    if(pointers.size)curtains.cancel();
    else if(pendingTap?.el.dataset.item==='window')curtains.grab(e);
    view.dispatchEvent(new Event('hidehint'));
    view.setPointerCapture(e.pointerId);
    view.classList.add('moving');
    pointers.set(e.pointerId,track(e));
    goal={...cam};
    vx=vy=0;
    moveTime=performance.now();
    wake();
  });
  view.addEventListener('pointermove', e=>{
    if(!pointers.has(e.pointerId)) {
      if(e.pointerType==='mouse'&&!pointers.size){
        wake();
        if(!reduced.matches){
          pxTarget=limit(e.clientX/w*2-1,-1,1);
          pyTarget=limit(e.clientY/h*2-1,-1,1);
          schedule();
        }
      }
      return;
    }
    if(curtains.slide(e)){
      pendingTap=null;
      pointers.set(e.pointerId,track(e));vx=vy=0;wake(true);
      return;
    }
    if(pendingTap){
      if(Math.hypot(e.clientX-pendingTap.x,e.clientY-pendingTap.y)<=7)return;
      pendingTap=null;
    }
    const before=grip();
    pointers.set(e.pointerId,track(e));
    const after=grip(),s=cam.z*scale;
    const z=limit(cam.z*after.d/before.d,1,maxZoom);
    const x=cam.x+(before.x-w*.5)/s-(after.x-w*.5)/(scale*z);
    const y=cam.y+(before.y-h*.5)/s-(after.y-h*.5)/(scale*z);
    const next=bounds({x,y,z});
    const now=performance.now(),dt=limit(now-moveTime,6,64);
    const weight=1-Math.exp(-dt/32);
    if(pointers.size===1 && !reduced.matches) {
      vx+=(limit((next.x-cam.x)/dt,-1.45/s,1.45/s)-vx)*weight;
      vy+=(limit((next.y-cam.y)/dt,-1.15/s,1.15/s)-vy)*weight;
    } else {vx=vy=0}
    moveTime=now;
    cam=next;goal={...next};
    wake(true);hasMoved=true;
    schedule();
  });
  function release(e) {
    if(!pointers.delete(e.pointerId))return;
    const pulled=curtains.release(e);
    const tapped=!pulled&&pendingTap&&e.type==='pointerup'&&!pointers.size&&Math.hypot(e.clientX-pendingTap.x,e.clientY-pendingTap.y)<=7?pendingTap.el:null;
    pendingTap=null;
    if(pointers.size || performance.now()-moveTime>86 || e.type!=='pointerup')vx=vy=0;
    if(!pointers.size){view.classList.remove('moving');frames.resume()}
    moveTime=performance.now();
    schedule();
    if(tapped&&!tapped.closest('.gone'))view.dispatchEvent(new CustomEvent('roomtap',{detail:tapped}));
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(type,release);
  view.addEventListener('pointerleave',()=>{
    if(pointers.size)return;
    pxTarget=pyTarget=0;schedule();
  });
  view.addEventListener('wheel',e=>{
    e.preventDefault();
    const pixels=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?Math.min(h,480):1);
    zoomBy(Math.exp(-limit(pixels*(e.ctrlKey ? .008 : .0016),-.65,.65)),e.clientX,e.clientY);
  },{passive:false});
  plus.addEventListener('click',()=>zoomBy(1.33));
  mini.addEventListener('click',()=>zoomBy(1/1.33));
  reset.addEventListener('click',home);
  document.querySelector('.tools').addEventListener('pointerenter',()=>wake());
  window.addEventListener('resize',fit);
  window.addEventListener('blur',()=>{
    curtains.cancel();pointers.clear();vx=vy=0;pxTarget=pyTarget=0;
    view.classList.remove('moving');frames.resume();schedule();
  });
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||get('story').open||document.querySelector('dialog[open]')||e.target.matches('input,textarea')||!get('mixer').hidden)return;
    const x=(e.key==='ArrowRight')-(e.key==='ArrowLeft');
    const y=(e.key==='ArrowDown')-(e.key==='ArrowUp');
    if(x||y) {
      vx=vy=0;hasMoved=true;wake(true);
      goal=bounds({x:goal.x+w*x*.15/(scale*goal.z),y:goal.y+h*y*.15/(scale*goal.z),z:goal.z});
      schedule();
    } else if(e.key==='+'||e.key==='=')zoomBy(1.25);
    else if(e.key==='-')zoomBy(.8);
    else if(['0','Home','Escape'].includes(e.key))home();
    else return;
    e.preventDefault();
  });
  function halt(){
    pendingTap=null; vx=vy=0;goal={...cam};
  }
  function centreOf(el){
    const rect=el.getBoundingClientRect();
    const bx=rect.left+rect.width/2,by=rect.top+rect.height/2;
    return {bx,by,x:cam.x+(bx-w/2)/(scale*cam.z),y:cam.y+(by-h/2)/(scale*cam.z),
      size:Math.max(rect.width,rect.height)/(cam.z*scale)};
  }
  function reveal(el,whole=false,split=false){
    halt();
    const p=centreOf(el);
    if(split&&w/scale>1140){
      goal=bounds({x:w/(2*scale)+2,y:H/2,z:1});
      hasMoved=true;schedule();return;
    }
    if(!whole && p.bx>60 && p.bx<w-60 && p.by>55 && p.by<h-94)return;
    const z=whole?1:Math.min(cam.z,Math.max(1,.64*Math.min(w,h)/(p.size*scale)));
    goal=bounds({x:p.x,y:p.y,z});
    hasMoved=true;
    schedule();
  }
  function portrait(el){
    if(view.clientHeight!==h)fit(false);
    const card=get('story').getBoundingClientRect();
    const p=centreOf(el);
    const vertical=matchMedia('(max-width: 700px) and (orientation: portrait)').matches;
    const above=get('story').classList.contains('above');
    const openSpace=vertical?Math.max(90,above?h-card.bottom:card.top):Math.max(110,Math.max(card.left,w-card.right));
    const destX=vertical?w/2:card.left<w/3?(card.right+w)/2:card.left/2;
    const destY=vertical?(above?card.bottom:0)+openSpace/2:h/2;
    const room=Math.min(openSpace,vertical?w:h);
    const z=limit(.62*room/(p.size*scale),1,2.65);
    const aim=z;
    goal=bounds({x:p.x-(destX-w/2)/(scale*aim),y:p.y-(destY-h/2)/(scale*aim),z:aim});
    schedule();
  }
  function remember(){
    halt();
    return {position:{...cam},manual:hasMoved};
  }
  function restore(saved){
    if(view.clientHeight!==h)fit(false);
    hasMoved=saved.manual;
    goal=hasMoved?bounds({...saved.position}):{...framing};
    wake(true);
    schedule();
  }
  fit();wake();
  setTimeout(()=>document.body.classList.add('explored'),6200);
  return {wake,halt,reveal,portrait,remember,restore};
}
