// Bake full-resolution lighting once, then dissolve between the nearest two plates.
// The extra cutouts copy only their own rectangle, not the whole photo.
const interior=(()=>{
  const photos={},cuts=[];
  const surfaces=[];
  let light=-1;
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
  function muteSun(ctx,source,a){
    // Shade the boards with the unlit version of the very same floor.
    // The feathered join ends below the sill and in front of the grate.
    const strip=canvas(1120,275),ink=strip.getContext('2d');
    ink.drawImage(source,565,530,1120,275,0,0,1120,275);
    ink.globalCompositeOperation='destination-in';
    const blend=(x,y,xx,yy,points)=>{
      const g=ink.createLinearGradient(x,y,xx,yy);
      for(const [k,alpha] of points)g.addColorStop(k,'rgba(0,0,0,'+alpha+')');
      ink.fillStyle=g;ink.fillRect(0,0,1120,275);
    };
    blend(0,0,0,275,[[0,0],[.088,.83],[.21,1],[.76,1],[1,.72]]);
    blend(0,0,1120,0,[[0,0],[.09,1],[.69,1],[1,0]]);
    // Keep the closing seam from becoming a second shaft of light.
    blend(0,0,1060,-310,[[0,1],[.145,1],[.196,.28],[.232,1],[1,1]]);
    ctx.globalAlpha=a;
    ctx.drawImage(strip,565,530);
    ctx.globalAlpha=1;
  }
  // Read each embedded scene once. Applying the fixed colour matrix to a shared
  // pixel buffer avoids synchronously reading back a chain of GPU filters.
  const originals=new Map();
  function pixels(img){
    if(!originals.has(img)){
      const ctx=canvas(W,H).getContext('2d',{willReadFrequently:true,alpha:false});
      ctx.drawImage(img,0,0,W,H);
      originals.set(img,ctx.getImageData(0,0,W,H).data);
      ctx.canvas.width=0;
    }
    return originals.get(img);
  }
  function bake(id,img,sat,light,r,g,b,n,overcast=false){
    const c=canvas(W,H),ctx=c.getContext('2d',{alpha:false,willReadFrequently:true});
    const raw=pixels(img),frame=ctx.createImageData(W,H),out=frame.data;
    const scale=Math.max(r,g,b),v=light*scale,extra=v*sat,diff=v-extra;
    const red=r/scale,green=g/scale,blue=b/scale;
    for(let i=0;i<out.length;i+=4){
      const R=raw[i],G=raw[i+1],B=raw[i+2];
      const mean=(.213*R+.715*G+.072*B)*diff;
      out[i]=Math.min(255,mean+extra*R)*red;
      out[i+1]=Math.min(255,mean+extra*G)*green;
      out[i+2]=Math.min(255,mean+extra*B)*blue;
      out[i+3]=255;
    }
    ctx.putImageData(frame,0,0);
    if(img===images.room&&(n||overcast)){
      function pool(x,y,w,h,rgb,a){
        ctx.save();ctx.translate(x,y);ctx.scale(w,h);
        const gradient=ctx.createRadialGradient(0,0,.15,0,0,1);
        gradient.addColorStop(0,'rgba('+rgb+','+a+')');gradient.addColorStop(1,'rgba('+rgb+',0)');
        ctx.fillStyle=gradient;ctx.fillRect(-1,-1,2,2);ctx.restore();
      }
      pool(1030,690,680,218,'13,18,24',overcast?.19:n*.19);
      pool(770,278,327,268,'8,19,37',overcast?.125:n*.54);
      muteSun(ctx,n>.65?photos.late:photos.still,overcast?.77:n>.65?.86:id==='early'?.54:.24);
      if(n>.65){
        const g=ctx.createRadialGradient(765,346,9,765,346,53);
        g.addColorStop(0,'#ffa64836');g.addColorStop(1,'#ffa64800');
        ctx.fillStyle=g;ctx.fillRect(707,288,116,116);
        const glass=ctx.createLinearGradient(754,0,778,0);
        for(const [k,col] of [[0,'#df854354'],[.25,'#ffb95888'],[.57,'#fcb758a6'],[1,'#f5994b44']])glass.addColorStop(k,col);
        ctx.fillStyle=glass;ctx.fillRect(755,324,22,19);ctx.fillRect(755,346,22,21);
        ctx.fillStyle='#241e1a5e';ctx.fillRect(766,324,1,43);
        ctx.fillStyle='#d6964a91';ctx.fillRect(755,369,23,1.2);
      }
    }
    c.className='plate';c.hidden=true;c.setAttribute('aria-hidden','true');
    photos[id]=c;
  }
  function cut(host,x,y,w,h,poly,transform,origin,source=null){
    const c=canvas(w,h);
    c.className='cut';
    Object.assign(c.style,at(x,y,w,h),{clipPath:'polygon('+poly+')',transform:transform||'',transformOrigin:origin||'center'});
    const cover=c.cloneNode();
    host.prepend(c,cover);
    cuts.push({c,x,y,w,h,cover,source});
    surfaces.push(cover);
  }
  function prepare(){
    const day=images.room,still=images.closed;
    bake('still',still,.52,.90,1,1,1,0);
    bake('late',still,.34,.57,.9,.96,1.13,.65);
    bake('day',day,.68,1.058,1,1,1,0);
    bake('early',day,.54,.79,.96,1.02,1.15,.32);
    bake('dusk',day,.74,.77,1.14,.92,.78,.33);
    bake('night',day,.47,.438,.82,.95,1.17,1);
    bake('wet',day,.42,.89,.95,1,1.06,0,true);
    originals.clear();
    // The curtain and the window are independent of the room's exposure.
    // Only the two nearest hour plates in each stack need to be visible.
    for(const closed of [true,false]){
      const layer=node('plane',get('far'));
      layer.id=closed?'shadedRoom':'litRoom';
      get('far').prepend(layer);
      if(closed)surfaces.push(layer);
      layer.append(...Object.entries(photos).filter(([k])=>closed===['late','still'].includes(k)).map(([,c])=>c));
    }
    const glass=get('glass'),middle=get('middle');
    cut(glass,1126,640,63,125,'1px 1px,61px 1px,55px 71px,47px 87px,60px 112px,40px 122px,7px 120px,1px 107px,15px 74px','scale(1.18,1.12)','30px 68px');
    glass.appendChild(things.get('wine'));
    cut(middle,192,402,446,250,'1px 38px,38px 5px,262px 3px,295px 47px,427px 46px,444px 108px,412px 241px,275px 246px,2px 224px','scale(1.025,1.023)','224px 128px');
    middle.appendChild(things.get('scarf'));
    cut(get('table'),0,625,624,180,'0 60px,134px 0,182px 2px,203px 15px,262px 16px,277px 26px,378px 26px,390px 11px,619px 21px,623px 25px,615px 52px,610px 180px,0 180px');
    const news=node('detail',get('far'),{inset:0});news.id='foldedPaper';
    cut(news,605,650,174,110,'0 0,100% 0,100% 100%,0 100%',null,null,newspaper.folded);
    const door=canvas(197,682),paint=door.getContext('2d',{alpha:false});
    paint.filter='sepia(.60) saturate(1.16) brightness(1.39)';
    paint.drawImage(still,0,0,W,H);
    cut(get('door'),0,0,197,682,'0 0,195px 0,194px 443px,186px 475px,184px 624px,133px 624px,0 681px',null,null,door);
    node('detail',world).id='moonlight';
    node('detail',world).id='hearth';
    const fire=canvas(222,286);fire.id='fire';world.appendChild(fire);
    node('detail',get('far')).id='rays';
    curtains.init(photos);
  }
  const pairs=[];
  function setPair(h,wet,shut){
    const center=wet?'wet':'day';
    const stages=shut?[[0,'late'],[5,'late'],[8,'still'],[16.5,'still'],[20.7,'late'],[24,'late']]:
       wet?[[0,'night'],[4.6,'night'],[8.4,'wet'],[16.5,'wet'],[20.7,'night'],[24,'night']]:
       [[0,'night'],[4.6,'night'],[6.55,'early'],[8.4,center],[16.5,center],[18.35,'dusk'],[20.7,'night'],[24,'night']];
    const k=stages.findIndex(pair=>pair[0]>h),[start,a]=stages[k-1],[end,b]=stages[k];
    const u=(h-start)/(end-start),v=a===b?0:Math.round(128*u*u*(3-2*u))/128;
    const index=Number(shut),old=pairs[index];
    if(old&&a===old.a&&b===old.b&&v===old.v)return false;
    if(!old||a!==old.a||b!==old.b){
      const layer=photos[a].parentElement;
      for(const plate of layer.children){
        plate.hidden=plate!==photos[a]&&plate!==photos[b];
        plate.style.opacity='1';
      }
      layer.prepend(photos[a]);
      if(a!==b)photos[a].after(photos[b]);
    }
    if(a!==b)photos[b].style.opacity=v;
    pairs[index]={a,b,v};
    for(const {x,y,w,h:hh,c,cover,source} of cuts){
      const ctx=(shut?cover:c).getContext('2d',{alpha:false});
      const draw=(img,alpha)=>{ctx.globalAlpha=alpha;ctx.drawImage(img,x,y,w,hh,0,0,w,hh)};
      if(typeof source==='function'){
        ctx.globalAlpha=1;
        ctx.drawImage(source(photos[a]),0,0);
        if(v){ctx.globalAlpha=v;ctx.drawImage(source(photos[b]),0,0)}
      }else if(source&&!shut){
        const night=t=>t==='night'?1:t==='early'||t==='dusk'?.36:0;
        draw(source,1);draw(photos.late,night(a)*(1-v)+night(b)*v);
      }else{
        draw(photos[a],1);
        if(v)draw(photos[b],v);
      }
    }
    return true;
  }
  function set(h,wet){
    const outside=setPair(h,wet,false),inside=setPair(h,wet,true);
    if(outside||inside)curtains.light(...pairs);
  }
  function reveal(v){
    if(v===light)return;
    light=v;
    for(const el of surfaces)el.style.opacity=1-v;
  }
  return {prepare,set,reveal};
})();
