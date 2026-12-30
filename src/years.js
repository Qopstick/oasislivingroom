const things=new Map();
const years={current:1994};
function period(host,start,end=2025){
  const box=node('dated',host);
  box.dataset.from=start;
  box.dataset.to=end;
  return box;
}
function bindObject(el,key) {
  things.set(key,el);
  el.dataset.item=key;
  el.classList.add('hotspot');
  el.setAttribute('role','button');
  el.setAttribute('aria-haspopup','dialog');
  el.tabIndex=0;
  return el;
}
function hitRegion(host,key,x,y,w,h,shape) {
  const box=node('detail hit',host,at(x,y,w,h));
  if(shape)box.style.clipPath=shape;
  return bindObject(box,key);
}
function backgrounds(far){
  period(far,2009).id='door';
  const yearsApart=period(far,2010,2024);
  node('detail sill',yearsApart,at(636,442,366,13));
  hitRegion(far,'window',555,98,453,342);
  hitRegion(far,'floor',800,556,288,203,'polygon(22% 0,77% 0,99% 100%,0 100%)');
  hitRegion(far,'coat',23,17,146,510,'polygon(44% 0,74% 27%,96% 58%,100% 91%,47% 100%,0 78%,7% 27%)');
  hitRegion(far,'tambourine',127,81,65,103,'ellipse(50% 50%)');
  hitRegion(far,'scarf',211,443,171,189,'polygon(18% 1%,95% 0,100% 100%,0 96%)');
  hitRegion(far,'flamingo',1602,187,82,99);
  hitRegion(far,'wine',1126,643,62,118,'ellipse(50% 50%)');
  hitRegion(far,'phone',1871,382,82,103);
  hitRegion(far,'paper',615,664,154,82);
  hitRegion(far,'tv',1130,372,141,118);
  hitRegion(far,'red',981,310,116,246,'polygon(56% 0,94% 0,74% 44%,100% 53%,100% 100%,0 100%,4% 52%,43% 44%)');
  const split=node('detail fault',period(far,2009),at(990,428,98,120));
  split.innerHTML='<svg viewBox="0 0 98 120" aria-hidden="true"><defs><path id="line" d="M5 60l7 4 2-1 6 4 2 6 6-2 4 5 3-1 2 5M47 92l6 3 8-3 6 3 7-7 7-1 6-7 8-3M36 92l-3 5 1 6-6 9M75 88l7 3 2 9m-56-29-3-9 4-11"/></defs><use href="#line" stroke="#d7aa80" stroke-width="1.95" transform="translate(.25 .9)"/><use href="#line" stroke="#180903" stroke-width="1.65"/></svg>';
}

function tableYears(table){
  hitRegion(table,'glasses',343,646,100,47);
  hitRegion(table,'notebook',286,708,280,83,'polygon(28% 0,100% 6%,92% 100%,0 94%)');
  const slip=period(table,2025);
  const ticket=node('detail stub',slip,{...at(266,719,141,42),transform:'rotate(-13deg) skewX(-20deg)'});
  node('stubEnd',ticket);
  bindObject(ticket,'ticket');
}


