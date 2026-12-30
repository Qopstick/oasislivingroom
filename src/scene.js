// Stage coordinates are in the photograph's native pixels. Each printed surface is
// a flat quadrilateral. All historical pictures come from the supplied artwork.
function node(cls, parent, css={}) {
  const n=document.createElement('div');
  n.className=cls;
  Object.assign(n.style,css);
  parent.appendChild(n);
  return n;
}
const px = n=> n+'px';
const at = (x,y,w,h)=>({left:px(x),top:px(y),width:px(w),height:px(h)});
function label(el,name) {
  el.setAttribute('role','img');
  el.setAttribute('aria-label',name);
  return el;
}
function mapPlane(q,w,h) {
  const [a,b,c,d,e,f,g,j]=q, s=a-c+e-g, t=b-d+f-j;
  const k=(c-e)*(j-f)-(g-e)*(d-f);
  const u=(s*(j-f)-t*(g-e))/k, v=(t*(c-e)-s*(d-f))/k;
  const m=[(c-a+c*u)/w,(d-b+d*u)/w,0,u/w,(g-a+g*v)/h,(j-b+j*v)/h,0,v/h,0,0,1,0,a,b,0,1];
  return new DOMMatrix(m);
}
// Project the original cover and photo crops once into tightly bounded sprites.
// The album dialog always uses the original lossless geometry, not these sprites.
function print(parent,key,name,q,light,source=null,frame=0){
  const X=q.filter((_,i)=>i%2===0),Y=q.filter((_,i)=>i%2===1);
  const x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x,h=Math.max(...Y)-y;
  const coords=q.map((v,i)=>v-(i%2?y:x));
  const polygon=X.map((p,i)=>px(p-x)+' '+px(Y[i]-y)).join(',');
  const art=node(source?'print':'album',parent,{...at(x,y,w,h),filter:light,clipPath:'polygon('+polygon+')'});
  label(art,name);
  const matrix=({m11,m12,m14,m21,m22,m24,m41,m42,m44})=>({m11,m12,m14,m21,m22,m24,m41,m42,m44});
  const scene=matrix(mapPlane(coords,1,1).inverse()),photo=source?matrix(mapPlane(source,1,1)):null;
  const canvas=document.createElement('canvas');
  const scale=2.15,W=Math.ceil(w*scale),H=Math.ceil(h*scale);
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),frameData=ctx.createImageData(W,H),out=frameData.data;
  const bitmap=images[key],size=source?1200:Math.ceil(Math.max(w,h)*1.85);
  const scratch=document.createElement('canvas');scratch.width=scratch.height=size;
  const reader=scratch.getContext('2d',{willReadFrequently:true});
  reader.imageSmoothingQuality='high';reader.drawImage(bitmap,0,0,size,size);
  const rgb=reader.getImageData(0,0,size,size).data;
  const side=frame/760,cap=side/(source?source[8]:1);
  for(let j=0,i=0;j<H;j++)for(let k=0;k<W;k++,i+=4){
    const u=(k+.5)*w/W,v=(j+.5)*h/H;
    const z=scene.m14*u+scene.m24*v+scene.m44;
    let a=(scene.m11*u+scene.m21*v+scene.m41)/z;
    let b=(scene.m12*u+scene.m22*v+scene.m42)/z;
    if(frame&&(a<side||a>1-side||b<cap||b>1-cap)){
      const edge=Math.min(a,1-a,b*source[8],(1-b)*source[8]);
      const L=edge<.01?53:edge<.029?108:edge<.037?62:192;
      out[i]=L+14;out[i+1]=L+3;out[i+2]=L-14;out[i+3]=255;continue;
    }
    a=(a-side)/(1-2*side);b=(b-cap)/(1-2*cap);
    let sx=a*size,sy=b*size;
    if(source){
      const f=photo.m14*a+photo.m24*b+photo.m44;
      sx=(photo.m11*a+photo.m21*b+photo.m41)/f;
      sy=(photo.m12*a+photo.m22*b+photo.m42)/f;
    }
    sx=Math.min(size-1.001,Math.max(0,sx));sy=Math.min(size-1.001,Math.max(0,sy));
    const ix=sx|0,iy=sy|0,dx=sx-ix,dy=sy-iy,off=(iy*size+ix)*4;
    for(let c=0;c<3;c++){
      const A=off+c,B=A+size*4;
      out[i+c]=(1-dy)*(rgb[A]*(1-dx)+rgb[A+4]*dx)+dy*(rgb[B]*(1-dx)+rgb[B+4]*dx);
    }
    out[i+3]=255;
  }
  scratch.width=scratch.height=0;
  ctx.putImageData(frameData,0,0);
  art.appendChild(canvas);
  return art;
}

