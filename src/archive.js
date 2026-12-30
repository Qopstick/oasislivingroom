// Exhibition notes adapted from the two texts and the eight jackets supplied with the room.
const records = {
  maybe: {
    year:1994, title:'Definitely Maybe',
    notes:['这间客厅属于节奏吉他手 Bonehead，就在曼彻斯特的 West Didsbury。摄影师 Michael Spencer Jones 从一张披头士在日本围坐茶几的照片里，想到了这张封面。','广角镜头留下了好大一片空地。于是 Liam 躺了下来，闭上眼睛，头朝镜头。'],
    tracks:["Rock ’n’ Roll Star","Shakermaker","Live Forever","Up In The Sky","Columbia","Supersonic","Bring It On Down","Cigarettes & Alcohol","Digsy’s Dinner","Slide Away","Married With Children"]
  },
  glory: {
    year:1995, title:'(What’s the Story) Morning Glory?',short:'Morning Glory',
    notes:['清晨，伦敦的 Berwick Street。DJ Sean Rowley 和设计师 Brian Cannon 在街心擦肩而过。再往街道深处看，制作人 Owen Morris 手里拿着母带。','这一年，Oasis 的《Roll With It》和 Blur 的《Country House》在英国单曲榜上正面相遇。'],
    tracks:["Hello","Roll With It","Wonderwall","Don’t Look Back In Anger","Hey Now!","Untitled (The Swamp Song 1)","Some Might Say","Cast No Shadow","She’s Electric","Morning Glory","Untitled (The Swamp Song 2)","Champagne Supernova"]
  },
  now: {
    year:1997, title:'Be Here Now',
    notes:['在 Stocks House 拍封面那天，一辆真的劳斯莱斯被沉进了泳池。这个点子来自关于鼓手 Keith Moon 的一个传说。','再看岸上。钟没有指针，日历却准确地停在了专辑发行那天。那些古怪的道具，有些是从 BBC 的仓库里挑来的。'],
    tracks:["D’You Know What I Mean?","My Big Mouth","Magic Pie","Stand By Me","I Hope, I Think, I Know","The Girl In The Dirty Shirt","Fade In-Out","Don’t Go Away","Be Here Now","All Around The World","It’s Gettin’ Better (Man!!)","All Around The World (Reprise)"]
  },
  plan: {
    year:1998, title:'The Masterplan',collection:true,
    notes:['把一张单曲翻到背面，才会遇见这些歌。《Acquiesce》《Half the World Away》和《The Masterplan》最初都在 B 面。','1998 年，它们被收进同一张唱片。许多乐迷把这张精选和那几张录音室专辑摆在一起。'],
    tracks:["Acquiesce","Underneath The Sky","Talk Tonight","Going Nowhere","Fade Away","The Swamp Song","I Am The Walrus","Listen Up","Rockin’ Chair","Half The World Away","(It’s Good) To Be Free","Stay Young","Headshrinker","The Masterplan"]
  },
  giants: {
    year:2000, title:'Standing on the Shoulder of Giants',short:'Standing on the Shoulder of Giants',
    notes:['镜头离开了曼彻斯特的客厅，也离开了伦敦的街面。从帝国大厦望出去，曼哈顿的灯火一直延伸到天边。','再看一眼首专封面上那五个人。到了这张唱片，Bonehead 和 Guigsy 已经离队。'],
    tracks:["Fuckin’ In The Bushes","Go Let It Out","Who Feels Love?","Put Yer Money Where Yer Mouth Is","Little James","Gas Panic!","Where Did It All Go Wrong?","Sunday Morning Call","I Can See A Liar","Roll It Over"]
  },
  chemistry: {
    year:2002, title:'Heathen Chemistry',
    notes:['2002 年 2 月 13 日，巴黎。乐队在里昂车站换乘，地铁通道里一张模糊的抓拍，后来成了唱片封面。','从画面里很难认清每个人的脸。听到《Little by Little》时，主唱换成了 Noel。'],
    tracks:["The Hindu Times","Force Of Nature","Hung In A Bad Place","Stop Crying Your Heart Out","Songbird","Little By Little","A Quick Peep (Instrumental)","(Probably) All In The Mind","She Is Love","Born On A Different Cloud","Better Man"]
  },
  truth: {
    year:2005, title:'Don’t Believe the Truth',
    notes:['拼贴的静物，弯曲的黑白天际线，唱片名被拆开，散落在画面里。','这一次，更多乐队成员把自己写的歌带进了录音室。《Lyla》《The Importance of Being Idle》和《Let There Be Love》出现在了同一张唱片上。'],
    tracks:["Turn Up The Sun","Mucky Fingers","Lyla","Love Like A Bomb","The Importance Of Being Idle","The Meaning Of Soul","Guess God Thinks I’m Abel","Part Of The Queue","Keep The Dream Alive","A Bell Will Ring","Let There Be Love"]
  },
  soul: {
    year:2008, title:'Dig Out Your Soul',
    notes:['Julian House 把一双手、云团和许多细碎的图像拼进这张封面。把它从唱片堆里抽出来，能在里面找到 Liam 写给 John Lennon 的《I’m Outta Time》。','这是 Oasis 在 2009 年分开前留下的最后一张录音室专辑。'],
    tracks:["Bag It Up","The Turning","Waiting For The Rapture","The Shock Of The Lightning","I’m Outta Time","(Get Off Your) High Horse Lady","Falling Down","To Be Where There’s Life","Ain’t Got Nothin’","The Nature Of Reality","Soldier On"]
  }
};
const albumOrder=Object.keys(records);
const note=(title,tag,...notes)=>({title,tag,notes});
const objects={
  phone:note('有线电话','MANCHESTER','转动年份，听见电话响时可以接听。也可以按一下电话，翻看这间客厅里曾经响过的来电。'),
  paper:note('地板上的报纸','WEST DIDSBURY','报纸翻过一面，折痕还留在原来的地方。'),
  deck:note('落针之前','33 ⅓ RPM   /   THE TURNTABLE','唱片机在壁炉右手边。打开开关，唱针轻轻落下，能听见针尖划过空白音槽的底噪。','从 1994 年的第一张唱片到 2008 年最后一张，柜子前的唱片一年年多了起来。'),
  fireplace:note('炉边','WEST DIDSBURY   /   THE HEARTH','墙上的照片、炉架上的粉色火烈鸟和地板上那只杯子，最好坐在这里一起看。天暗下来，炉火把地板照亮了一小块。'),
  globe:note('客厅里的世界','1994   /   WEST DIDSBURY','这只充气地球仪是巡演工作人员带来的。拍首专封面时，它在天花板下转动，长曝光把地图拖成了几道模糊的颜色。','Noel 给了它一个很大的解释。全球统治。'),
  flamingo:note('壁炉边的粉色客人','1994   /   WEST DIDSBURY','首专封面右上角有一只粉色火烈鸟，几乎要被画面裁掉。它本来就是 Bonehead 的东西。','拍照的人都走了，它还留在壁炉上。'),
  wine:note('高脚杯里的黑加仑','1994   /   WEST DIDSBURY','看起来像红酒，杯里装的其实是 Ribena 黑加仑饮料。拍照那天，屋里到处都是 Red Stripe 啤酒罐。大家怕照片看起来像广告，才换上了这些杯子。'),
  rodney:note('Rodney Marsh','1994   /   MANCHESTER CITY','壁炉边这张照片里的人，是曼城球星 Rodney Marsh。Liam、Noel 和贝斯手 Guigsy 都支持曼城。','把首专封面放大一点，在壁炉脚边就能见到这只相框。'),
  george:note('George Best','1994   /   THE BAY WINDOW','房主 Bonehead 支持曼联。拍封面时，他在窗边放了一张 George Best 的照片。','支持曼城的 Gallagher 兄弟也同意把它留下。对他们来说，Best 超越了球队之间的分界。'),
  burt:note('Burt Bacharach','1994   /   THE RECORD SLEEVE','首专封面的左下角，一张唱片内页靠在沙发旁，只露出半张脸。那是作曲家 Burt Bacharach，Noel 的偶像之一。'),
  tv:note('电视里的一部西部片','1994   /   THE TELEVISION','拍《Definitely Maybe》封面那天，电视里放着《黄金三镖客》（The Good, the Bad and the Ugly）。这是 Noel 最喜欢的电影。'),
  scarf:note('一抹天蓝','MAINE ROAD   /   MANCHESTER','沙发扶手上的天蓝色和壁炉旁的 Rodney Marsh 照片，说的是同一支球队。Gallagher 兄弟都是曼城球迷。'),
  floor:note('地板上空着的位置','1994   /   THE FRONT ROOM','从这块地板往上看，头顶正是那只地球仪。拍摄首专封面时，Liam 在这里闭上了眼睛。摄影师原本只是想填满广角镜头下空出来的地板。'),
  notebook:note('翻开的笔记本','THE COFFEE TABLE','这本笔记让人想起《Wonderwall》的手稿。再往前翻一张唱片，《Married with Children》也在首专里。')
};