// A few photographic grades, interpolated between releases. From 2010 to 2024
// only dust and the remaining light change. The room acquires no new objects.
const grades=[
  // year, saturation, light, contrast, prop exposure, sun, cool wash, dust
  [1994,.65,1.075,.96,1,.065,0,0],
  [1995,.73,1.065,1.01,1.02,.058,0,0],
  [1997,.87,1.075,1.065,1.08,.15,0,0],
  [1998,.79,1.048,1.02,1,.074,0,.008],
  [2000,.71,1,.99,.98,.038,.025,.02],
  [2005,.64,.975,.98,.94,.02,.064,.038],
  [2008,.58,.925,.96,.91,0,.1,.049],
  [2009,.34,.76,.98,.76,0,.27,.052],
  [2010,.6,.9,1,.64,0,.10,.076],
  [2024,.6,.9,1,.56,0,.14,.17],
  [2025,.73,1.12,1.015,1.045,.155,0,.02]
];
function roomLight(y,initialYear){
  const right=grades.findIndex(row=>row[0]>=y);
  const b=grades[right],a=grades[Math.max(0,right-1)],t=right?(y-a[0])/(b[0]-a[0]):0;
  const [_,sat,light,contrast,prop,sun,cool,dust]=a.map((val,i)=>val+(b[i]-val)*t);
  const s=world.style;
  s.setProperty('--exposure',prop);
  s.setProperty('--prop-color',y===2009?.58:y>2009&&y<2025?.65:1);
  s.setProperty('--silver',cool);
  s.setProperty('--dust',dust);
  s.setProperty('--warm',sun);
  curtains.setYear(y,initialYear);
  world.classList.toggle('after',y>=2009);
  world.classList.toggle('return',y===2025);
  s.setProperty('--age-dim',Math.max(0,1-light/1.058)*(y>=2010&&y<=2024?.18:.82));
  actions.changeYear(y);
  if(clock)clock.refresh();
}
function initialiseHistory(camera){
  const range=get('year'),title=get('chapterName'),jump=get('chapter'),stamp=get('yearText');
  const prev=get('earlier'),next=get('later'),timeline=get('timeline');
  const dated=[...world.querySelectorAll('.dated')];
  const read=storyReader(camera);
  const marks=get('marks');
  const labels=[1994,1997,2000,2005,2009,2015,2020,2025];
  for(let y=1994;y<=2025;y++){
    const tick=node('tick',marks,{left:((y-1994)/31*100)+'%'});
    if(milestones.includes(y))tick.classList.add('key');
    if(labels.includes(y)){
      tick.dataset.label=String(y);
      tick.classList.add('labelled');
    }
  }
  const ticks=[...marks.children];
  for(const e of world.querySelectorAll('.album,.print,.piece')){
    e.style.filter=(e.style.filter||'brightness(1)')+' brightness(var(--exposure)) saturate(var(--prop-color)) var(--day-grade)';
  }
  const activeAt=(element,y)=>+element.dataset.from<=y&&+element.dataset.to>=y;
  function setYear(y,first=false){
    y=Math.max(1994,Math.min(2025,Math.round(y)));
    if(!first&&y===years.current)return;
    const previous=years.current;
    years.current=y;
    read.clearHint();
    if(!first)camera.wake(true);
    range.value=String(y);
    roomLight(y,previous);
    broadcast.year(y);
    homecoming.year(y);
    for(const part of dated){
      const gone=!activeAt(part,y);
      part.classList.toggle('gone',gone);
      part.inert=gone;
      part.setAttribute('aria-hidden',String(gone));
    }
    const [key,label]=chapterAt(y);
    for(const [id,el] of things){
      const meta=storyOf(id,y);
      el.setAttribute('aria-label',meta.title+(records[id]?' · '+meta.year:''));
      el.tabIndex=el.closest('.gone')?-1:0;
    }
    stamp.textContent=String(y);
    title.textContent=y>=2009&&y<2025?'消失的十六年':label;
    jump.setAttribute('aria-label',y+'，'+(y>=2009&&y<2025?'进入互动章节，':'打开故事，')+title.textContent);
    jump.title=y>=2009&&y<2025?'整理这间客厅，等到 2025 年':'读故事 · '+label;
    jump.dataset.key=key;
    range.setAttribute('aria-valuetext',y+' 年，'+label);
    timeline.style.setProperty('--elapsed',((y-1994)*100/31)+'%');
    ticks.forEach((tick,i)=>tick.classList.toggle('passed',i<=y-1994));
    const earlier=milestones.filter(v=>v<y).pop(),later=milestones.find(v=>v>y);
    prev.disabled=!earlier;next.disabled=!later;
    prev.title=earlier?'回到 '+earlier:'最早年份';
    next.title=later?'前往 '+later:'最后年份';
    prev.setAttribute('aria-label',prev.title);
    next.setAttribute('aria-label',next.title);
  }
  function settle(){
    const y=years.current;
    const key=chapterAt(y)[0];
    broadcast.arrive(y);
    if(y===2025&&curtains.amount<.99){
      camera.reveal(things.get('window'),true);
      return;
    }
    if(milestones.includes(y)||key==='window'){
      const el=things.get(key);
      camera.reveal(el,key==='window',y===2009);
      if(key!=='window')read.cue(el);
    }
  }
  function step(direction){
    pauseYears();
    const target=(direction<0?[...milestones].reverse():milestones).find(y=>(y-years.current)*direction>0);
    if(target){setYear(target);updateTransport();settle()}
  }
  const yearPlay=get('yearPlay'),yearRate=get('yearRate');
  let playing=false,rate=1,due=0;
  const queueYear=frames.repeat(now=>{if(!playing)return false;if(now>=due)advance();return playing?Math.max(0,due-now):false},false);
  function updateTransport(){
    const end=years.current===2025;
    yearPlay.title=playing?'暂停年代':end?'从 1994 年重播':'播放年代';
    yearPlay.setAttribute('aria-label',yearPlay.title);
    yearPlay.querySelector('path').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4v16l13-8Z');
    yearRate.textContent=rate+'×';
    yearRate.title=rate===4?'恢复正常速度':'快进至 '+rate*2+' 倍速';
    yearRate.setAttribute('aria-label',yearRate.title);
  }
  function pauseYears(){
    playing=false;
    updateTransport();
  }
  function advance(){
    if(!playing||get('story').open||document.hidden){pauseYears();return}
    const y=years.current+1;
    setYear(y);
    if(milestones.includes(y))settle();
    if(y>=2025)pauseYears();
    else scheduleYear();
  }
  function scheduleYear(){
    const dwell=milestones.includes(years.current)?3500:years.current>2010?600:1200;
    due=performance.now()+dwell/rate;
    queueYear();
  }
  function playYears(){
    if(years.current===2025){setYear(1994);settle()}
    playing=true;
    updateTransport();
    scheduleYear();
  }
  yearPlay.onclick=()=>playing?pauseYears():playYears();
  yearRate.onclick=()=>{
    rate=rate===4?1:rate*2;
    playYears();
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseYears()});
  get('story').addEventListener('opening',pauseYears);
  view.addEventListener('stopTour',pauseYears);
  view.addEventListener('pointerdown',pauseYears);
  view.addEventListener('wheel',pauseYears,{passive:true});
  document.querySelector('.tools').addEventListener('click',pauseYears);
  range.addEventListener('input',()=>{setYear(+range.value);pauseYears()});
  range.addEventListener('change',()=>{setYear(+range.value);pauseYears();settle()});
  range.addEventListener('pointerdown',()=>{pauseYears();camera.halt();read.clearHint();camera.wake(true)});
  prev.addEventListener('click',()=>step(-1));
  next.addEventListener('click',()=>step(1));
  jump.addEventListener('click',()=>{
    if(years.current>=2009&&years.current<2025)homecoming.start();
    else read.open(jump.dataset.key,jump);
  });
  timeline.addEventListener('pointerenter',()=>camera.wake());
  journal.attach(camera,read,pauseYears);
  years.go=(y,focus=true)=>{
    pauseYears();
    setYear(y);
    updateTransport();
    if(focus)settle();
  };
  years.read=read;
  setYear(1994,true);
  updateTransport();
  frames.once(()=>read.cue(things.get('maybe'),true));
}

