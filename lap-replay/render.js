const el=id=>document.getElementById(id);
const scene=el('scene'),plot=el('plot');
let projection=[],pins=[],back,chart,graphY,throttleY,brakeY;
// Vertical share of the telemetry chart for each lane: [label, top, bottom].
const LANES=[['Speed',0,.54],['Throttle',.6,.78],['Brake',.82,1]];
const TAU=2*Math.PI;
function prepare(canvas){
 const {width:w,height:h}=canvas.getBoundingClientRect();
 const ratio=clamp(window.devicePixelRatio,1.5,3);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 const c=canvas.getContext('2d');
 c.scale(canvas.width/w,canvas.height/h);
 c.lineJoin='round';c.lineCap='round';
 return {w,h,c};
}
function layer(canvas){
 const copy=document.createElement('canvas');
 copy.width=canvas.width;copy.height=canvas.height;
 const ctx=copy.getContext('2d');
 ctx.setTransform(canvas.getContext('2d').getTransform());
 ctx.lineJoin='round';ctx.lineCap='round';
 return ctx;
}
function project(w,h){
 const xs=model.points.map(p=>p.x),ys=model.points.map(p=>p.y);
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
 const a=yaw*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a);
 const span=Math.max(Math.max(...xs)-Math.min(...xs),Math.max(...ys)-Math.min(...ys));
 const raw=model.points.map(p=>{
  const x=(p.x-cx)*cs-(p.y-cy)*sn,y=(p.x-cx)*sn+(p.y-cy)*cs;
  const scale=flat?1:1/(1-y/span*(model.track.perspective??.23));
  return [x*scale,y*scale*(flat?1:.53),scale];
 });
 const extrema=i=>[Math.min(...raw.map(p=>p[i])),Math.max(...raw.map(p=>p[i]))];
 const [l,r]=extrema(0),[t,b]=extrema(1);
 const zoom=Math.min((w-52)/(r-l),(h-82)/(b-t));
 return raw.map(([x,y,s])=>[w/2+(x-(l+r)/2)*zoom,h/2+13+(y-(t+b)/2)*zoom,s]);
}
function line(c,a,b,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
}
function dot(c,x,y,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function grid(c,w,h){
 c.save();c.lineWidth=.6;
 for(let i=-22;i<=22;i++){
  const x=i*34;
  line(c,[w/2+x*(flat?1:.64),0],[w/2+x*(flat?1:1.55),h],'#99bbc110',.6);
 }
 for(let y=10;y<h;y+=flat?34:11+18*y/h)line(c,[0,y],[w,y],'#99bbc110',.6);
 c.restore();
}
function trackLine(c,y,width,color,lo=0,hi=N){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();
 for(let i=lo;i<=hi;i++){
  const [x,v,scale]=projection[wrap(i)];
  c.lineTo(x,v+y*scale);
 }
 c.stroke();
}
function road(c,w){
 const stroke=clamp(w/110,3.8,7.7),depth=flat?0:stroke*1.52;
 const sections=model.zones.map(z=>{
  const changed=ids.slice(z.lo,z.hi).filter(i=>Math.abs(model.diff[i])>.035);
  return [changed[0],changed.at(-1),shade(z.delta)];
 });
 trackLine(c,depth+2,stroke+5,'#030708');
 for(let y=Math.round(depth);y>=0;y--){
  trackLine(c,y,stroke+1,y===0?'#9eb7b7':'#243b40');
  for(const [lo,hi,col] of sections)trackLine(c,y,stroke+1,col+(y===0?'ff':'46'),lo,hi);
 }
 trackLine(c,0,stroke-1.6,'#587075');
 for(const [lo,hi,col] of sections){
  c.save();c.shadowColor=col;c.shadowBlur=stroke*3;
  trackLine(c,0,stroke+1,col,lo,hi);trackLine(c,0,stroke*.82,col,lo,hi);
  c.restore();trackLine(c,-1,stroke*.22,'#ffffff8c',lo,hi);
 }
 const [x,y]=projection[0],[u,v]=projection[1];
 c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));
 for(let row=0;row<6;row++)for(let col=0;col<3;col++){
  c.fillStyle=(row+col)%2?'#fff':'#101518';c.fillRect(col*3-4.5,row*3-9,3,3);
 }
 c.restore();
}
function labels(c,w,h){
 const bw=w<450?73:91,bh=w<450?24:27;
 const prior=[];
 for(const z of model.zones){
  const [x,y]=projection[z.key],col=shade(z.delta);
  const side=bw/2+28;
  const options=[[0,-49],[0,-74],[0,49],[0,74],[-side,0],[side,0],[0,-101],[0,101]];
  const candidates=options.map(([dx,dy])=>{
   const px=clamp(x+dx,bw/2+2,w-bw/2-2),py=clamp(y+dy,bh/2+1,h-bh/2-1);
   const covered=projection.filter(([a,b])=>Math.abs(a-px)<bw/2+6&&Math.abs(py-b)<bh/2+8).length;
   const overlap=prior.some(p=>Math.abs(p.x-px)<bw+4&&Math.abs(p.y-py)<bh+4);
   return {px,py,cost:covered+(overlap?N:0)};
  });
  const {px,py}=candidates.sort((a,b)=>a.cost-b.cost)[0];
  line(c,[x,y],[px,py],col+'bf',1);dot(c,x,y,3.6,'#10191c');dot(c,x,y,2.1,col);
  c.fillStyle='#0b1014';c.strokeStyle=col+'aa';c.lineWidth=1;
  c.beginPath();c.roundRect(px-bw/2,py-bh/2,bw,bh,4);c.fill();c.stroke();
  c.textAlign='center';c.textBaseline='middle';c.font='600 '+(w<450?10:12)+'px Text,Arial';
  c.fillStyle=col;c.fillText('0'+(z.i+1)+'   '+signed(z.delta,2)+'s',px,py+.5);
  prior.push({x:px,y:py,index:z.i});
 }
 return prior;
}
function graph(c,w,h){
 const [lo,hi]=bounds();
 const speeds=[...model.va.slice(lo,hi+1),...model.vb.slice(lo,hi+1)];
 const low=Math.min(...speeds),high=Math.max(...speeds);
 const sx=i=>(i-lo)*w/(hi-lo);
 const lane=([,top,bottom])=>v=>h*bottom-4-v*(h*(bottom-top)-9);
 const speedY=lane(LANES[0]);
 graphY=v=>speedY((v-low)/(high-low));throttleY=lane(LANES[1]);brakeY=lane(LANES[2]);
 for(const z of model.zones){
  c.fillStyle=shade(z.delta)+'13';c.fillRect(sx(z.lo),0,sx(z.hi)-sx(z.lo),h);
 }
 const style=getComputedStyle(document.querySelector('.replay'));
 for(const [,top,bottom] of LANES){line(c,[0,h*top+.5],[w,h*top+.5],'#293536',.7);line(c,[0,h*bottom-.5],[w,h*bottom-.5],'#293536',.7)}
 const series=[[graphY,model.va,model.vb],[throttleY,model.pa.throttle,model.pb.throttle],[brakeY,model.pa.brake,model.pb.brake]];
 for(const [y,a,b] of series){
  for(const [data,col,dash] of [[a,'#e1e9ed',[4,3]],[b,gain,[]]]){
   c.setLineDash(dash);c.lineWidth=1.6;c.strokeStyle=col;
   c.beginPath();data.slice(lo,hi+1).forEach((v,i)=>c.lineTo(sx(i+lo),y(v)));c.stroke();
  }
 }
 c.setLineDash([]);
 c.font='500 9px Menlo,monospace';c.textBaseline='top';c.lineJoin='round';
 c.strokeStyle=style.getPropertyValue('--bg');c.lineWidth=4;c.fillStyle=style.getPropertyValue('--dim');
 for(const [name,top] of LANES.slice(1)){c.strokeText(name.toUpperCase(),4,h*top+4);c.fillText(name.toUpperCase(),4,h*top+4)}
}
function rebuild(){
 // A hidden or collapsed frame has no size to draw into yet; the ResizeObserver calls again once it does.
 if(!scene.clientWidth||!scene.clientHeight||!plot.clientWidth)return;
 const {w,h}=prepare(scene),g=prepare(plot);
 projection=project(w,h);
 back=layer(scene);grid(back,w,h);road(back,w);pins=labels(back,w,h);
 chart=layer(plot);graph(chart,g.w,g.h);
 paint();
}
function restore(canvas,base){
 const c=canvas.getContext('2d');
 c.save();c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(base.canvas,0,0);c.restore();
 return c;
}
function renderMarker(){
 if(!back||!chart)return;
 const c=restore(scene,back),i=Math.floor(cursor);
 const from=projection[wrap(i)],to=projection[wrap(i+1)],f=cursor-i;
 const x=from[0]+(to[0]-from[0])*f,y=from[1]+(to[1]-from[1])*f;
 for(let k=29;k>=1;k--){
  const [u,v]=projection[wrap(i-k)],alpha=1-k/30;
  dot(c,u,v,alpha*3,'rgba(239,255,255,'+alpha*.7+')');
 }
 const angle=Math.atan2(to[1]-from[1],to[0]-from[0]);
 c.save();c.translate(x,y);c.rotate(angle);
 c.shadowBlur=16;c.shadowColor='#e1ffff';
 c.fillStyle='#fff';c.strokeStyle='#071214';c.lineWidth=1.6;
 c.beginPath();c.moveTo(12,0);c.lineTo(-8,-7.2);c.lineTo(-5,0);c.lineTo(-8,7.2);c.closePath();c.fill();c.stroke();c.restore();
 const [lo,hi]=bounds();
 const g=restore(plot,chart),width=plot.clientWidth,px=width*(cursor-lo)/(hi-lo);
 line(g,[px,0],[px,plot.clientHeight],'#fff',1.25);
 for(const [y,data] of [[graphY,model.vb],[throttleY,model.pb.throttle],[brakeY,model.pb.brake]]){
  dot(g,px,y(sample(data,cursor)),4.2,'#fff');dot(g,px,y(sample(data,cursor)),2.8,'#192326');
 }
}