const milestones=[1994,1995,1996,1997,1998,2000,2002,2005,2008,2009,2010,2025];
function storyOf(key,y){
  if(records[key])return records[key];
  if(key==='union')return note('米字旗吉他','1996   /   MAINE ROAD','1996 年，Noel 抱着这把漆有米字旗的 Epiphone Sheraton，第一次在曼城的主场 Maine Road 亮相。','同一年，Oasis 在 Knebworth 的两个夜晚，迎来了二十五万名观众。');
  if(key==='red')return y<2009?
    note('樱桃红的 Gibson','GIBSON   /   ES-355','靠窗的这把红琴，是 Noel 的 1960 Gibson ES-355。看看琴身两侧那对弯弯的音孔，和窗光照到的金色琴桥。'):
    note('巴黎，后台的一道裂痕','2009   /   PARIS','巴黎演出前，Gallagher 兄弟在后台发生冲突。这把红色 Gibson 在那一晚被砸坏，Noel 随后宣布离队。','客厅里，琴还靠在原处。门背后挂大衣的钩子空了。');
  if(key==='coat')return y>=2009?
    note('空下来的衣钩','2009   /   THE DOOR','门后的派克大衣消失了，铃鼓还挂着。2009 年巴黎后台的冲突后，Noel 离开了 Oasis。'):
    note('门背后的派克大衣','LIAM   /   THE DOOR','一件宽大的派克大衣，旁边挂着铃鼓。再看茶几上的那副圆墨镜。这三样东西放在一起，房间里就有了 Liam 的影子。');
  if(key==='tambourine'||key==='glasses')return note(key==='tambourine'?'留在门边的铃鼓':'一副圆墨镜','LIAM   /   WEST DIDSBURY',
    '一副圆墨镜，一面铃鼓，还有 Liam 常穿的派克大衣。'+(y<2009?'大衣和铃鼓挂在门边，眼镜被随手放在了茶杯旁。':'现在大衣已经不在了。眼镜和铃鼓，还在客厅两头遥遥相对。'));
  if(key==='ticket')return note('再一次，同台','2025   /   OASIS LIVE ’25','从 2009 年巴黎后台的那一晚，到 2025 年重组巡演，隔了十六年。Liam 和 Noel 又站上了同一座舞台。','茶几上多了一张票根。阳光照到它的背面，也照到那把仍有裂痕的红吉他。');
  if(key==='window'&&y===2025)return note('重新拉开的窗帘','2025   /   WEST DIDSBURY','窗帘又拉开了。窗边的红吉他依然留着裂痕，桌上却多了一张重组巡演的票根。');
  if(key==='window'&&y>=2010)return note('窗帘合拢的那些年','2010 — 2024   /   WEST DIDSBURY','窗帘中间只剩一线光。唱片堆最上面，还是 2008 年的《Dig Out Your Soul》。','从这里往门口看，衣钩一直空着。再回头，地板上那杯黑加仑也还在。');
  if(key==='window')return y===2009?storyOf('red',y):note('曼彻斯特的一扇窗','1994   /   WEST DIDSBURY','首专封面拍在节奏吉他手 Bonehead 位于 West Didsbury 的家里。那扇三面凸窗给身后的五个人打了光，窗台上还留着 George Best 的相片。');
  if(key==='notebook'&&y===1994)return note('茶几上的一页纸','1994   /   DEFINITELY MAYBE','《Married with Children》也收在第一张唱片里。看看封面上的这间客厅，再看看手边的茶杯和笔记本。');
  return objects[key];
}
function chapterAt(y) {
  if(y===2025)return ['ticket','重组巡演'];
  if(y>=2010)return ['window','窗帘合拢的那些年'];
  if(y===2009)return ['red','巴黎，后台的一道裂痕'];
  if(y===1996)return ['union','Maine Road · Knebworth'];
  const key=albumOrder.filter(k=>records[k].year<=y).pop();
  return [key,records[key].short||records[key].title];
}

