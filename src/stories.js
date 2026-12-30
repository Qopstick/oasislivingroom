function storyReader(camera){
  const dialog=get('story'),hint=get('hint'),art=get('artwork'),narrative=get('narrative');
  const songs=get('songs'),closer=get('closeStory');
  const recordHeading=get('recordHeading');
  const locator=node('locator',view);
  locator.hidden=true;
  dialog.addEventListener('scroll',()=>dialog.classList.toggle('downPage',dialog.scrollTop>64),{passive:true});
  get('stylus').onclick=()=>sound.toggle('vinyl',!sound.isOn('vinyl'));
  let watch=null,saved=null,from=null,active=null,cueTimer,fadeTimer,pressed=null;
  const small=matchMedia('(max-width:700px) and (orientation:portrait)');
  function clearHint(){
    clearTimeout(cueTimer);clearTimeout(fadeTimer);
    if(watch)watch.classList.remove('hovered');
    watch=null;
    locator.hidden=true;
    hint.classList.remove('shown');
  }
  function tell(el){
    clearHint();
    if(dialog.open||el.closest('.gone')||view.classList.contains('moving'))return;
    const id=el.dataset.item,story=storyOf(id,years.current);
    const r=el.getBoundingClientRect(),w=view.clientWidth,h=view.clientHeight;
    if(r.right<0||r.bottom<0||r.left>w||r.top>h)return;
    watch=el;el.classList.add('hovered');
    hint.firstElementChild.textContent=id==='window'&&curtains.canPull()?
      (curtains.amount<.5?'向两边拉开窗帘':'向中间合上窗帘'):id==='window'&&years.current===2025?
      (curtains.amount<.5?'向两边拉开窗帘':'拖动窗帘 · 轻点切换晴雨'):story.short||story.title;
    const width=hint.offsetWidth;
    hint.style.left=px(Math.max(12,Math.min(w-width-12,r.left+r.width/2-width/2)));
    const y=r.top>67&&id!=='maybe'&&id!=='globe'?r.top-hint.offsetHeight-11:r.bottom+9;
    hint.style.top=px(Math.max(9,Math.min(h-hint.offsetHeight-80,y)));
    hint.classList.add('shown');
  }
  function cue(el,first=false,locate=false){
    clearHint();
    cueTimer=setTimeout(()=>{
      if(dialog.open||view.classList.contains('moving'))return;
      if(first&&el.getBoundingClientRect().left>view.clientWidth-32)el=things.get('globe');
      tell(el);
      if(locate&&watch){
        const r=el.getBoundingClientRect();
        const x=Math.max(21,Math.min(view.clientWidth-21,r.x+r.width/2));
        const y=Math.max(21,Math.min(view.clientHeight-21,r.y+r.height/2));
        const size=Math.min(148,Math.max(52,Math.max(r.width,r.height)*.9));
        Object.assign(locator.style,at(x-size/2,y-size/2,size,size));
        locator.hidden=false;
      }
      fadeTimer=setTimeout(clearHint,first?3000:2100);
    },first?1130:570);
  }
  const hot=e=>e.target.closest('[data-item]');
  view.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||e.buttons)return;
    const el=hot(e);
    if(el&&el!==watch)tell(el);
  });
  view.addEventListener('pointerout',e=>{
    if(e.pointerType==='mouse'&&watch&&hot(e)===watch&&!watch.contains(e.relatedTarget))clearHint();
  });
  view.addEventListener('hidehint',clearHint);
  view.addEventListener('wheel',clearHint,{passive:true});
  view.addEventListener('focusin',e=>{
    const el=hot(e);
    if(el&&!dialog.open&&el.matches(':focus-visible')){
      camera.reveal(el);
      cue(el);
    }
  });
  view.addEventListener('focusout',clearHint);
  function interact(el){
    clearHint();
    const id=el.dataset.item,read=()=>open(id,el);
    if(id==='notebook'){journal.show();return}
    if(homecoming.use(id))return;
    if(journal.choose(id))return;
    if(!actions.use(el,read))read();
  }
  view.addEventListener('roomtap',e=>interact(e.detail));
  view.addEventListener('keydown',e=>{
    const el=hot(e);
    if(el&&(e.key===' '||e.key==='Enter')){
      e.preventDefault();
      e.stopPropagation();
      interact(el);
    }
  });
  view.addEventListener('click',e=>{
    const el=hot(e);
    if(el&&e.detail===0)interact(el);
  });

  function arrange(){
    if(!active)return;
    // Preserve a clear view of the selected object alongside its liner notes.
    const r=active.getBoundingClientRect(),scene=world.getBoundingClientRect();
    const x=(r.left+r.width/2-scene.left)/scene.width;
    const y=(r.top+r.height/2-scene.top)/scene.height;
    dialog.classList.toggle('onLeft',x>=.50);
    dialog.classList.toggle('above',y>=.51);
  }
  function open(id,source){
    if(dialog.open||!things.has(id))return;
    active=things.get(id);
    pressed=null;
    if(active.closest('.gone')){active=null;return}
    const story=storyOf(id,years.current),album=!!records[id];
    dialog.dispatchEvent(new Event('opening'));
    from=source;
    clearHint();
    saved=camera.remember();
    camera.wake(true);
    dialog.classList.toggle('albumPage',album);
    document.body.classList.add('reading');
    art.replaceChildren();
    if(album){
      const cover=images[id].cloneNode();
      cover.alt=story.title+' · 原版封面';
      art.appendChild(cover);
    }
    get('imprint').textContent=album?story.year+(story.collection?'    /    B-SIDES':'    /    STUDIO ALBUM'):story.tag;
    get('storyTitle').textContent=story.title;
    recordHeading.textContent=album?story.title:'';
    dialog.classList.remove('downPage');
    narrative.replaceChildren(...story.notes.map(t=>{
      const p=document.createElement('p');p.textContent=t;return p;
    }));
    const list=get('tracklist');
    list.hidden=!album;
    list.open=false;
    list.querySelector('summary').textContent=album?'逐曲故事 · CD  /  '+story.tracks.length+' 首':'';
    get('vinyl').hidden=id!=='maybe';
    songs.replaceChildren();
    get('vinyl').replaceChildren();
    if(album){
      fillTracks(id,story,songs,dialog);
      sound.toggle('vinyl',true,true);
    }
    arrange();
    dialog.showModal();
    dialog.scrollTop=0;
    closer.focus({preventScroll:true});
    camera.portrait(active);
  }
  view.addEventListener('storyresize',()=>{
    if(!dialog.open||!active)return;
    arrange();camera.portrait(active);
  });
  function shut(){
    if(!dialog.open)return;
    dialog.close();
  }
  // A touch ending over the scene opens the page on pointerup. Its compatibility
  // click can land on the newly opened dialog; only a fresh press can dismiss it.
  dialog.addEventListener('pointerdown',e=>{pressed=e.target});
  dialog.addEventListener('pointercancel',()=>{pressed=null});
  closer.addEventListener('click',e=>{
    if(e.detail===0||pressed?.closest('#closeStory'))shut();
  });
  dialog.addEventListener('click',e=>{
    if(e.target===dialog&&pressed===dialog)shut();
    pressed=null;
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    document.body.classList.remove('reading');
    const last=from;
    active=null;from=null;
    if(last?.matches('button')||document.activeElement===document.body) {
      (last?.matches('button')?last:view).focus({preventScroll:true});
    }
    clearHint();
    if(saved)camera.restore(saved);
    saved=null;
  });
  return {open,clearHint,cue};
}