function smudge(parent,x,y,w,h,a,angle=0) {
  return node('shadow',parent,{...at(x-w/2,y-h/2,w,h),opacity:a,transform:'rotate('+angle+'deg)'});
}
function shade(parent,points,radius,alpha) {
  const xs=points.filter((v,i)=>i%2===0),ys=points.filter((v,i)=>i%2!==0);
  const x=Math.min(...xs),y=Math.min(...ys);
  const wrap=node('detail',parent,{...at(x,y,Math.max(...xs)-x,Math.max(...ys)-y),
    filter:'blur('+px(radius)+')',opacity:alpha});
  const poly=xs.map((v,i)=>px(v-x)+' '+px(ys[i]-y)).join(',');
  node('detail',wrap,{inset:0,background:'#180e08',clipPath:'polygon('+poly+')'});
}
function object(parent,name,box,x,y,w,angle,light='',origin='50% 100%') {
  const [l,t,r,b]=box,scale=w/(r-l),h=scale*(b-t);
  const p=label(node('piece',parent,{...at(x,y,w,h),transform:'rotate('+angle+'deg)',transformOrigin:origin,filter:light}),name);
  const img=images.objects.cloneNode();
  Object.assign(img.style,at(-l*scale,-t*scale,1254*scale,1254*scale));
  p.appendChild(img);
  p.style.setProperty('--sheet',px(1254*scale));
  p.style.setProperty('--offset',px(-l*scale)+' '+px(-t*scale));
  return p;
}
function guitarShadow(parent){
  // Project the existing transparent guitar once, including the soft penumbra.
  // Its origin, tilt and foreshortening match the prop leaning on the sofa.
  const matte=document.createElement('canvas');
  matte.width=492;matte.height=235;
  const ink=matte.getContext('2d'),w=132,h=w*1249/508;
  ink.translate(106+w/2,h-218);
  ink.transform(.91,.065,-.69,-.285,0,0);
  ink.rotate(-13*Math.PI/180);
  ink.translate(-w/2,-h);
  ink.beginPath();
  for(const [x,y] of [[0,0],[.82,0],[.82,.48],[.94,.49],[.94,.69],[1,.75],[1,1],[0,1]])ink.lineTo(x*w,y*h);
  ink.clip();
  ink.drawImage(images.objects,15,5,508,1249,0,0,w,h);
  ink.globalCompositeOperation='source-in';
  const shade=ink.createLinearGradient(0,0,0,h);
  for(const [t,c] of [[0,'#2e1b0f27'],[.26,'#291b105b'],[.71,'#27170980'],[1,'#1f150fb3']])shade.addColorStop(t,c);
  ink.fillStyle=shade;ink.fillRect(0,0,w,h);
  const cast=matte.cloneNode();
  cast.className='detail guitarCast';
  Object.assign(cast.style,at(490,526,492,235));
  const ctx=cast.getContext('2d');
  if('filter' in ctx)ctx.filter='blur(3.7px)';
  else cast.style.filter='blur(3.7px)';
  ctx.drawImage(matte,0,0);
  parent.appendChild(cast);
}
function television(parent) {
  // One unchanging field of noise, under the original curved glass reflections.
  const screen=label(node('detail crt',parent,at(1145,388,80.4,72.7)),'老电视 · 微弱的静态雪花');
  const c=document.createElement('canvas');
  c.width=113;c.height=101;
  const ctx=c.getContext('2d',{willReadFrequently:true}),im=ctx.createImageData(c.width,c.height);
  let n=1994;
  for(let j=0;j<c.height;j++) {
    const drift=7*Math.cos(j*.17)+(j%2?4:-4);
    for(let i=0;i<c.width;i++){
      n=(Math.imul(n,1664525)+1013904223)>>>0;
      const tone=drift+12+((n>>>24)/255)**1.6*195;
      const k=4*(j*c.width+i);
      im.data.set([tone*.87,tone*.96,tone,255],k);
    }
  }
  ctx.putImageData(im,0,0);
  screen.appendChild(c);
}
function furnish(){
  const far=get('far'), middle=get('middle'),front=get('front'),near=get('near'),air=get('air');
  // Keep the large embedded image URL out of inherited custom properties.
  const masks=document.createElement('style');
  masks.textContent='.lit::after{mask-image:url("'+images.objects.src+'");-webkit-mask-image:url("'+images.objects.src+'")}';
  document.head.appendChild(masks);
  document.querySelector('.mark').appendChild(images.maybe.cloneNode());
  backgrounds(far);
  hitRegion(far,'deck',1695,286,217,146,'polygon(0 0,100% 0,100% 67%,81% 68%,81% 100%,0 100%)');
  hitRegion(far,'fireplace',1418,355,173,249);
  television(far);
  node('detail sunShadow',far,at(1148,96,278,251));
  node('detail socket',far,at(1164,19,12,4));
  node('detail cord',far,at(1169.45,28,1.05,59.7)).id='thread';
  const album=(parent,key,title,q,strength=1,sat=.85)=>{
    const fx='brightness('+strength+') saturate('+sat+') sepia(.11) contrast(.95)';
    return bindObject(print(parent,key,title,q,fx),key);
  };

  // Sash window, mantel, hearth. Both football pictures are sampled directly
  // from the small framed prints in the supplied Definitely Maybe photograph.
  const windowLP=period(far,2000);
  smudge(windowLP,706,444,99,5,.55);
  album(windowLP,'giants','Standing on the Shoulder of Giants',[675,378,739,376,743,442,678,444],.94,.81);
  smudge(far,927,447,79,6,.8,2);
  shade(far,[899,444,949,445,967,452,912,449],1.3,.41);
  print(far,'maybe','George Best · 凸窗上的相框',[900,377,955,380,950,448,894,445],
    'brightness(.93) saturate(.72) sepia(.24)',[851.5,579,881.5,578,878,620,851.5,621,1.29],52).classList.add('oak');
  shade(far,[1481,130,1591,96,1591,229,1482,249],7,.44);
  shade(far,[1476,124,1585,91,1586,226,1476,246],2,.49);
  print(far,'maybe','Rodney Marsh · 壁炉上方的照片',[1472,117,1580,85,1581,221,1473,242],
    'brightness(.96) contrast(1.09) saturate(.73) sepia(.17)',[1082.5,755,1160,763,1136,872,1069,859,1.32],79).classList.add('oak','marsh');
  shade(far,[1436,231,1514,220,1533,295,1440,304],4,.4);
  smudge(far,1477,301,108,8,.64,-6);
  album(far,'maybe','Definitely Maybe',[1430,226,1507,214,1518,296,1438,305],.89,.83);
  // Partial gatefold behind the other sleeve. Only the portion on the original
  // cover is used; the adjacent record overlaps the original image boundary.
  shade(middle,[380,516,552,478,581,641,393,640],7,.65);
  const back=node('detail plainSleeve',period(middle,1994,1997),at(0,0,144,144));
  Object.assign(back.style,at(382,477,124,181),{clipPath:'polygon(0 30px,107px 0,124px 163px,9px 181px)'});
  back.setAttribute('aria-hidden','true');
  print(middle,'maybe','Burt Bacharach · 沙发边的唱片内页',[485,478,550,473,568,632,497,638],
    'brightness(.98) contrast(1.05) saturate(.79) sepia(.18)',[0,652,163,653,126,1037,0,1030,2.49]);
  smudge(middle,459,637,160,15,.68,4);
  const sofaLP=period(middle,1998);
  shade(sofaLP,[379,507,495,480,520,632,395,642],4,.48);
  album(sofaLP,'plan','The Masterplan',[371,506,494,476,514,643,394,663],.77,.68);

  // A loose sleeve on the floor next to the newspaper.
  const boards=period(middle,2002);
  shade(boards,[702,648,816,629,875,680,748,709],2.1,.68);
  album(boards,'chemistry','Heathen Chemistry',[704,647,816,626,872,677,748,705],.97,.73);
  // Stereo cabinet and a pile of LPs on the boards in front of it.
  const black=period(middle,2005),street=period(middle,1995);
  shade(black,[1652,560,1869,609,1910,758,1758,737,1616,712],7,.67);
  shade(black,[1618,705,1855,732,1911,772,1742,748],3,.68);
  smudge(black,1755,729,365,24,.88,14);
  album(black,'truth',"Don't Believe the Truth",[1651,564,1775,583,1746,733,1616,705],.78,.8);
  shade(street,[1730,575,1845,593,1867,770,1716,740],4,.46);
  album(street,'glory',"(What's the Story) Morning Glory?",[1735,581,1861,610,1877,770,1734,738],.85,.76);
  smudge(street,1805,754,184,11,.72,12);
  const stack=period(front,1997);
  shade(stack,[1480,738,1651,749,1694,793,1476,770],5,.61);
  smudge(stack,1566,775,258,24,.86,6);
  const pile=node('detail',stack,{...at(1467,675,201,104),transform:'rotate(6deg)'});
  object(pile,'用旧的唱片纸套',[527,829,1247,1218],0,0,201,0,'brightness(.82) saturate(.73)');
  album(period(pile,2008),'soul','Dig Out Your Soul',[24,4,159,-1,190,62,6,70],.93,.82);
  const flag=period(middle,1996);
  // The oblique silhouette follows the slant of the shadow from the wine glass.
  guitarShadow(flag);
  // Contact and occlusion where the instrument rests against the upholstery.
  smudge(flag,632,636,210,35,.5,0);
  smudge(flag,654,632,123,11,.88,-2);
  smudge(flag,601,545,101,172,.62,-10);
  shade(flag,[606,496,620,491,661,637,580,641,559,557],12,.43);
  const guitar=object(flag,'米字旗半空心电吉他',[15,5,523,1254],596,308,132,-13,
    'brightness(.95) saturate(.83) contrast(.97) sepia(.12) drop-shadow(-2.4px 1.3px .6px #241909ae)');
  guitar.classList.add('guitar','lit');
  // Place the near table on its own plane. The inset hides its original outline
  // at maximum parallax, so its moving edge never reveals a duplicate.
  const table=node('detail',near,{...at(0,0,625,805),transform:'translate(-1px,-9px) scale(1.026,1.093)',transformOrigin:'0 627px'});
  table.id='table';
  tableYears(table);
  const pool=period(table,1997);
  shade(pool,[461,646,605,657,585,721,424,707],2.3,.65);
  album(pool,'now','Be Here Now',[462,643,607,652,582,717,428,703],.94,.83);
  const globe=object(air,'悬挂的充气地球仪',[505,32,1205,794],1071,78,195,-2,
    'brightness(1.01) saturate(.81) contrast(.94) sepia(.13)','51% 4%');
  globe.classList.add('globe','lit');
  bindObject(globe,'globe');
  bindObject(guitar,'union');
  [...world.querySelectorAll('.print')].forEach((el,i)=>bindObject(el,['george','rodney','burt'][i]));
  atmosphere(air);
}

