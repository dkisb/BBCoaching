const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let model,cursor=0,yaw=0,flat=false,playing=false,rate=4,limit=N;
let active=-1,previous=0,animation,drag;
const rates=[1,2,4,8];
let focusZone=null;
const bounds=()=>focusZone?[focusZone.lo,focusZone.hi]:[0,N];
function zoom(z){
 focusZone=z;
 const [lo,hi]=bounds();
 el('scrub').min=lo;el('scrub').max=hi;
 el('scope').textContent=z?'Telemetry · Zone 0'+(z.i+1)+' · '+metres(model.track.length*(hi-lo)/N):'Telemetry · Full lap';
 el('whole').hidden=!z;el('hint').hidden=!!z;
 if(chart){chart=layer(plot);graph(chart,plot.clientWidth,plot.clientHeight)}
}
const formatTime=t=>Math.floor(Math.round(t*100)/6000)+':'+((Math.round(t*100)%6000)/100).toFixed(2).padStart(5,'0');
const metres=v=>Math.round(v).toLocaleString('en-US')+' m';
const gap=()=>sample(model.b,cursor)-sample(model.a,cursor);
function explain(i){
 const z=model.zones[i],diff=model.diff[z.peak];
 const delta=Math.abs(z.delta).toFixed(2)+' s';
 const prefix='At '+metres(model.track.length*z.peak/N)+', lap B is '+Math.abs(diff).toFixed(1)+' km/h ';
 const prompts=[
  ['Check when the driver releases the brake. Does the extra speed hold through the exit?',
   'Compare the steering corrections on both laps. Which line keeps the car settled?',
   'Follow the time gap down the straight. Does the advantage hold?'],
  ['Check the onboard video. Did a second brake input cost speed on entry?',
   'Look for a second steering input. Did it delay the return to throttle?',
   'Compare throttle timing and steering angle on exit. Did the driver run wide?']
 ];
 const quicker=diff>0;
 el('insight').textContent=model.track.labels[i]+' · '+delta+(quicker?' gained':' lost');
 el('note').textContent=prefix+(quicker?'faster. ':'slower. ')+(model.track.notes?.[i]??prompts[quicker?0:1][i]);
 el('replay').style.display='flex';
 document.querySelector('.badge').style.background=shade(z.delta);
}
function highlight(i){
 if(active===i)return;
 active=i;
 document.querySelectorAll('.corner').forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
 if(i>=0){explain(i);return}
 const total=model.b[N]-model.a[N];
 el('insight').textContent='Lap B finished '+Math.abs(total).toFixed(3)+' s '+(total<0?'ahead':'behind');
 el('note').textContent='Lap A '+formatTime(model.a[N])+'  /  Lap B '+formatTime(model.b[N])+'. Select any numbered zone to inspect where the gap changed.';
 document.querySelector('.badge').style.background=shade(total);
 el('replay').style.display='none';
}
function paint(){
 renderMarker();
 el('va').textContent=Math.round(sample(model.va,cursor));
 el('vb').textContent=Math.round(sample(model.vb,cursor));
 for(const [id,data] of [['ta',model.pa.throttle],['ba',model.pa.brake],['tb',model.pb.throttle],['bb',model.pb.brake]])el(id).style.setProperty('--v',sample(data,cursor).toFixed(3));
 el('delta').textContent=signed(gap(),3)+' s';
 el('delta').style.color=gap()<-.0005?gain:gap()>.0005?loss:'#eaeff0';
 el('elapsed').textContent=formatTime(sample(model.b,cursor));
 el('distance').textContent=metres(model.track.length*cursor/N);
 el('scrub').value=String(Math.round(cursor));
 el('scrub').setAttribute('aria-valuetext',el('distance').textContent);
 const zone=model.zones.findLast(z=>cursor>=z.lo);
 highlight(cursor>=N?-1:zone?.i??0);
}
function tick(t){
 if(!playing)return;
 const step=previous?Math.min(.1,(t-previous)/1000):0;
 previous=t;
 const next=sample(model.b,cursor)+step*(limit===N?rate:1);
 cursor=next>=model.b[limit]?limit:atTime(model.b,next);
 paint();
 if(cursor>=limit){setPlaying(false);return}
 animation=requestAnimationFrame(tick);
}
function setPlaying(value){
 playing=value;
 cancelAnimationFrame(animation);
 const icon=value?'M5 4h5v16H5zM14 4h5v16h-5z':'M6 3l15 9L6 21z';
 el('play').innerHTML='<svg viewBox="0 0 24 24" fill="currentColor"><path d="'+icon+'"/></svg>';
 el('play').setAttribute('aria-label',value?'Pause lap':'Play lap');
 if(value){previous=0;animation=requestAnimationFrame(tick)}
 else limit=N;
 el('rate').textContent=(focusZone?1:rate)+'×';
}
function seek(position){
 setPlaying(false);cursor=clamp(position,0,N);paint();
}
function selectZone(i){
 zoom(model.zones[i]);seek(model.zones[i].peak);
}
el('whole').onclick=()=>{zoom(null);seek(cursor)};
function choose(index,auto=false){
 setPlaying(false);
 const track=tracks[index];model=analyse(track);zoom(null);yaw=track.yaw;rate=track.pace;cursor=0;active=-2;
 el('trackName').textContent=track.name;
 el('picker').setAttribute('aria-label','Circuit: '+track.name+'. Change circuit');
 el('meta').textContent=track.country+'  /  '+track.kind+'  /  '+metres(track.length);
 const record=el('record');record.hidden=!track.record;
 if(track.record){
  record.innerHTML='<span>Lap record</span><b></b><span></span>';
  record.querySelector('b').textContent=track.record.time;
  record.lastChild.textContent=track.record.series+' · '+track.record.holder+' · '+track.record.year;
 }
 el('duration').textContent='/ '+formatTime(model.b[N]);
 document.querySelector('.zones').replaceChildren(...model.zones.map((z,i)=>{
  const button=document.createElement('button');
  button.className='corner';button.style.setProperty('--c',shade(z.delta));
  button.innerHTML='<span class="number">ZONE 0'+(i+1)+'</span><span class="flex"><span>'+model.track.labels[i]+'</span><b>'+signed(z.delta)+' s</b></span>';
  button.onclick=()=>selectZone(i);
  return button;
 }));
 rebuild();setPlaying(auto&&!reduced.matches);
}
el('track').onchange=e=>choose(Number(e.target.value),true);
// Circuit picker: a styled listbox that drives the hidden select, grouped into circuits and karting tracks.
const picker=el('picker'),list=el('circuits');
let fitted=false;
list.replaceChildren(...[['Circuits',t=>t.kind!=='Kart'],['Karting',t=>t.kind==='Kart']].map(([title,test],g)=>{
 const group=document.createElement('div');
 group.setAttribute('role','group');group.setAttribute('aria-labelledby','group'+g);
 group.innerHTML='<div class="groupTitle" id="group'+g+'">'+title+'</div>';
 tracks.forEach((t,i)=>{
  if(!test(t))return;
  const option=document.createElement('div');
  option.setAttribute('role','option');option.id='circuit'+i;option.tabIndex=-1;option.dataset.index=i;
  option.innerHTML='<svg class="mini" aria-hidden="true"><path/></svg><span class="name"></span><span class="spec"></span>';
  option.querySelector('path').setAttribute('d',t.path);
  option.querySelector('.name').textContent=el('track').options[i].textContent;
  option.querySelector('.spec').textContent=t.country+' · '+metres(t.length);
  group.append(option);
 });
 return group;
}));
const options=()=>[...list.querySelectorAll('[role=option]')];
function openPicker(){
 list.hidden=false;picker.setAttribute('aria-expanded','true');
 // Outlines can only be measured once the list is rendered.
 if(!fitted){
  list.querySelectorAll('.mini').forEach(svg=>{
   const b=svg.querySelector('path').getBBox(),pad=Math.max(b.width,b.height)*.08;
   svg.setAttribute('viewBox',[b.x-pad,b.y-pad,b.width+2*pad,b.height+2*pad].join(' '));
  });
  fitted=true;
 }
 options().forEach(o=>o.setAttribute('aria-selected',String(o.dataset.index===el('track').value)));
 const current=el('circuit'+el('track').value);
 current.focus();current.scrollIntoView({block:'nearest'});
}
function closePicker(refocus){
 if(list.hidden)return;
 list.hidden=true;picker.setAttribute('aria-expanded','false');
 if(refocus)picker.focus();
}
function pick(i){
 closePicker(true);
 if(String(i)===el('track').value)return;
 el('track').value=String(i);el('track').dispatchEvent(new Event('change'));
}
picker.onclick=()=>list.hidden?openPicker():closePicker(true);
picker.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();openPicker()}};
list.onclick=e=>{const option=e.target.closest('[role=option]');if(option)pick(Number(option.dataset.index))};
list.onkeydown=e=>{
 const all=options(),k=all.indexOf(document.activeElement);
 const move=j=>{e.preventDefault();all[clamp(j,0,all.length-1)].focus()};
 if(e.key==='ArrowDown')move(k+1);
 else if(e.key==='ArrowUp')move(k-1);
 else if(e.key==='Home')move(0);
 else if(e.key==='End')move(all.length-1);
 else if((e.key==='Enter'||e.key===' ')&&k>=0){e.preventDefault();pick(Number(all[k].dataset.index))}
 else if(e.key==='Escape'){e.preventDefault();closePicker(true)}
 else if(e.key==='Tab')closePicker(false);
};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.pick'))closePicker(false)});
el('play').onclick=()=>{
 if(!playing&&focusZone){
  if(cursor>=focusZone.hi)cursor=focusZone.lo;
  limit=focusZone.hi;
 }
 if(!playing&&cursor>=N)cursor=0;
 setPlaying(!playing);
};
el('home').onclick=()=>{zoom(null);seek(0);setPlaying(true)};
el('rate').onclick=()=>{
 if(focusZone){zoom(null);limit=N;paint()}
 else {
  const available=model.track.pace>8?[...rates,model.track.pace]:rates;
  rate=available[(available.indexOf(rate)+1)%available.length];
 }
 el('rate').textContent=rate+'×';
};
el('replay').onclick=()=>{
 if(active<0)return;
 const z=model.zones[active];
 zoom(z);seek(z.lo);limit=z.hi;setPlaying(true);
};
el('scrub').oninput=e=>seek(Number(e.target.value));
el('angle').onclick=()=>{
 flat=!flat;el('angle').textContent=flat?'3D view':'Top view';rebuild();
};
el('rotate').onclick=()=>{yaw+=45;rebuild()};
scene.onpointerdown=e=>{
 if(!e.isPrimary)return;
 scene.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,yaw};
};
scene.onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 const offset=e.clientX-drag.x;
 if(Math.abs(offset)>4){yaw=drag.yaw+offset/scene.clientWidth*230;rebuild()}
};
scene.onpointercancel=()=>{drag=undefined};
scene.onpointerup=e=>{
 if(!drag)return;
 const rect=scene.getBoundingClientRect();
 const x=e.clientX-rect.left,y=e.clientY-rect.top;
 if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
  const hit=pins.find(p=>Math.abs(p.x-x)<46&&Math.abs(p.y-y)<17);
  if(hit)selectZone(hit.index);
  else{
   const distance=i=>Math.hypot(projection[i][0]-x,projection[i][1]-y);
   const closest=ids.reduce((a,b)=>distance(a)<distance(b)?a:b);
   if(distance(closest)<23){zoom(null);seek(closest)}
  }
 }
 drag=undefined;
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlaying(false)});
reduced.addEventListener('change',()=>{if(reduced.matches)setPlaying(false)});
choose(Number(el('track').value),true);
new ResizeObserver(rebuild).observe(scene);
document.fonts.ready.then(rebuild);
