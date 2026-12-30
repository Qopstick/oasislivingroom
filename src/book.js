(()=>{
  const $ = id=>document.getElementById(id);
  const book=$('guest'), list=$('messages'), editor=$('messageForm'), manage=$('manage');
  const words=$('words'), nick=$('nickname'), status=$('bookStatus'), older=$('older');
  const adminPage=document.body.classList.contains('adminPage');
  const api='__ENDPOINT__';
  let password='', cursor=null, busy=false;
  const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
  let browser=randomId();
  try{
    const id=localStorage.getItem('oasis-visitor');
    if(/^[0-9a-f]{32}$/.test(id))browser=id;
    else localStorage.setItem('oasis-visitor',browser);
  }catch{}
  async function request(action,fields={}){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({action,browser,...fields}),signal:controller.signal,credentials:'omit',cache:'no-store'});
      const data=await response.json();
      if(!response.ok||data.error)throw new Error(data.error||'暂时无法访问留言簿。');
      return data;
    }catch(e){
      if(e.name==='AbortError'||e instanceof TypeError||e instanceof SyntaxError)throw new Error('连接失败，请稍后刷新。');
      throw e;
    }finally{clearTimeout(timer)}
  }
  async function run(task){
    if(busy)return;
    busy=true;
    status.textContent='请稍候…';
    try{status.textContent=await task()||''}
    catch(error){status.textContent=error.message}
    finally{busy=false}
  }
  function element(tag,text){
    const node=document.createElement(tag);
    node.textContent=text;
    return node;
  }
  function show(entry){
    const row=element('article',''),head=element('header','');
    const date=new Date(entry.created);
    head.append(element('strong',entry.name),element('time',date.toLocaleString('zh-CN',{hour12:false})));
    row.append(head,element('p',entry.body));
    if(adminPage){
      const remove=element('button','删除');
      remove.onclick=()=>{
        if(!confirm('删除这条留言？'))return;
        run(async()=>{
          await request('delete',{id:entry.id,password});
          row.remove();
          return '已删除。';
        });
      };
      row.append(remove);
    }else{
      const like=element('button','');
      const update=data=>{
        like.textContent=(data.liked?'♥':'♡')+' '+data.likes;
        like.setAttribute('aria-pressed',String(data.liked));
        like.setAttribute('aria-label',(data.liked?'已赞':'点赞')+' '+data.likes);
        like.disabled=data.liked;
      };
      update(entry);
      like.onclick=()=>run(async()=>update(await request('like',{id:entry.id})));
      row.append(like);
    }
    list.append(row);
  }
  async function load(more=false){
    const data=await request('list',{cursor:more?cursor:null});
    if(!more)list.replaceChildren();
    for(const item of data.entries)show(item);
    cursor=data.next;
    older.hidden=!cursor;
    return list.children.length?'':'这里还没有留言。';
  }
  $('refreshBook').onclick=()=>run(()=>load());
  older.onclick=()=>run(()=>load(true));
  if(adminPage){
    editor.hidden=true;
    manage.hidden=false;
    $('guestTitle').textContent='留言管理';
    $('refreshBook').hidden=true;
    manage.onsubmit=e=>{
      e.preventDefault();
      run(async()=>{
        const candidate=$('password').value;
        await request('admin',{password:candidate});
        password=candidate;
        $('password').value='';
        manage.hidden=true;
        $('refreshBook').hidden=false;
        return load();
      });
    };
    book.showModal();
    book.oncancel=e=>e.preventDefault();
    return;
  }
  const open=()=>{
    if($('journal').open)$('journal').close();
    book.showModal();
    $('closeGuest').focus();
    run(()=>load());
  };
  $('guestShortcut').onclick=open;
  $('guestFromBook').onclick=open;
  $('closeGuest').onclick=()=>book.close();
  $('randomName').onclick=()=>{
    const pick=items=>items[Math.floor(Math.random()*items.length)];
    nick.value=pick(['雨天的','窗边的','曼城的','午后的','迟到的'])+pick(['小猫','听众','吉他手','旅人','唱片迷']);
  };
  const count=()=>{
    const n=Array.from(words.value).length;
    $('length').textContent=n+'/200';
    words.setCustomValidity(n>200?'留言最多 200 字。':'');
    nick.setCustomValidity(Array.from(nick.value).length>18?'昵称最多 18 字。':'');
  };
  words.oninput=nick.oninput=count;
  editor.onsubmit=e=>{
    e.preventDefault();
    run(async()=>{
      const body=words.value;
      await request('post',{name:nick.value,body});
      if(words.value===body)words.value='';
      count();
      try{await load()}catch{return '已发送。请刷新查看。'}
      return '留言已公开。';
    });
  };
})();
