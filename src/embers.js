// A small turbulent flame field. The grate and fireback come from the room photograph.
function fireplace(canvas){
  // Warm return light on the actual cast iron, oak boards and mantel.
  const spill=document.createElement('canvas');
  spill.width=453;spill.height=308;
  Object.assign(spill.style,{position:'absolute',left:'-154px',top:'-66px',width:'906px',height:'616px'});
  const pool=spill.getContext('2d',{willReadFrequently:true});
  pool.drawImage(images.room,966,239,906,616,0,0,453,308);
  const tint=pool.getImageData(0,0,453,308),data=tint.data;
  for(let y=0,i=0;y<308;y++)for(let x=0;x<453;x++,i+=4){
    const dx=x*2-542,dy=y*2-291;
    const bounce=Math.exp(-((dx/212)**2+(dy/185)**2))*.65;
    const beam=Math.max(0,Math.min(1,(dy-66)/64));
    const shaft=beam?beam*Math.exp(-(((dx+dy*.62)/(69+dy*.69))**2+((dy-135)/136)**2)):0;
    const value=Math.max(.03,(data[i]+data[i+1]*.3)/290);
    data[i]=236;data[i+1]=101+value*47;data[i+2]=43*value;
    data[i+3]=(bounce*77+shaft*106)*value;
  }
  pool.putImageData(tint,0,0);
  get('hearth').appendChild(spill);
  const W=162,H=240;
  canvas.width=W;canvas.height=H;
  const ctx=canvas.getContext('2d'),im=ctx.createImageData(W,H),p=im.data;
  const noise=new Float32Array(65536),rand=new Float32Array(W*H);
  let seed=891;
  for(let i=0;i<noise.length;i++){seed=seed*16807%2147483647;noise[i]=seed/1073741824-1}
  function n(x,y){
    const a=Math.floor(x),b=Math.floor(y);
    let f=x-a,g=y-b;
    f*=f*(3-2*f);g*=g*(3-2*g);
    const i=(b&255)*256,j=((b+1)&255)*256,k=a&255,l=(a+1)&255;
    return (noise[i+k]*(1-f)+noise[i+l]*f)*(1-g)+(noise[j+k]*(1-f)+noise[j+l]*f)*g;
  }
  const clamp=v=>v<0?0:v>1?1:v;
  const xx=new Float32Array(W*H),yy=new Float32Array(W*H),coal=new Float32Array(W*H);
  const matte=new Float32Array(W*H);
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
    const X=x/1.5,Y=y/1.5;
    const h=Y-(X-12)*.178;
    xx[i]=X;yy[i]=h;
    rand[i]=noise[i];
    const grate=clamp((h-60)/31);
    let a=clamp((X-12-6*grate)/(9-4*grate))*clamp((97-X-11*grate)/(12-6*grate))*clamp((142-h)/6)*clamp((h-5)/23);
    // Perspective of the three crossbars and the two ball finials.
    for(const [top,bottom] of [[88,95],[106,114],[126,135]]){
      a*=clamp(Math.max(top-h,h-bottom)*1.8);
    }
    if(h>76)a*=1-clamp((h-76)/10)*clamp(Math.max(22-X,X-80)/5);
    matte[i]=a;
    const seam=n(X*.096,h*.186)*.68+n(X*.21,h*.49)*.32;
    coal[i]=clamp(1.1-Math.abs(seam)*3.8+n(.53*X,.65*h)*.32);
  }
  const heat=new Float32Array(W*H);
  const plume=new Float32Array(W*H);
  const sparks=Array.from({length:6},(_,i)=>({x:30+i*9,off:i*1.371,life:2.8+i*.49}));
  return (t,amount,burst)=>{
    const pulse=.88+.065*Math.sin(t*6)+.06*n(t*2,10)+burst*.18;
    plume.fill(0);
    // Rising tongues advect at different speeds, sharing the same sideways draft.
    for(let a=0;a<8;a++){
      const foot=22+a*8.46+3.4*Math.sin(t*3.8+a*1.7);
      const tall=(a===2||a===5?60:a===0||a===7?28:39)*(.89+.36*Math.sin(t*3.2+a*5.43)+.28*n(a*7,t*3.9))*pulse;
      const speed=3.9+a*.11;
      for(let y=0;y<169;y++){
        const h=97+(foot-12)*.178-y/1.5,r=h/tall;
        if(r<0||r>1.14)continue;
        const wind=15*n(13,t*2.35-h*.044)*r;
        const eddy=n(9*a,t*speed-h*.042);
        const center=foot+wind+eddy*(2.9+7.3*r)+1.15*n(a*5,t*6-h*.09);
        const pinch=n(a*3.9,t*5-h*.058);
        const width=Math.max(.34,(6.1+5.4*pinch)*(1-r*.83));
        const level=clamp(1-r*.8+.17*eddy+.1*pinch)*clamp((1.08-r)*9);
        for(let x=Math.max(0,Math.floor(1.5*(center-width*1.4)));x<W&&x<(center+width*1.4)*1.5;x++){
          const z=(x/1.5-center)/width,idx=y*W+x;
          plume[idx]=Math.max(plume[idx],level*clamp(1.17-z*z*.8));
        }
      }
    }
    for(let i=0,j=0;i<xx.length;i++,j+=4){
      const x=xx[i],y=yy[i],mask=matte[i];
      if(mask<=0){p[j+3]=0;continue}
      const rise=(101-y)/86;
      const shear=n(x*.037+7,y*.035+t*2.42);
      const u=x+(5+8*rise)*shear+2.8*n(x*.11,y*.092+t*6.3)+rise*6*Math.sin(t*2.2);
      const body=n(u*.09,y*.035+t*3.4),flick=n(u*.23,y*.095+t*7.4),fine=n(u*.5,y*.21+t*13);
      const width=1-Math.abs(x-52)/43;
      const fork=.67+.28*body+.14*flick+.045*fine+.18*n(u*.054,13+t*1.4);
      let density=(fork*clamp(width*1.12+.33)*pulse-rise*1.09-.21);
      const flame=clamp(density*1.2)*clamp((107-y)/22);
      const bed=clamp((y-78)/17)*clamp((142-y)/27);
      const fuel=bed*(coal[i]*(.65+.21*body+.19*shear)+.02+.085*rand[i]);
      const reach=clamp(rise*2+.16);
      const dx=Math.round(reach*(shear*7+flick*3.1+fine*1.7));
      const dy=Math.round(reach*(10.5*body+flick*4+fine*1.8));
      const wisp=(plume[i+dx+dy*W]||0)*(.95+.38*body+.21*flick+.08*fine);
      const raw=clamp(flame*.66+fuel+wisp*.79+plume[i]*.14)*(.97+.06*rand[i]);
      const k=heat[i]=heat[i]*.24+raw*.76;
      const red=clamp(k*3.9),yellow=clamp((k-.08)*1.27),white=clamp((k-.64)*2.37);
      p[j]=255*red;p[j+1]=240*yellow+10*red;p[j+2]=143*white*white+31*yellow;
      p[j+3]=mask*clamp(k*2.22+bed*.025)*250;
    }
    ctx.putImageData(im,0,0);
    ctx.save();ctx.scale(1.5,1.5);
    for(const e of sparks){
      const progress=((t+e.off)%e.life);
      if(progress>.82)continue;
      const x=e.x+4*Math.sin(t*7+e.x),y=90-progress*88;
      ctx.fillStyle='rgba(255,194,99,'+(.84-progress)+')';
      ctx.fillRect(x,y,.72,1.65);
    }
    ctx.restore();
    get('hearth').style.opacity=Math.min(1,amount*(.69+.2*pulse+.13*burst));
  };
}
