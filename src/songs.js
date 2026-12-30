// Each song pairs its documented history with a separate listening note.
function fillTracks(id,record,songs,dialog){
  const notes=songNotes[id],albumSource=albumLinks[id];
  function songRow(title,index,entry){
    const [sources,history,impression]=entry;
    const row=document.createElement('details');
    row.className='track';
    const heading=document.createElement('summary');
    const number=document.createElement('small'),name=document.createElement('i');
    number.textContent=index;
    name.lang='en';
    name.textContent=title;
    heading.append(number,name);
    row.append(heading);
    function paragraph(label,body){
      const p=document.createElement('p'),tag=document.createElement('span');
      tag.textContent=label;
      p.append(tag,body);
      row.append(p);
    }
    paragraph('曲目故事',history);
    const listen=document.createElement('details');
    listen.className='listen';
    const cap=document.createElement('summary'),thought=document.createElement('p');
    cap.textContent='听感';
    thought.textContent=impression;
    listen.append(cap,thought);
    row.appendChild(listen);
    listen.addEventListener('toggle',()=>{
      if(listen.open&&row.open&&dialog.open)frames.once(()=>{
        if(!listen.open||!row.open||!dialog.open)return;
        const bounds=dialog.getBoundingClientRect(),rect=listen.getBoundingClientRect();
        if(rect.bottom>bounds.bottom-10)dialog.scrollTop+=Math.min(rect.top-bounds.top-55,rect.bottom-bounds.bottom+18);
      });
    });
    const references=document.createElement('div');
    references.className='references';
    function link(label,href){
      const a=document.createElement('a');
      a.className='source';
      a.href=href;
      a.textContent=label;
      a.target='_blank';
      a.rel='noopener noreferrer';
      references.append(a);
    }
    for(const key of sources.split(' ').filter(Boolean))link(...songSources[key]);
    link('官网曲目',albumSource);
    row.append(references);
    row.addEventListener('toggle',()=>{
      if(!row.open){listen.open=false;return}
      if(!dialog.open||!row.isConnected)return;
      dialog.querySelectorAll('.track[open]').forEach(peer=>{if(peer!==row)peer.open=false});
      frames.once(()=>{
        if(!row.open||!dialog.open)return;
        const parent=dialog.getBoundingClientRect(),bounds=row.getBoundingClientRect();
        if(bounds.top<parent.top+51||bounds.bottom>parent.bottom-12)
          dialog.scrollTop+=bounds.top-parent.top-55;
      });
    });
    return row;
  }
  record.tracks.forEach((name,i)=>{
    const item=document.createElement('li');
    item.append(songRow(name,String(i+1).padStart(2,'0'),notes[i]));
    songs.append(item);
  });
  const extra=get('vinyl');
  extra.hidden=!bonusTracks[id];
  if(bonusTracks[id]){
    const [name,edition,...note]=bonusTracks[id];
    extra.append(edition,songRow(name,'+',note));
  }
}
