const homecoming=(()=>{
  const memory=get('memory'),hint=get('memoryHint'),dialog=get('worktop'),detail=get('detailView');
  const steps=[
    ['red','看看窗边的红吉他'],
    ['tv','擦去电视屏幕上的灰'],
    ['soul','擦一擦最后一张唱片'],
    ['paper','把地板上的报纸折起来'],
    ['deck','让唱机再转一次'],
    ['window','拉开窗帘，看看街对面']
  ];
  // The dates below pace the visitor's return to the empty room, not events
  // in the band's biography. A visit started later never rewinds the year.
  const visits=[2009,2010,2014,2019,2024,2024];
  let camera,index=-1,drag=null,work=null,ending=0,advancing=false,first=0;
  const active=()=>index>=0;
  function hide(){
    memory.hidden=true;
    index=-1;
    world.classList.remove('restoring');
  }
  function next(step){
    if(years.current<visits[step]){
      advancing=true;
      try{years.go(visits[step],false)}finally{advancing=false}
    }
    index=step;
    const [id,title]=steps[index];
    const target=things.get(id);
    memory.hidden=false;
    memory.classList.toggle('upper',id==='paper'||id==='soul');
    hint.textContent=title;
    hint.dataset.step=(step-first+1)+' / '+(steps.length-first);
    hint.onclick=()=>{camera.reveal(target,true);years.read.cue(target,false,true)};
    hint.title='定位物件';
    hint.setAttribute('aria-label',title+'，点击定位');
    camera.reveal(target,true);
    actions.dismiss();
    years.read.clearHint();
  }
  function start(){
    if(active()){hint.click();return}
    journal.hide();broadcast.silent();
    actions.menu(false);
    view.dispatchEvent(new Event('stopTour'));
    sound.unlock();
    world.classList.add('restoring');
    world.classList.remove('tidy','cleanTV','cleanSleeve');
    first=years.current===2009?0:1;
    if(!first)next(0);
    else{
      curtains.open(false);
      next(1);
    }
  }
  function year(y){
    if(y!==2025&&ending){clearTimeout(ending);ending=0}
    if(active()&&!advancing)hide();
    if(y<2009||y===2025)world.classList.remove('tidy','cleanTV','cleanSleeve');
  }
  function complete(){
    if(!active()||index!==5)return;
    hide();
    years.go(2025,false);
    sound.key();
    ending=setTimeout(()=>{
      ending=0;
      if(years.current!==2025||document.querySelector('dialog[open]')||view.classList.contains('moving'))return;
      camera.reveal(things.get('ticket'),true);
      broadcast.arrive(2025);
      actions.say('钥匙响了。茶几上多了张票根。',()=>years.read.open('ticket',things.get('ticket')));
    },lessMotion.matches?0:1700);
  }
  function opened(){
    if(active()&&index===5)complete();
  }
  function advance(){
    if(index===4){
      curtains.open(false);
      next(5);
    }else if(index>=0&&index<5)next(index+1);
  }
  function close(){
    drag=null;
    work=null;
    dialog.close();
  }
  function finish(){
    const id=work;
    if(!id)return;
    close();
    if(id==='paper')world.classList.add('tidy');
    if(id==='tv')world.classList.add('cleanTV');
    if(id==='soul')world.classList.add('cleanSleeve');
    if(active()&&steps[index][0]===id)advance();
  }
  function photo(x,y,w,h){
    const canvas=document.createElement('canvas');
    canvas.width=w*2;canvas.height=h*2;
    canvas.getContext('2d').drawImage(images.room,x,y,w,h,0,0,w*2,h*2);
    return canvas;
  }
  function dust(){
    const sheet=document.createElement('canvas');
    sheet.width=350;sheet.height=350;
    sheet.className='dust';
    const ctx=sheet.getContext('2d');
    const dots=ctx.createImageData(350,350);
    for(let i=0;i<dots.data.length;i+=4){
      const a=Math.random();
      dots.data[i]=180+a*45;dots.data[i+1]=165+a*42;dots.data[i+2]=135+a*36;dots.data[i+3]=80+a*90;
    }
    ctx.putImageData(dots,0,0);
    const cells=new Set();
    function wipe(e){
      if(!drag||drag.id!==e.pointerId)return;
      const bounds=sheet.getBoundingClientRect();
      const x=(e.clientX-bounds.left)*350/bounds.width,y=(e.clientY-bounds.top)*350/bounds.height;
      const from=drag.last||[x,y];
      ctx.globalCompositeOperation='destination-out';
      ctx.lineWidth=66;ctx.lineCap='round';ctx.beginPath();
      ctx.moveTo(from[0],from[1]);ctx.lineTo(x+.1,y+.1);ctx.stroke();
      drag.last=[x,y];
      for(let i=0;i<10;i++)for(let j=0;j<10;j++){
        const ax=i*35+17.5,ay=j*35+17.5;
        const dx=x-from[0],dy=y-from[1];
        const u=Math.min(1,Math.max(0,((ax-from[0])*dx+(ay-from[1])*dy)/(dx*dx+dy*dy||1)));
        if(Math.hypot(ax-from[0]-u*dx,ay-from[1]-u*dy)<33)cells.add(i+j*10);
      }
      if(cells.size>=65){
        sheet.hidden=true;drag=null;
        get('workHint').textContent=work==='tv'?'屏幕里又能看见窗户的倒影了。':'封套上，云团和伸出的手又清楚了。';
        get('workAction').textContent='放回去';
        get('workAction').onclick=finish;
      }
    }
    sheet.onpointerdown=e=>{
      if(drag||e.button)return;
      sheet.setPointerCapture(e.pointerId);
      drag={id:e.pointerId};wipe(e);
    };
    sheet.onpointermove=wipe;
    sheet.onpointerup=sheet.onpointercancel=()=>{drag=null};
    detail.appendChild(sheet);
    get('workAction').textContent='擦干净';
    get('workAction').onclick=()=>{
      sheet.hidden=true;
      get('workHint').textContent='灰尘落在了手心里。';
      get('workAction').textContent='放回去';
      get('workAction').onclick=finish;
    };
  }
  function inspect(id){
    work=id;
    dialog.querySelector('small').textContent=years.current+'　 /　 WEST DIDSBURY';
    detail.classList.remove('folded');
    actions.dismiss();years.read.clearHint();
    const title=get('workTitle'),text=get('workHint'),button=get('workAction');
    let pressed=false;
    button.onpointerdown=()=>{pressed=true};
    button.onpointercancel=()=>{pressed=false};
    button.addEventListener('click',e=>{
      if(e.detail&&!pressed)e.stopImmediatePropagation();
      pressed=false;
    },{capture:true,once:true});
    detail.replaceChildren();
    detail.dataset.kind=id;
    button.disabled=false;
    button.textContent='放回去';
    button.onclick=finish;
    if(id==='red'){
      title.textContent='巴黎之后';
      text.textContent='琴身上有一道裂痕。2009 年 8 月，巴黎的演出取消，Noel 离开了乐队。把琴放回窗边，看看一年后的客厅。';
      const image=photo(975,301,123,264);
      const crack=world.querySelector('.fault svg').cloneNode(true);
      const ctx=image.getContext('2d');
      ctx.scale(2,2);ctx.translate(15,127);
      ctx.strokeStyle='#190b03';ctx.lineWidth=1.6;
      ctx.stroke(new Path2D(crack.querySelector('path').getAttribute('d')));
      detail.append(image);
      button.textContent='放回窗边 · 2010';
    }else if(id==='tv'||id==='soul'){
      title.textContent=id==='tv'?'电视上的灰':'最后一张唱片';
      text.textContent=id==='tv'?'用手指或鼠标擦一擦玻璃，看看里面还映着什么。':
        '唱片堆最上面，还是 2008 年的那一张。用手抹去封套上的灰。';
      detail.append(id==='tv'?photo(1143,383,87,81):images.soul.cloneNode());
      dust();
    }else if(id==='paper'){
      title.textContent='一张旧报纸';
      text.textContent='把报纸的右边往左翻，沿着旧折痕叠好。';
      button.textContent='沿折痕对折';
      newspaper.inspect(detail,button,()=>{
        detail.classList.add('folded');
        text.textContent='旧的折痕还在，轻轻一压就平了。';
        button.textContent='放回地板';
        button.onclick=finish;
      });
    }else if(id==='deck'){
      title.textContent='唱针落下';
      text.textContent='转盘转起来了。等一圈，听听同一道划痕会不会再响一次。';
      detail.append(photo(1704,330,182,103));
      button.textContent='落针';
      button.onclick=()=>{
        sound.toggle('vinyl',true,true);
        button.textContent='去窗边';
        button.onclick=finish;
      };
    }
    dialog.showModal();
    button.focus({preventScroll:true});
  }
  function use(id){
    if(!active())return false;
    if(id!==steps[index][0])return false;
    if(id==='window'){curtains.open(true);return true}
    inspect(id);return true;
  }
  function attach(c){
    camera=c;
    get('leaveMemory').onclick=hide;
    get('putBack').onclick=close;
    const interrupt=()=>{if(ending){clearTimeout(ending);ending=0}};
    document.addEventListener('pointerdown',interrupt,true);
    document.addEventListener('wheel',interrupt,{passive:true});
    document.addEventListener('keydown',interrupt,true);
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&active()&&!document.querySelector('dialog[open]')){hide();e.stopImmediatePropagation()}
    },true);
    dialog.addEventListener('close',()=>{
      detail.classList.remove('folded');
      work=null;drag=null;
      frames.resume();
    });
    let outside=false;
    dialog.addEventListener('pointerdown',e=>{outside=e.target===dialog});
    dialog.addEventListener('click',e=>{
      if(e.target===dialog&&outside)close();
      outside=false;
    });
    const dust=node('detail',get('far'),at(1144,387,82,73));
    dust.id='tvDust';
    get('chapter').addEventListener('pointerenter',()=>camera.wake());
  }
  function paper(){
    if(!active())years.read.open('paper',things.get('paper'));
    else if(index===3)inspect('paper');
    else hint.click();
  }
  return {attach,use,year,start,paper,opened,leave:hide};
})();
