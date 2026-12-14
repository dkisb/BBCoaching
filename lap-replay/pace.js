const N=1000;
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h));
const ids=Array.from({length:N},(_,i)=>i);
const wrap=i=>(i%N+N)%N;
const sample=(a,x)=>a[Math.floor(x)]+(a[Math.ceil(x)]-a[Math.floor(x)])*(x%1);
const signed=(v,places=2)=> (Math.abs(v)<.5*10**(-places)?'':v>0?'+':'−')+Math.abs(v).toFixed(places);
const gain='#bdfd47',loss='#ff7861',even='#79969a';
const shade=v=>v<-.035?gain:v>.035?loss:even;
function atTime(t,v){
 let lo=0,hi=N;
 while(hi-lo>1){
  const m=(lo+hi)>>1;
  if(t[m]<=v)lo=m;else hi=m;
 }
 return lo+clamp((v-t[lo])/(t[hi]-t[lo]),0,1);
}
const RENTAL_KMH=70;
// Top speed (m/s), lateral grip, acceleration and braking (m/s²) for each kind of car.
function limitsFor({kind,rental,topKmh}){
 return rental?[RENTAL_KMH/3.6,13,3.2,9]:kind==='Kart'?[32,15,4.6,12]:
  kind==='GT'?[(topKmh??234)/3.6,14,4.4,13]:[65,19,6.4,18];
}
function profile(points,step,track){
 const {rental,kind}=track;
 // Measure heading over a comparable distance on short and long kart layouts.
 const radius=rental?Math.round(6/step):kind==='GT'?clamp(Math.round(30/step),1,6):6;
 const smooth=Math.ceil(radius/2);
 const [cap,lat,acc,dec]=limitsFor(track);
 const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
 const curvature=ids.map(i=>{
  const diff=angle(points[i],points[wrap(i+radius)])-angle(points[wrap(i-radius)],points[i]);
  return Math.abs(Math.atan2(Math.sin(diff),Math.cos(diff)))/(radius*step);
 });
 const limits=ids.map(i=>Math.min(cap,Math.sqrt(lat/Math.max(.0001,curvature[i]))));
 // Cyclic forward and backward passes bound acceleration and braking at the seam.
 const forward=[...limits];
 for(let k=0;k<N*2;k++){
  const i=wrap(k);
  forward[i]=Math.min(limits[i],Math.sqrt(forward[wrap(i-1)]**2+2*step*acc));
 }
 for(let k=2*N-1;k>=0;k--){
  const i=wrap(k);
  forward[i]=Math.min(forward[i],Math.sqrt(forward[wrap(i+1)]**2+2*step*dec));
 }
 const smoothed=ids.map(i=>3.6*(forward[i]*2+forward[wrap(i-smooth)]+forward[wrap(i+smooth)])/4);
 return smoothed.concat(smoothed[0]);
}
// Pedal traces are inferred from the simulated speed: hard deceleration is braking,
// acceleration or top speed is full throttle, and steady cornering is part throttle.
function pedals(speeds,step,track){
 const [cap,,acc,dec]=limitsFor(track);
 const ms=speeds.map(v=>v/3.6);
 const raw=ids.map(i=>{
  const a=(ms[i+1]**2-ms[i]**2)/(2*step);
  // The speed trace is smoothed, so braking at about half the grip limit already reads as full pressure.
  if(a<-.15*dec)return [0,Math.min(1,-a/(.55*dec))];
  if(a>.12*acc||ms[i]>cap*.97)return [1,0];
  return [a<0?.15:.55,0];
 });
 // Ramp the pedals over about 4 m so inputs look like a driver's, not a switch.
 const reach=Math.max(1,Math.round(4/step));
 const soft=k=>ids.map(i=>{
  let sum=0;
  for(let d=-reach;d<=reach;d++)sum+=raw[wrap(i+d)][k];
  return sum/(2*reach+1);
 });
 const [throttle,brake]=[soft(0),soft(1)];
 return {throttle:throttle.concat(throttle[0]),brake:brake.concat(brake[0])};
}
function integrate(speeds,step){
 const t=[0];
 for(const i of ids)t.push(t[i]+7.2*step/(speeds[i]+speeds[i+1]));
 return t;
}
function analyse(track){
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('d',track.path);
 const len=path.getTotalLength(),step=track.length/N;
 // reverse: drive the outline backwards from the same start/finish point.
 const points=ids.map(i=>path.getPointAtLength((track.reverse?(N-i)%N:i)*len/N));
 const va=profile(points,step,track);
 const marks=track.marks.map(([x,y])=>{
  const dist=i=>Math.hypot(points[i].x-x,points[i].y-y);
  return ids.reduce((best,i)=>dist(i)<dist(best)?i:best,0);
 });
 // Keep the focus window close to a corner even on very long circuits.
 const zoneScale=track.kind==='GT'?Math.min(1,5200/track.length):1;
 const config=track.shifts.map((factor,i)=>[factor,[.032,.037,.044][i]*zoneScale,Math.round([0,6,16][i]*zoneScale)]);
 const change=va.map((speed,i)=>config.reduce((sum,[factor,width,shift],k)=>{
  const d=(i-marks[k]-shift)/(N*width);
  return sum+(Math.abs(d)>=1?0:factor*speed*(1+Math.cos(Math.PI*d))/2);
 },0));
 const maxKmh=track.rental?RENTAL_KMH:track.topKmh??Infinity;
 const vb=va.map((v,i)=>Math.min(maxKmh,v+change[i]));
 const diff=vb.map((v,i)=>v-va[i]);
 const a=integrate(va,step),b=integrate(vb,step);
 const zones=marks.map((key,i)=>{
  const lo=Math.max(0,key-Math.round(48*zoneScale)),hi=Math.min(N,key+Math.round(65*zoneScale));
  const peak=key+config[i][2];
  return {key,lo,hi,peak,delta:(b[hi]-b[lo])-(a[hi]-a[lo]),i};
 });
 return {track,points,va,vb,a,b,zones,diff,pa:pedals(va,step,track),pb:pedals(vb,step,track)};
}
