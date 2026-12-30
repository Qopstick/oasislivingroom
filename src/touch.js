const actions=(()=>{
  const panel=get('mixer'),audioButton=get('sounds'),signal=get('signal'),more=get('readMore');
  let hideTimer,camera,disc,arm,led,screen,tvCtx,noise,halo,globe,line;
  let turning=false,tv=0,angle=0,armAngle=0,stamp=0,swing=-Infinity,vibrate=-Infinity;
  let lastShut=false;
  function dismiss(){signal.hidden=true;more.onclick=null;clearTimeout(hideTimer)}
  function say(text,read){
    dismiss();signal.firstElementChild.textContent=text;
    more.hidden=!read;more.style.display=read?'':'none';
    more.onclick=()=>{dismiss();read?.()};
    signal.hidden=false;
    hideTimer=setTimeout(()=>{if(document.activeElement!==more)dismiss()},6000);
  }
  function menu(open){
    panel.hidden=!open;
    audioButton.setAttribute('aria-expanded',String(open));
    if(open){dismiss();camera.wake(true)}
  }
  function attach(c){
    camera=c;
    const far=get('far');
    screen=far.querySelector('.crt');tvCtx=screen.querySelector('canvas').getContext('2d');
    noise=tvCtx.createImageData(113,101);noise.data.fill(255);
    halo=node('detail',far,{...at(1060,315,249,233),opacity:0});halo.id='tvLight';
    const diskMount=node('detail',far,{...at(1751,335,106,106),transform:'scaleY(.074)'});
    disc=node('detail',diskMount,{inset:0});disc.id='recordSpin';
    arm=node('detail',far,at(1811,376,57,3));arm.id='needleArm';
    led=node('detail',far,at(1721,407,3,2));led.id='pilot';led.hidden=true;
    globe=things.get('globe');
    audioButton.onclick=()=>menu(panel.hidden);
    for(const btn of panel.querySelectorAll('button')){
      btn.onclick=()=>{
        const id=btn.dataset.sound;
        if(!sound.toggle(id,!sound.isOn(id)))say('浏览器未能启动环境音');
      };
    }
    document.addEventListener('pointerdown',e=>{
      if(!panel.contains(e.target)&&!audioButton.contains(e.target))menu(false);
      if(!signal.contains(e.target))dismiss();
    });
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&!panel.hidden){menu(false);audioButton.focus();e.stopImmediatePropagation();return}
      if(e.key==='Escape'&&!signal.hidden){dismiss();e.stopImmediatePropagation()}
    },true);
    get('story').addEventListener('opening',()=>{dismiss();menu(false)});
    for(const id of ['phone','paper','window','tv','globe','union','red','deck','fireplace']){
      const el=things.get(id);el.removeAttribute('aria-haspopup');
      el.setAttribute('aria-description','轻点互动，再按读故事查看资料');
    }
  }
  function changeYear(y){
    dismiss();
    const shut=y>=2010&&y<=2024;
    if(shut!==lastShut){clock?.reset();lastShut=shut}
  }
  const spinning=frames.repeat(t=>{
    if(!disc)return false;
    const delta=Math.min(t-stamp,70);stamp=t;
    armAngle+=(Number(turning)-armAngle)*(lessMotion.matches?1:1-Math.exp(-delta/135));
    if(Math.abs(Number(turning)-armAngle)<.004)armAngle=Number(turning);
    arm.style.transform='rotate('+(-14*armAngle+2)+'deg)';
    if(turning&&!lessMotion.matches){angle=(angle+delta*.2)%360;disc.style.transform='rotate('+angle+'deg)'}
    return turning&&!lessMotion.matches||armAngle!==Number(turning)?33:false;
  });
  function motor(on){
    turning=on;led.hidden=!on;stamp=frames.now;spinning();
  }
  const pendulum=frames.repeat(t=>{
    if(!globe||t-swing>5600||lessMotion.matches){
      if(globe){globe.style.transform='rotate(-2deg)';get('thread').style.rotate='0deg'}
      return false;
    }
    const sec=(t-swing)/1000,tilt=12*Math.sin(sec*5.85)*Math.exp(-.95*sec);
    globe.style.transform='rotate('+(-2+tilt)+'deg)';
    get('thread').style.rotate=tilt+'deg';
    return 0;
  });
  const flicker=frames.repeat(t=>{
    if(tv!==1||!tvCtx||get('tuner').open)return false;
    const data=noise.data;
    for(let y=0,i=0;y<101;y++){
      const bar=1-Math.min(1,Math.abs(y-(t*.024%138-16))/15);
      for(let x=0;x<113;x++,i+=4){
        const k=Math.random()*148+29+23*bar+(y%2?0:8);
        data[i]=k*.87;data[i+1]=k*.96;data[i+2]=k;
      }
    }
    tvCtx.putImageData(noise,0,0);
    return lessMotion.matches?false:85;
  });
  const ring=frames.repeat(t=>{
    if(!line)return false;
    const u=(t-vibrate)/1050;
    if(u>=1){line.remove();line=null;return false}
    line.style.opacity=(1-u)**2;
    line.style.translate=(lessMotion.matches?0:Math.sin(95*u)*2.4*(1-u)**3)+'px 0';
    return 0;
  });
  function use(el,read){
    const id=el.dataset.item;
    let msg;
    switch(id){
      case 'phone': broadcast.pickup();return true;
      case 'paper': homecoming.paper();return true;
      case 'deck':{
        const next=!turning;
        msg=sound.toggle('vinyl',next)?next?'唱针落下 · 33 ⅓ RPM':'唱针抬起':'请允许浏览器播放声音';
        break;
      }
      case 'fireplace':{
        const next=!clock.lit();
        clock.fire(next);sound.toggle('hearth',next);
        msg=next?'炉火亮起':'炉火熄灭';break;
      }
      case 'tv':
        tv=1;
        screen.classList.toggle('on',tv===1);screen.classList.toggle('off',tv===2);
        halo.style.opacity=1;flicker();broadcast.watch();return true;
      case 'window':
        if(curtains.canPull()){curtains.toggle();return true}
        if(years.current===2025&&curtains.amount<1){curtains.open(true);return true}
        get('weather').click();
        msg=world.classList.contains('rainy')?'窗外下起了雨':'窗外放晴了';
        if(world.classList.contains('shut'))msg+=' · 窗帘紧闭';
        break;
      case 'globe':
        swing=frames.now;pendulum();msg=lessMotion.matches?'充气地球仪':'地球仪轻轻摆动';break;
      case 'red':case 'union':{
        const red=id==='red';
        line?.remove();
        line=node('detail stringLine',el,{...at(red?50:66,red?198:247,red?178:219,1),transform:'rotate('+(red?-79:-90)+'deg)'});
        vibrate=frames.now;ring();sound.pluck(red?110:146.83);msg=red?'Gibson ES-355 · 拨弦':'米字旗吉他 · 拨弦';break;
      }
      default:return false;
    }
    camera.wake(true);say(msg,read);return true;
  }
  function power(on){
    tv=on?1:2;
    screen.classList.toggle('on',on);screen.classList.toggle('off',!on);
    halo.style.opacity=on?1:0;
    if(on)flicker();
  }
  return {attach,use,motor,changeYear,dismiss,menu,power,say};
})();
