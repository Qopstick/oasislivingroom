// One frame driver. Expensive environmental updates use the room's pausable time.
const frames=(()=>{
  const next=new Set(),jobs=[];
  let slot=0,alarm=0,clock=0,previous=performance.now(),busy=false;
  function wake(){
    if(alarm){clearTimeout(alarm);alarm=0}
    if(!slot&&!busy&&!document.hidden)slot=requestAnimationFrame(run);
  }
  function run(now){
    slot=0;busy=true;
    const paused=view.classList.contains('moving')||get('story').open||get('journal').open||get('receiver').open||get('worktop').open||get('tuner').open;
    if(!paused)clock+=Math.max(0,now-previous);
    previous=now;
    const batch=[...next];next.clear();
    let wait=Infinity;
    try{
      for(const fn of batch)fn(now);
      for(const job of jobs){
        if(job.slow&&paused)continue;
        const t=job.slow?clock:now;
        if(job.due<=t+.5){
          const ms=job.fn(t);
          job.due=ms===false?Infinity:t+ms;
        }
        wait=Math.min(wait,job.due-t);
      }
    }finally{
      busy=false;
      if(next.size||wait<17)wake();
      else if(isFinite(wait))alarm=setTimeout(wake,Math.max(2,wait-8));
    }
  }
  function repeat(fn,slow=true){
    const job={fn,slow,due:0};
    jobs.push(job);wake();
    return ()=>{job.due=0;wake()};
  }
  document.addEventListener('visibilitychange',()=>{previous=performance.now();if(!document.hidden)wake()});
  get('story').addEventListener('close',()=>{previous=performance.now();wake()});
  return {repeat,once(fn){next.add(fn);wake();return 1},get now(){return clock},
    resume(){previous=performance.now();wake()}};
})();
const lessMotion=matchMedia('(prefers-reduced-motion: reduce)');
