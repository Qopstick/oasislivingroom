const broadcast=(()=>{
  const official='https://oasisinet.com/';
  const club='https://www.mancity.com/';
  const history=official+'the-story/';
  const city=club+'club/manchester-city-history';
  const london='https://www.theguardian.com/media/2012/apr/18/twitter-ceefax-demise';
  const sources={
    debut:official+'music/definitely-maybe/',
    road:club+'features/oasis/',
    field:official+'music/oasis-knebworth-1996/',
    album:official+'music/be-here-now/',
    paris:'https://www.theguardian.com/music/2009/aug/28/noel-gallagher-leaves-oasis',
    tour:official+'news/oasis-live-25/',
    cardiff:official+'live/7962-2/',
    songs:official+'music/the-masterplan/',
    interview:'https://www.loudersound.com/bands-artists/noel-gallaghers-track-by-track-guide-to-whats-the-story-morning-glory',
    master:'https://www.oasis-recordinginfo.co.uk/track-by-track-noel-gallagher-on-the-masterplan.html',
    guitar:'https://www.guitarworld.com/features/oasis-rubber-soul',
    strip:club+'news/mens/noel-gallagher-definitely-city-launch-interview-63861685',
    radio:official+'music/supersonic/'
  };
  const calls=[
    [1994,'唱片店，曼彻斯特','刚把新唱片摆上架，转身就有人来问，封面上那间客厅在哪儿。','你猜我怎么答的？我说，你先把唱片翻过来，看看咱们这里还有没有货。','8 月 29 日，《Definitely Maybe》发行，首周登上英国专辑榜榜首。',sources.debut],
    [1996,'Knebworth，场外','我走到大门才想起来，咱们说好在入口碰头。这里到处都是人。','你还记得四月在缅因路吗？那天咱们还能约在球场的看台下面。今天得换个办法。','8 月 10 日和 11 日，Oasis 在 Knebworth 连演两晚，约 25 万人到场。',sources.field],
    [1997,'午夜，唱片店','店里刚开门。你把封套上的日历看清楚了吗？','对，就今天。平常周一上新，这回大家在星期四的零点就来了。','8 月 21 日，《Be Here Now》在英国发行。首日售出约 40 万张。',sources.album],
    [2009,'巴黎，演出取消','喂，我还在场外。有人把今晚的演出从告示牌上撤掉了。','刚收到消息，Noel 走了。你先别等我了，把唱针抬起来吧。','8 月 28 日，巴黎近郊的 Rock en Seine 演出取消，Noel 宣布退出 Oasis。',sources.paris],
    [2025,'卡迪夫，开场前','还记得这个号码吗？我一直没舍得从电话本里划掉。','你听，外头的人都在往里走。你把窗帘拉开吧，今天两个人都到了。','7 月 4 日，Oasis Live ’25 在卡迪夫的公国球场开场。',sources.cardiff]
  ];
  const channels=[
    ['Oasis 新闻',[
      [1994,'第一张唱片','8 月 29 日，首专发行。封面里那间客厅在曼彻斯特，房主是节奏吉他手 Bonehead。',sources.debut,'maybe'],
      [1995,'四月，第一支冠军单曲','《Some Might Say》登上英国单曲榜首。秋天，第二张专辑从威尔士的 Rockfield 录音室走向唱片店。',history,'glory'],
      [1997,'午夜开售','《Be Here Now》选在星期四发行，前三天在英国卖出 663,400 张。',sources.album,'now'],
      [1998,'翻到背面','11 月 2 日，乐队把早期单曲的 B 面作品收进《The Masterplan》。',sources.songs,'plan'],
      [2002,'第一次署名','Liam 写的《Songbird》收进第五张专辑，后来成为他为 Oasis 创作的第一支单曲。',official+'news/heathen-chemistry-turns-20/','chemistry'],
      [2008,'最后一张录音室专辑','《Dig Out Your Soul》里，Liam 写了结尾的《Soldier On》。Noel 独自打了这首歌的鼓。',sources.guitar,'soul'],
      [2009,'巴黎的空舞台','8 月 28 日，演出取消。Noel 当晚宣布离队。窗边红吉他上的裂痕留在了客厅里。',sources.paris],
      [2024,'两兄弟回来了','8 月，乐队宣布重组巡演。首站定在来年夏天的卡迪夫。',history],
      [2025,'卡迪夫，7 月 4 日','Oasis Live ’25 从威尔士启程。下一站是曼彻斯特的 Heaton Park。',sources.tour]
    ]],
    ['曼城体育',[
      [1994,'Kippax 看台告别','缅因路球场的老站席关闭。球迷曾经挤在这片看台上看完整场比赛。',city],
      [1996,'球场换了主角','4 月 27 日和 28 日，Oasis 在曼城主场连演两晚。早在二月，球迷就已经绕着球场排队买票。',sources.road],
      [1997,'新队徽','新队徽上有一句拉丁文，Superbia in proelio。曼城把它解释为战斗中的骄傲。',city],
      [1999,'温布利的点球','曼城在升级附加赛决赛对阵吉林汉姆，靠点球大战赢得升级资格。',city],
      [2003,'告别缅因路','5 月 11 日，曼城在这座用了八十年的球场迎战南安普敦，随后迁往新主场。',city],
      [2011,'足总杯回来了','曼城以 1 比 0 战胜斯托克城，结束了漫长的冠军等待。',city],
      [2012,'最后一脚','对阵女王公园巡游者，阿圭罗在最后时刻进球。曼城时隔 44 年再夺顶级联赛冠军。',city],
      [2024,'一件球衣，一张封面','Noel 参与设计了 Definitely City 球衣。拍摄时，球员走进了按首专封面还原的客厅。',sources.strip,'maybe']
    ]],
    ['英伦摇滚',[
      [1994,'一张单曲的背面','《Supersonic》发行时，背面还有《Columbia》的小样。等到八月，听众才在首专里听见正式版本。',sources.radio,'maybe'],
      [1995,'同一周的两支单曲','8 月 20 日公布的英国单曲榜上，Blur 的《Country House》排第一，Oasis 的《Roll With It》排第二。','https://www.officialcharts.com/charts/singles-chart/19950820/7501/','glory'],
      [1996,'一把吉他，两种声音','Paul Weller 在《Champagne Supernova》里贡献了吉他独奏，也在《The Swamp Song》里吹口琴。',sources.interview,'glory'],
      [1998,'把 B 面翻过来','《Talk Tonight》曾藏在《Some Might Say》的背面。乐迷终于能在同一张唱片上听到这些歌。',sources.master,'plan'],
      [2002,'吉他手也写歌','Gem Archer 的《Hung In A Bad Place》排在新专第三首。Andy Bell 则写了一段短短的器乐曲。',official+'news/heathen-chemistry-turns-20/','chemistry'],
      [2008,'西塔琴进了录音室','在 Gem 写的《To Be Where There’s Life》里，Noel 试着抱起一把沉重的西塔琴，弹了一个音。',sources.guitar,'soul'],
      [2024,'首专的另一种声音','三十周年版收录了 Monnow Valley 的早期录音和 Sawmills 的未发行片段。',official+'news/definitely-maybe-is-30/','maybe']
    ]],
    ['采访档案',[
      [1994,'一首预备放在背面的歌','Noel 回忆，原计划把《Supersonic》放在 B 面，最后它成了第一支单曲。','https://www.theguardian.com/music/2009/sep/04/oasis-noel-gallagher','maybe'],
      [1995,'试音时听错的名字','谢菲尔德演出前，Liam 问哥哥，Sally 是谁？Noel 原本没唱这个名字，后来把它留在了歌里。',sources.interview,'glory'],
      [1997,'玩具琴','Noel 回忆，同名曲的开头来自一架塑料玩具钢琴。他录下反复按键的声音，再把它放慢。','https://www.musicfanclubs.org/oasis/beherenow.html','now'],
      [1998,'隧道里的吉他','去威尔士录音的火车停在隧道里。Noel 趁着等车，把《Acquiesce》的编排想了出来。',sources.master,'plan'],
      [2000,'沙发上的听众','Noel 给 Liam 放新小样。放到《Go Let It Out》，Liam 从沙发上坐了起来，举起手里的酒瓶。','https://oasisinterviews.blogspot.com/2000/03/','giants'],
      [2002,'谁来唱这首歌','Liam 试唱过《Little By Little》，听完哥哥的版本后，他觉得再唱也很难超过那一遍。','https://oasisinterviews.blogspot.com/2002/07/','chemistry'],
      [2008,'很轻的一段采访','《I’m Outta Time》里藏着 John Lennon 的声音。Noel 想把音量加倍，最后由写歌的 Liam 决定。',sources.guitar,'soul'],
      [2024,'客厅里的颜色','谈起球衣设计，Noel 说这套颜色来自《Definitely Maybe》。三十年过去，他仍然喜欢那张照片。',sources.strip,'maybe']
    ]],
    ['演出现场',[
      [1994,'曼彻斯特 · Haçienda','9 月 5 日，乐队在曼彻斯特的 Haçienda 演出。那天离首专发行刚好一周。',official+'live/05-09-1994-manchester-england-hacienda/'],
      [1995,'谢菲尔德 · 4 月 22 日','第一次在大型场馆担纲主角，Noel 也第一次在台上唱了《Don’t Look Back In Anger》。',sources.interview],
      [1996,'Knebworth · 8 月','两晚约 25 万名观众。现场专辑里的《Columbia》来自第一晚，《Wonderwall》来自第二晚。',sources.field],
      [1997,'曼彻斯特 · G-Mex','12 月 13 日，乐队回到家乡。距离第三张专辑问世还不到四个月。',official+'live/13-12-1997-manchester-england-gmex/','now'],
      [2000,'伦敦 · 温布利','七月的演出留下了乐队的第一张现场专辑《Familiar To Millions》，同年十一月发行。',official+'music/familiar-to-millions/'],
      [2005,'纽约 · 麦迪逊广场花园','6 月 22 日，乐队在纽约登台。前一个月，《Don’t Believe the Truth》刚刚发行。',official+'live/22-06-2005-new-york-ny-united-states-of-america-madison-square-garden/','truth'],
      [2009,'布宜诺斯艾利斯 · 河床球场','这一年，Oasis 的巡演来到阿根廷。几个月后，巴黎的演出取消了。',history],
      [2025,'卡迪夫 · 公国球场','7 月 4 日，兄弟俩重返同一座舞台。五场曼彻斯特演出从 7 月 11 日开始。',sources.tour]
    ]],
    ['英国生活',[
      [1994,'在电视上读报','按下遥控器上的文字键，等着新闻和赛果一页页出现。BBC 的 Ceefax 从 1974 年开始播送。',london],
      [1996,'去球场排队','想看缅因路的两场演出，得先去排队。摄影师 Jon Shard 在二月拍下了绕着球场等票的人。',sources.road],
      [2003,'周末换一条路','曼城搬到新球场，球迷也得重新熟悉去看球的路。老球场已经陪了他们八十年。',city],
      [2012,'电视文字服务退场','四月，伦敦关闭模拟电视信号，Ceefax 也从当地的电视机上消失了。',london],
      [2024,'老客厅里的新面孔','这一次坐在沙发旁的是曼城球员。球队为新球衣的照片重搭了那间九十年代客厅。',sources.strip,'maybe']
    ]]
  ];
  const receiver=get('receiver'),tuner=get('tuner'),incoming=get('incoming');
  let camera,year=1994,timer,ringStop,channel=0,page=0,call=0,part=0;
  const offered=new Set(),missed=new Set(),callbacks=get('callbacks'),callYears=get('callYears');
  let ringing=0;
  function updatePhone(){
    const n=[...missed].filter(y=>y<=year).length;
    callbacks.classList.toggle('unread',!!n);
    callbacks.title='来电簿'+(n?' · '+n+' 通未接':'');
    callbacks.setAttribute('aria-label',callbacks.title);
  }
  const historyFor=()=>calls.filter(c=>c[0]<=year);
  function silent(){
    clearTimeout(timer);
    if(ringStop)ringStop();
    ringStop=null;
    if(ringing)missed.add(ringing);
    ringing=0;updatePhone();
    incoming.hidden=true;
    things.get('phone')?.classList.remove('ringing');
  }
  function changeYear(y){
    if(year!==y)silent();
    year=y;updatePhone();
    if(tuner.open)select(channel);
  }
  function arrive(y){
    const event=calls.find(c=>c[0]===y);
    if(!event||offered.has(y)||!camera||document.hidden||document.querySelector('dialog[open]'))return;
    offered.add(y);
    if(document.body.classList.contains('searching')||!get('memory').hidden){missed.add(y);updatePhone();return}
    silent();ringing=y;
    camera.wake(true);
    incoming.firstElementChild.textContent=y+' · 电话响了';
    incoming.hidden=false;
    things.get('phone').classList.add('ringing');
    ringStop=sound.bell();
    timer=setTimeout(silent,8500);
  }
  function showCall(){
    const [date,place,line1,line2,fact,source]=historyFor()[call];
    offered.add(date);
    missed.delete(date);
    updatePhone();
    get('callStamp').textContent='来电簿　 /　 '+date+'　 /　 '+(part===2?'历史记录':'情景演绎');
    for(const tab of callYears.children){
      const y=+tab.textContent;
      tab.hidden=y>year;
      tab.setAttribute('aria-pressed',String(y===date));
      tab.classList.toggle('unread',missed.has(y));
      tab.setAttribute('aria-label',y+' 年来电'+(missed.has(y)?'，未接':''));
    }
    get('callTitle').textContent=place;
    get('callLines').textContent=[line1,line2,fact][part];
    get('callSource').href=source;
    get('callSource').hidden=part!==2;
    get('callNext').textContent=part===0?'接着读':part===1?'那天发生了什么':'挂断';
    get('callPrev').disabled=call===0;
    get('callLater').disabled=call===historyFor().length-1;
    get('callCount').textContent=(call+1)+' / '+historyFor().length;
  }
  function pickup(){
    const choices=historyFor();
    const date=ringing||choices.slice().reverse().find(c=>missed.has(c[0]))?.[0]||choices.at(-1)[0];
    ringing=0;silent();
    view.dispatchEvent(new Event('stopTour'));
    actions.dismiss();actions.menu(false);
    years.read.clearHint();
    call=choices.findIndex(c=>c[0]===date);
    part=0;
    showCall();receiver.showModal();
    get('callNext').focus({preventScroll:true});
    sound.line();
  }
  function pages(){return channels[channel][1].filter(item=>item[0]<=year)}
  function showPage(){
    const available=pages();
    const [date,title,body,source,art]=available[page];
    get('channel').textContent='CH 0'+(channel+1);
    get('station').textContent=channels[channel][0];
    get('broadcastYear').textContent=date;
    get('headline').textContent=title;
    get('report').textContent=body;
    const picture=get('broadcastArt');
    picture.replaceChildren();
    if(art){
      const image=images[art].cloneNode();
      image.alt=records[art].title;
      picture.appendChild(image);
    }
    get('broadcastSource').href=source;
    get('folioNum').textContent=(page+1)+' / '+available.length;
    get('prevPage').disabled=get('nextPage').disabled=available.length===1;
    for(const [i,btn] of [...get('presets').children].entries())btn.setAttribute('aria-pressed',String(i===channel));
  }
  const staticScreen=get('tuning'),ctx=staticScreen.getContext('2d');
  staticScreen.width=240;staticScreen.height=164;
  const grain=ctx.createImageData(240,164);
  let start=0;
  const tune=frames.repeat(t=>{
    if(!tuner.open||lessMotion.matches||t-start>285){staticScreen.hidden=true;return false}
    const pixels=grain.data;
    for(let i=0;i<pixels.length;i+=4){
      const line=(i/960|0);
      const gray=Math.random()*214+30*Math.sin(line*.12+t*.038);
      pixels[i]=gray;pixels[i+1]=gray;pixels[i+2]=gray+12;pixels[i+3]=255;
    }
    ctx.putImageData(grain,0,0);
    staticScreen.hidden=false;staticScreen.style.opacity=1-(t-start)/285;
    return 40;
  },false);
  function select(value){
    channel=(value+6)%6;
    page=pages().length-1;
    showPage();
    start=performance.now();tune();
    if(tuner.open)sound.tuning();
  }
  function watch(){
    view.dispatchEvent(new Event('stopTour'));
    years.read.clearHint();
    silent();actions.dismiss();actions.menu(false);
    tuner.showModal();
    select(channel);
    get('tvBack').focus({preventScroll:true});
  }
  function attach(c){
    camera=c;
    incoming.onclick=callbacks.onclick=pickup;
    for(const [i,[year]] of calls.entries()){
      const tab=document.createElement('button');
      tab.textContent=year;
      tab.onclick=()=>{call=i;part=0;showCall();sound.line()};
      callYears.appendChild(tab);
    }
    get('story').addEventListener('opening',silent);
    get('hangup').onclick=()=>receiver.close();
    get('callNext').onclick=()=>{
      if(part===2)receiver.close();
      else{part++;showCall()}
    };
    for(const [button,direction] of [['callPrev',-1],['callLater',1]]){
      get(button).onclick=()=>{call+=direction;part=0;showCall();sound.line()};
    }
    for(const [index,[name]] of channels.entries()){
      const button=document.createElement('button');
      const digit=document.createElement('small');
      digit.textContent='0'+(index+1);
      button.append(digit,['新闻','曼城','摇滚','采访','现场','生活'][index]);
      button.title=name;button.setAttribute('aria-label',name);
      button.onclick=()=>select(index);
      get('presets').appendChild(button);
    }
    const flip=dir=>{page=(page+dir+pages().length)%pages().length;showPage()};
    get('prevPage').onclick=()=>flip(-1);
    get('nextPage').onclick=()=>flip(1);
    get('tvStory').onclick=()=>{tuner.close();years.read.open('tv',things.get('tv'))};
    get('nextCH').onclick=()=>select(channel+1);
    get('prevCH').onclick=()=>select(channel-1);
    get('tvOff').onclick=()=>{actions.power(false);tuner.close()};
    get('tvBack').onclick=()=>tuner.close();
    tuner.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')select(channel+(e.key==='ArrowLeft'?-1:1));
      if(/^[1-6]$/.test(e.key))select(+e.key-1);
      if(e.key==='PageUp'||e.key==='PageDown'){e.preventDefault();flip(e.key==='PageDown'?1:-1)}
    });
    for(const dialog of [receiver,tuner]){
      let outside=false;
      dialog.addEventListener('pointerdown',e=>{outside=e.target===dialog});
      dialog.addEventListener('click',e=>{if(e.target===dialog&&outside)dialog.close();outside=false});
      dialog.addEventListener('close',()=>{frames.resume();if(dialog===tuner&&!document.querySelector('.crt.off'))actions.power(true)});
    }
    document.addEventListener('visibilitychange',()=>{if(document.hidden)silent()});
    receiver.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft')get('callPrev').click();
      if(e.key==='ArrowRight')get('callLater').click();
    });
    document.addEventListener('pointerdown',e=>{if(e.target.closest('#sounds'))silent()});
    document.addEventListener('pointerdown',e=>{if(e.isTrusted)sound.unlock()},{once:true});
    document.addEventListener('keydown',e=>{if(e.isTrusted)sound.unlock()},{once:true});
    setTimeout(()=>{if(year===1994)arrive(1994)},3500);
  }
  return {attach,year:changeYear,arrive,pickup,watch,silent};
})();