function atmosphere(parent) {
  let seed=1994;
  const rand=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const grain=document.createElement('canvas');
  grain.width=grain.height=196;
  const ctx=grain.getContext('2d',{willReadFrequently:true}), tile=ctx.createImageData(196,196);
  for(let i=0;i<tile.data.length;i+=4) {
    const v=(rand()+rand())*127;
    tile.data[i]=tile.data[i+1]=tile.data[i+2]=v; tile.data[i+3]=255;
  }
  ctx.putImageData(tile,0,0);
  document.querySelector('.grain').style.backgroundImage='url('+grain.toDataURL('image/webp',.84)+')';
  document.body.style.setProperty('--paper-grain',document.querySelector('.grain').style.backgroundImage);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const dust=[];
  for(let i=0;i<29;i++){
    const x=466+rand()*708,y=207+rand()*404;
    const r=rand()**3*2.6+1.05;
    const el=node('particle',parent,at(x+(y-380)*.38,y,r,r));
    dust.push({el,speed:1/(2400+rand()*5000),phase:rand()*6.28,dx:rand()*26-7,a:.22+rand()*.36});
  }
  frames.repeat(t=>{
    if(world.classList.contains('rainy')||world.classList.contains('shut')||world.style.getPropertyValue('--dust-visibility')==='hidden')return 360;
    for(const m of dust){
      const p=t*m.speed+m.phase;
      m.el.style.transform='translate3d('+px(Math.cos(p)*m.dx)+','+px(18*Math.sin(p))+',0)';
      m.el.style.opacity=m.a*(.5+.5*Math.cos(p*2));
    }
    return 82;
  });
}
