let clock=null;
function startClock(camera){
  const slider=get('hour'),play=get('play'),toggle=get('switch'),readout=get('time');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let sunshine=1,beam=0,minutes=900,playing=false,last=0,fire=0,manualFire=null;
  const burn=fireplace(get('fire'));
  const clamp=v=>Math.min(1,Math.max(0,v));
  const smooth=v=>clamp(v)**2*(3-2*clamp(v));
  const pad=n=>String(n).padStart(2,'0');
  function paint(t){burn(t,fire,sound.flare())}
  const sun=world.querySelector('.sunShadow'),cast=world.querySelector('.guitarCast');
  function aperture(value){
    // Keep high-frequency updates local. Root CSS variables would re-resolve
    // the embedded photographic masks on every object on every pointer move.
    const amount=sunshine*value;
    sun.style.opacity=.65*amount;
    cast.style.opacity=amount;
    get('rays').style.opacity=amount*.62;
    get('light').style.opacity=beam*value;
    get('weathered').style.setProperty('--sunlight',amount);
    get('moonlight').style.opacity=.5+.5*value;
  }
  function refresh(){
    const h=minutes/60;
    const dawn=smooth((h-4.6)/3.7);
    const dusk=smooth((h-16.6)/4.1);
    const day=dawn*(1-dusk),night=1-day;
    const wet=world.classList.contains('rainy');
    const warm=clamp(1-Math.abs(h-18.35)/2.4)*(wet?.28:1);
    const early=clamp(1-Math.abs(h-6.55)/2.6);
    interior.set(h,wet);
    const s=world.style;
    const darkness=night;
    const brightness=(1-darkness*.59-warm*.1-early*.06)*(wet?.85+.07*night:1);
    const sat=(1-darkness*.38+warm*.17)*(wet?.68:1);
    const round=x=>Math.round(x*12)/12;
    s.setProperty('--day-grade','brightness('+round(brightness)+') saturate('+round(sat)+') sepia('+round(warm*.21)+')');
    get('rays').style.transform='translateX('+px((h-15)*32)+') skewX('+(33+(h-15)*3)+'deg)';
    s.setProperty('--night',night);
    s.setProperty('--morning',early);
    s.setProperty('--evening',warm);
    sunshine=wet?0:day;
    beam=sunshine*(.24+warm*.22+early*.1);
    aperture(curtains.lightLevel);
    s.setProperty('--shift',px((h-15)*22));
    s.setProperty('--dust-visibility',wet||day<.09?'hidden':'visible');
    fire=manualFire!==null?Number(manualFire):curtains.canPull()?0:smooth((h-16.5)/3.2)+1-smooth((h-5.4)/2.2);
    s.setProperty('--fire',fire);

    get('clock').style.setProperty('--time',100*minutes/1439+'%');
    const value=Math.floor(minutes);
    const text=pad(Math.floor(value/60))+':'+pad(value%60);
    if(readout.value!==text){
      readout.value=text;
      slider.value=value;
      slider.setAttribute('aria-valuetext',text);
    }
    const isNight=h<6||h>=19.5;
    toggle.classList.toggle('night',isNight);
    toggle.title=isNight?'切换到白天':'切换到夜晚';
    toggle.setAttribute('aria-label',toggle.title);
    if(!fire)get('hearth').style.opacity=0;
    else if(lessMotion.matches)paint(0);
    wakeFire();
  }
  const wakeFire=frames.repeat(t=>{
    if(!fire||reduced.matches)return false;
    paint(t/1000);return 49;
  });
  const schedule=frames.repeat(t=>{
    if(!playing)return false;
    const m=Math.floor(minutes);
    minutes=(minutes+Math.max(0,t-last)*.004)%1440;
    last=t;
    if(Math.floor(minutes)!==m)refresh();
    return 125;
  });
  function playback(state){
    playing=state;
    play.title=playing?'暂停昼夜':'播放昼夜';
    play.setAttribute('aria-label',play.title);
    play.querySelector('path').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4v16l13-8Z');
    last=frames.now;
    schedule();
  }
  play.onclick=()=>playback(!playing);
  const seek=val=>{playback(false);minutes=val;camera.wake(true);refresh()};
  slider.addEventListener('input',()=>seek(+slider.value));
  slider.addEventListener('pointerdown',()=>playback(false));
  toggle.onclick=()=>seek(toggle.classList.contains('night')?900:1320);
  clock={refresh,aperture,lit:()=>fire>.1,fire(v){manualFire=v;refresh()},reset(){manualFire=null}};
  refresh();playback(!lessMotion.matches);
}
