// Clues point to details on the supplied 1994 sleeve. All crops use its original coordinates.
const journal=(()=>{
  const pieces=[
    ['globe','整个世界','巡演带回的东西，挂起来转了一圈，地图就糊了。','往高处找，那根细线一直连到天花板。',[808,102,300],'充气地球仪','长曝光时它还在转。封面上那一圈蓝色，就是转动留下的。'],
    ['wine','杯里装的什么','看着像红酒，其实是黑加仑。别让它被人一脚踢翻。','低头看电视前的木地板。',[963,898,192],'高脚杯','为免照片看起来像啤酒广告，桌边的罐子换成了装饮料的杯子。'],
    ['tv','电影没看完','拍照时，这里正在放一部意大利西部片。','在红吉他和壁炉之间找一块弧形玻璃。',[926,445,148],'老电视','封面里电视上放着《黄金三镖客》，Noel 最喜欢的电影。'],
    ['flamingo','粉色房客','一条细腿，弯弯的脖子，差一点就被裁出了画面。','往壁炉台右端看。',[1068,261,132],'火烈鸟','这只火烈鸟本来就住在 Bonehead 的客厅里。'],
    ['george','客队也有一席','一屋子曼城球迷，偏偏还摆着一位曼联球星的照片。','看凸窗右边，小相框挨着窗帘。',[808,545,110],'George Best','房主 Bonehead 支持曼联。Gallagher 兄弟也同意把 Best 留在照片里。'],
    ['burt','沙发旁的客人','乐队以外还多了一张脸。他是 Noel 喜欢的作曲家。','看沙发旁露在唱片后面的半张人像。',[0,657,194],'Burt Bacharach','这张脸印在一张唱片的内页上，在首专封面的左下角。']
  ];
  const key='oasis-room.sleeve.v1',book=get('journal'),sideA=get('sideA'),sideB=get('sideB'),slip=get('slip');
  const list=get('clues'),board=get('squares'),copy=get('printCopy'),caption=get('puzzleText');
  let cam,reader,pause,chosen=null,arm=null,drag=null,preview=false,again=false;
  let found=new Set(),tiles=[],moves=0,saved=true;
  const solved=()=>tiles.length===9&&tiles.every((v,i)=>v===i);
  function load(){
    try{
      const state=JSON.parse(localStorage.getItem(key)||'{}');
      found=new Set(pieces.filter(([k])=>state.done?.includes(k)).map(p=>p[0]));
      if(Array.isArray(state.grid)&&state.grid.length===9&&[...state.grid].sort().join('')==='012345678')tiles=state.grid;
      moves=Number.isSafeInteger(state.moves)?state.moves:0;
    }catch{saved=false}
  }
  function save(){
    try{localStorage.setItem(key,JSON.stringify({done:[...found],grid:tiles,moves}))}catch{saved=false}
  }
  function crop(host,[x,y,w]){
    const image=images.maybe.cloneNode();
    Object.assign(image.style,{width:120000/w+'%',left:-100*x/w+'%',top:-100*y/w+'%'});
    image.alt='';host.appendChild(image);
  }
  function stamp(){
    const all=found.size===6;
    get('hunt').classList.toggle('inked',found.size>0);
    get('hunt').title='封面寻迹 · '+found.size+' / 6';
    get('tally').textContent='已找到 '+found.size+' / 6'+(saved?'':' · 仅本次保留');
    get('sideBLink').disabled=!all;
    get('sideBLink').textContent=solved()?'看完整封面 ↗':all?(moves?'继续拼图 ↗':'拼回封面 ↗'):'还差 '+(6-found.size)+' 件';
  }
  function hide(){
    chosen=null;slip.hidden=true;document.body.classList.remove('searching');
  }
  function pin(i,won=false){
    const [id,name,clue,hint,box,object]=pieces[i];
    chosen=i;
    actions.dismiss();reader.clearHint();pause();
    get('backBook').firstElementChild.textContent=found.size+' / 6';
    slip.querySelector('strong').textContent=won?'已找到 · '+object:name;
    slip.querySelector('p').textContent=won?(found.size===6?'六件都在。现在来拼回这张封面。':pieces[i][6]):clue;
    const peek=get('peek');
    peek.textContent=won?(found.size===6?'去拼图':'下一条'):'提示';
    peek.onclick=()=>{
      if(won){
        if(found.size===6){show();puzzle()}
        else pin(pieces.findIndex(p=>!found.has(p[0])));
      }else{
        slip.querySelector('p').textContent=hint;
        peek.textContent='带我去';
        peek.onclick=()=>{
          const el=things.get(id);
          cam.reveal(el);reader.cue(el,false,true);
        };
      }
    };
    slip.classList.toggle('gotIt',won);
    slip.classList.toggle('upper',id==='wine'||id==='burt');
    document.body.classList.add('searching');
    slip.hidden=false;
    cam.wake(true);
  }
  function choose(id){
    if(chosen===null)return false;
    const pos=pieces.findIndex(p=>p[0]===id);
    if(pos<0||found.has(id))return false;
    found.add(id);save();stamp();pin(pos,true);return true;
  }
  function page(){
    cancelDrag();
    get('jTitle').textContent='封面寻迹';
    sideA.hidden=false;sideB.hidden=true;
    book.classList.remove('jigsaw');
    list.replaceChildren();stamp();
    pieces.forEach(([id,name,clue,hint,box,object],i)=>{
      const ok=found.has(id);
      const b=document.createElement('button');b.className='scrap'+(ok?' found':'');b.dataset.clue=id;
      const fig=document.createElement('i'),text=document.createElement('span'),label=document.createElement('strong'),small=document.createElement('small');
      if(ok)crop(fig,box);else fig.textContent='0'+(i+1);
      label.textContent=ok?object:name;
      small.textContent=ok?'已找到 · 看故事 ↗':clue;
      text.append(label,small);b.append(fig,text);
      b.onclick=()=>{
        book.close();
        if(ok)reader.open(id,things.get(id));else pin(i);
      };
      list.appendChild(b);
    });
    book.scrollTop=0;
  }
  function show(){
    if(get('story').open)return;
    broadcast.silent();homecoming.leave();
    hide();pause();actions.menu(false);actions.dismiss();reader.clearHint();cam.halt();cam.wake(true);
    page();
    if(!book.open)book.showModal();
    get('shutBook').focus({preventScroll:true});
  }
  function shuffle(){
    const seq=Array.from({length:9},(_,i)=>i);
    do{
      for(let i=8;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [seq[i],seq[j]]=[seq[j],seq[i]];
      }
    }while(seq.some((v,i)=>v===i));
    tiles=seq;moves=0;save();
  }
  function captionText(){
    if(preview)return '这是 1994 年的原版封面。再点一次，接着拼。';
    if(solved())return '用了 '+moves+' 步。点封面上的小圆点，对照那年客厅里的六处细节。';
    const count=tiles.filter((n,i)=>n===i).length;
    return '对上了 '+count+' / 9 格　'+(arm===null?'点两格互换，也可以直接拖动。':'再点一格交换，点原格取消。');
  }
  function drawBoard(focus){
    const won=solved();
    get('jTitle').textContent=won?'Definitely Maybe':'拼回封面';
    board.hidden=won||preview;copy.hidden=!board.hidden;
    get('compare').hidden=won;get('compare').textContent=preview?'继续拼':'看原图';
    get('newGame').textContent=again?'确认重拼':won?'再拼一次':'重拼';
    caption.textContent=captionText();
    if(!board.hidden)board.querySelectorAll('.square').forEach((b,i)=>{
      const value=tiles[i];
      const img=b.firstChild;
      img.style.left=-(value%3)*100+'%';img.style.top=-Math.floor(value/3)*100+'%';
      b.setAttribute('aria-pressed',String(arm===i));
      b.setAttribute('aria-label','第 '+(i+1)+' 格'+(value===i?'，已对齐':'，可交换'));
      b.classList.toggle('correct',value===i);
      b.classList.toggle('selected',arm===i);
    });
    copy.classList.toggle('solved',won);
    for(const marker of copy.querySelectorAll('button'))marker.hidden=!won;
    if(focus&&won)get('toA').focus({preventScroll:true});
  }
  function puzzle(){
    if(found.size!==6)return;
    if(tiles.length!==9)shuffle();
    arm=null;preview=false;again=false;
    sideA.hidden=true;sideB.hidden=false;book.classList.add('jigsaw');
    drawBoard();book.scrollTop=0;
    (solved()?get('toA'):board.firstChild).focus({preventScroll:true});
  }
  function swap(a,b){
    [tiles[a],tiles[b]]=[tiles[b],tiles[a]];
    arm=null;moves++;again=false;save();drawBoard(true);stamp();
  }
  function pick(i){
    if(preview||solved())return;
    if(arm===null||arm===i){arm=arm===i?null:i;drawBoard()}
    else swap(arm,i);
  }
  function cancelDrag(){
    if(!drag)return;
    drag.source.classList.remove('held');
    board.querySelectorAll('.over').forEach(el=>el.classList.remove('over'));
    drag.ghost?.remove();drag=null;
  }
  function atTile(e){
    const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.square');
    return el&&board.contains(el)?el:null;
  }
  function initBoard(){
    const full=images.maybe.cloneNode();full.alt='Definitely Maybe 原版封面';
    copy.appendChild(full);
    for(const [i,[id,,,,[x,y,w],label,story]] of pieces.entries()){
      const mark=document.createElement('button');
      mark.className='spot';mark.textContent=String(i+1);
      mark.setAttribute('aria-label',label);
      mark.style.left=((x+w/2)/12)+'%';mark.style.top=((y+w/2)/12)+'%';
      mark.onclick=()=>{caption.textContent=label+' · '+story};
      copy.appendChild(mark);
    }
    for(let i=0;i<9;i++){
      const b=document.createElement('button');b.className='square';b.dataset.cell=i;
      const img=images.maybe.cloneNode();img.alt='';b.appendChild(img);board.appendChild(b);
      b.onclick=e=>{if(!e.detail)pick(i)};
      b.onpointerdown=e=>{
        if(e.button||drag||!e.isPrimary)return;
        b.setPointerCapture(e.pointerId);
        drag={source:b,id:e.pointerId,i,x:e.clientX,y:e.clientY};
      };
      b.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const x=e.clientX-drag.x,y=e.clientY-drag.y;
        if(!drag.ghost&&Math.hypot(x,y)<6)return;
        if(!drag.ghost){
          const rect=b.getBoundingClientRect(),root=book.getBoundingClientRect();
          drag.ghost=b.cloneNode(true);drag.ghost.tabIndex=-1;drag.ghost.setAttribute('aria-hidden','true');
          Object.assign(drag.ghost.style,at(rect.left-root.left,rect.top-root.top+book.scrollTop,rect.width,rect.height));
          drag.ghost.className='square lift';book.appendChild(drag.ghost);b.classList.add('held');
        }
        drag.ghost.style.transform='translate('+x+'px,'+y+'px) rotate(-3deg)';
        const over=atTile(e);board.querySelectorAll('.over').forEach(el=>el.classList.remove('over'));
        if(over&&over!==b)over.classList.add('over');
      };
      b.onpointerup=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const dest=atTile(e),moving=!!drag.ghost;
        cancelDrag();
        if(!moving&&dest===b)pick(i);else if(dest&&dest!==b)swap(i,+dest.dataset.cell);
      };
      b.onpointercancel=b.onlostpointercapture=cancelDrag;
    }
  }
  function attach(camera,read,stop){
    cam=camera;reader=read;pause=stop;load();stamp();initBoard();
    get('hunt').onclick=show;get('backBook').onclick=show;get('leaveTrail').onclick=hide;
    get('shutBook').onclick=()=>book.close();
    get('sideBLink').onclick=puzzle;get('toA').onclick=page;
    get('paperStory').onclick=()=>{book.close();read.open('notebook',things.get('notebook'))};
    get('compare').onclick=()=>{preview=!preview;arm=null;again=false;drawBoard()};
    get('newGame').onclick=()=>{
      if(!again&&!solved()&&moves){again=true;get('newGame').textContent='确认重拼';return}
      shuffle();puzzle();
    };
    book.addEventListener('click',e=>{if(e.target===book&&!drag)book.close()});
    book.addEventListener('close',()=>{cancelDrag();frames.resume()});
    window.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&chosen!==null&&!book.open&&!get('story').open){
        e.stopImmediatePropagation();hide();
      }
    },true);
  }
  return {attach,show,choose,hide};
})();
