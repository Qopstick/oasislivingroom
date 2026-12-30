const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,'src',file),'utf8');
const assets = Object.fromEntries(fs.readdirSync('assets').filter(f=>f.endsWith('.webp')).map(f=>[
  f.slice(0,-5),'data:image/webp;base64,'+fs.readFileSync('assets/'+f).toString('base64')
]));
const site = 'https://oasis-room-d2gls5eole320644e-1588735743.tcloudbaseapp.com';
const endpoint = 'https://oasis-room-d2gls5eole320644e-1588735743.ap-shanghai.app.tcloudbase.com/oasis-book';
const css = ['room','history','day','rain','immersion','keepsake','journal','airwaves','daybreak','book'];
const js = ['archive','notes','songs','years','stories','plates','embers','day','rain','audio','touch','journal','curtains','broadcast','paper','return'];
const header = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src '+new URL(endpoint).origin+'; img-src data:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">';
const shortcut = '<button id="guestShortcut" aria-label="留言簿" title="留言簿" aria-haspopup="dialog"><svg viewBox="0 0 24 24"><path d="M3 4h18v13H10l-6 4v-4H3zM7 9h10M7 12h6"/></svg></button>';
const guest = read('book.js').replace(/^ +/gm,'').replace('__ENDPOINT__',endpoint).replace('const open=()=>{',`const open=()=>{
    if(location.origin!=='${site}'){
      window.open('${site}/?guestbook=1','_blank','noopener,noreferrer');
      return;
    }`).replace("$('guestShortcut').onclick=open;",`  $('guestShortcut').onclick=open;
  if(location.origin==='${site}'&&new URLSearchParams(location.search).has('guestbook'))open();`);
const html=read('room.html')
  .replace(/<title>.*?<\/title>/,'<title>oasislivingroom</title>')
  .replace(/<meta http-equiv="Content-Security-Policy"[^>]+>/,header)
  .replace('<!--STYLE-->',()=>'<style>'+css.map(f=>read(f+'.css')).join('\n')+'</style>')
  .replace('/*ASSETS*/',()=>JSON.stringify(assets))
  .replace('/*SCENE*/',()=>read('flow.js')+'\n'+read('scene.js'))
  .replace('/*CONTROLS*/',()=>read('camera.js'))
  .replace('/*HISTORY*/',()=>js.map(f=>read(f+'.js')).join('\n'))
  .replace('<button id="callbacks"',shortcut+'<button id="callbacks"')
  .replace('<button id="paperStory"', '<button id="guestFromBook" class="jlink">留言簿 ↗</button><button id="paperStory"')
  .replace('<script>',()=>read('book.html')+'<script>')
  .replace('get(\'tuner\').open;', "get('tuner').open||get('guest').open;")
  .replace('homecoming.attach(camera);', "homecoming.attach(camera);get('guest').addEventListener('close',()=>frames.resume());")
  .replace('</body>',()=>'<script>'+guest+'</script></body>');
async function build(){
  const script=html.split('<script>')[1].split('</script>')[0];
  const packed=await require('terser').minify(script,{compress:{passes:1,booleans:false},mangle:{toplevel:false},format:{comments:false,ascii_only:false}});
  const output=html.replace(script,()=>packed.code).replace(/<style>([\s\S]*?)<\/style>/,(_,style)=>'<style>'+style.replace(/\/\*[\s\S]*?\*\//g,'').replace(/\s*([{};])\s*/g,'$1').replace(/;}/g,'}')+'</style>');
  fs.writeFileSync('index.html',output);
  console.log('index.html',Buffer.byteLength(output));
}
build().catch(e=>{console.error(e);process.exitCode=1});
