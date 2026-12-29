/* Orthographic 3D scene. All trays, rims and the extruded mark share one
   world transform. The 2D canvas rasterises the projected surfaces. */
(()=>{
const canvas=$('stack'),g=canvas.getContext('2d'),nodes=[...document.querySelectorAll('.node')];
const tau=Math.PI*2,cos=Math.cos,sin=Math.sin;
let clock=0,turn=0,elev=0,grip=null,velocity=0,run=!reduce.matches,visible=true,last=0,frame=0;
let seed=58;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const flecks=Array.from({length:320},()=>[random()*800,random()*580,random()**4*1.8+.24,random()*tau]);
function resize(){
 let r=canvas.getBoundingClientRect(),scale=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.round(r.width*scale);canvas.height=Math.round(r.height*scale);paint();
}
function linear(x,y,u,v,stops){
 const gr=g.createLinearGradient(x,y,u,v);stops.forEach((c,i)=>gr.addColorStop(i/(stops.length-1),c));return gr;
}
function glow(x,y,rx,ry,a,b='#ff782600'){
 g.save();g.translate(x,y);g.scale(rx,ry);let c=g.createRadialGradient(0,0,0,0,0,1);c.addColorStop(0,a);c.addColorStop(1,b);g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();
}
function poly(points,ink,line,size=1){
 g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
 if(ink){g.fillStyle=ink;g.fill()}
 if(line){g.strokeStyle=line;g.lineWidth=size;g.stroke()}
}
function square(size,r){
 const pts=[];
 for(let j=0;j<4;j++){
 let ox=[1,-1,-1,1][j]*(size-r),oz=[1,1,-1,-1][j]*(size-r);
 for(let k=0;k<=12;k++){let a=j*tau/4+k*tau/48;pts.push([ox+r*cos(a),oz+r*sin(a)])}
 }return pts;
}
function sides(path,h,ink){
 const lower=path.map(([x,y])=>[x,y+h]);
 poly(lower,ink);
 for(let i=0;i<path.length;i++){
 const a=path[i],b=path[(i+1)%path.length];
 if(a[0]<=b[0])continue;
 poly([a,b,[b[0],b[1]+h],[a[0],a[1]+h]],ink,ink,.7)
 }
}
function paint(){
 if(!canvas.width||!canvas.height)return;
 g.setTransform(canvas.width/800,0,0,canvas.height/640,0,0);
 g.clearRect(0,0,800,640);
 const t=clock,az=.71+turn+.18*sin(t*.64),pitch=.527+elev+.028*cos(t*.82),sz=sin(pitch),cy=308+7*sin(t*1.18);
 const screen=(pts,offset,angle=az)=>pts.map(([x,z])=>[400+x*cos(angle)-z*sin(angle),cy+offset+(z*cos(angle)+x*sin(angle))*sz]);
 g.lineJoin='round';
 glow(404,318,396,303,'#ff5a2228');glow(406,473,285,100,'#fc420d25');
 const shine=linear(55,0,750,0,['#fd895200','#ffaa5a99','#ffb25b33','#ff97418a','#ffd59700']);
 function arc(front,k){
 const a=.16+k*.26;
 g.save();g.translate(400,315);g.rotate(k*.28-.15);
 g.beginPath();g.ellipse(0,0,365-k*28,140+k*45,0,front?0:Math.PI,front?Math.PI:tau);
 g.strokeStyle=linear(-360,0,360,0,['#f7b95818','#ffc4789c','#ffbb6130','#ffb64782','#ec842c10']);g.lineWidth=k===0?1.15:.7;g.stroke();
 let phi=(t*.29+k*2.2+a)%tau;
 if((sin(phi)>0)===front){let x=(365-k*28)*cos(phi),y=(140+k*45)*sin(phi);glow(x,y,20,20,'#ff7a16d9');glow(x,y,5,5,'#fff9cb','#ffad22aa');g.fillStyle='#fff4c8';g.beginPath();g.arc(x,y,2.65,0,tau);g.fill()}
 g.restore();
 }
 flecks.forEach(([x,y,r,a])=>{
 const f=Math.max(0,1-Math.hypot((x-400)/411,(y-295)/317)**3);
 g.globalAlpha=f*(.56+.38*sin(a+t*1.4));g.fillStyle='#ffca77';g.beginPath();g.arc(x+8*sin(t*.24+a),y+13*cos(t*.4+a),r,0,tau);g.fill();
 });
 g.globalAlpha=1;
 for(let k=-1;k<2;k++)arc(false,k);
 glow(400,532,228,26,'#0d020bd7','#12020900');
 const reflection=16*sin(t*.91+turn*2);
 function tray(h,top){
 const w=top?155:158,r=32;
 const rim=screen(square(w,r),h);
 let left=Math.min(...rim.map(p=>p[0])),right=800-left;
 const edge=linear(left,0,right,0,['#f1a65f','#59111a','#2c0711','#781c17','#f07726','#ffe59c','#902313','#490817','#2c0b11','#8f3030','#fec37e']);
 const glass=linear(left,0,right,0,['#faa25e','#822934','#47111d','#320d1a','#651520','#dc6241','#5c1425','#33101f','#3b0b1a','#7d1d20','#fa996a']);
 const metal=linear(left,0,right,0,['#fd9033','#ffe299','#ffab43','#e67925','#ffc264','#fffbd4','#ffbd5f','#ed6630','#ffb340','#fff897','#ff932c']);
 const depth=top?32:26;
 g.save();g.shadowColor='#ff8129';g.shadowBlur=top?12:19;
 poly(screen(square(w,r),h+depth),'#fe9819',metal,3.1);g.restore();
 sides(rim,depth,glass);
 poly(screen(square(w,r),h+depth-3),null,edge,1.5);
 poly(screen(square(w,r),h+depth-6),null,'#fe9c635e',1);
 poly(screen(square(w,r),h+5),null,'#fff2b090',1);
 const coat=linear(260+reflection,cy+h-100,535+reflection,cy+h+115,top?
 ['#a53b37','#5e1626','#360e1e','#661524','#380c16','#89282a']:['#d14423','#7a251f','#651222','#842319','#ff6827']);
 poly(rim,coat,metal,2.2);
 poly(screen(square(w-5,r-3),h),null,'#ffe8ad99',.9);
 poly(screen(square(w-10,r-6),h),null,'#ffcb8c2b',1);
 g.save();g.clip();
 glow(340+reflection,cy+h-98,185,80,'#ffa45359');
 if(!top){
 const inner=screen(square(w-27,r-7),h);
 g.shadowBlur=30;g.shadowColor='#ff9e1c';
 poly(inner,'#ffcd63',metal,9);
 poly(screen(square(w-16,r-5),h),null,'#ffe283',2.6);
 }else{
 g.fillStyle=linear(230+reflection,0,490+reflection,150,['#ffe9a500','#ffd78820','#ffab4800']);
 g.fillRect(175,cy+h-160,450,330);
 }
 g.restore();
 let p=rim.reduce((a,b)=>a[1]>b[1]?a:b);
 for(let [x,y] of [[p[0],p[1]+depth],[left+5,cy+h+depth+(rim.find(p=>p[0]===left)[1]-(cy+h))],[right,Math.max(...rim.filter(p=>p[0]===right).map(p=>p[1]))+depth]]){
 glow(x,y,42,14,'#ff8e2788');glow(x,y,12,4,'#fffcad');
 }
 }
 let gap=79+6*sin(t*1.1);
 tray(gap,false);tray(0,false);tray(-gap,true);
 function stamp(points){
 const q=screen(points,-gap-4,az-.71);
 g.save();g.shadowBlur=12;g.shadowColor='#200411';g.shadowOffsetY=8;poly(q,'#681912');g.restore();
 const gold=linear(280,0,513,0,['#a74b15','#ffdd8c','#ad5317','#ffc14c','#b26819','#ffcb72','#a5520f']);
 for(let d=13;d>0;d--)poly(q.map(([x,y])=>[x,y-d]),gold);
 const face=q.map(([x,y])=>[x,y-14]);
 poly(face,linear(344+reflection,cy-gap-65,460,cy-gap+55,['#fff8d9','#ffc362','#ffebac','#efa548','#ffdf87']),'#fff2b2',1.8)
 }
 stamp([[-94,64],[-94,-42],[-61,-76],[0,-12],[61,-76],[94,-42],[94,64],[56,64],[56,-16],[0,42],[-56,-16],[-56,64]]);
 stamp([[-34,-76],[0,-41],[34,-76]]);
 for(let k=-1;k<2;k++)arc(true,k);
 nodes.forEach((n,i)=>{
 n.style.translate=(sin(t*.75+i*2)*6)+'px '+(sin(t*1.18+2*i)*8)+'px';
 });
}
function animate(now){
 frame=0;
 if(!visible||document.hidden||dialog.open||(!run&&Math.abs(velocity)<.001))return;
 const dt=last?Math.min(.06,(now-last)*.001):.016;
 if(dt<.023){start();return}
 last=now;
 if(!grip){
 if(run)clock+=dt;
 turn+=velocity*dt;velocity*=Math.exp(-4.5*dt);
 }
 paint();start();
}
function start(){if(!frame)frame=requestAnimationFrame(animate)}
function refresh(){ $('motion').innerHTML=icon(run?'pause':'play');$('motion').setAttribute('aria-label',run?'Pause animation':'Play animation');if(!run)velocity=0;last=0;paint();start() }
$('motion').onclick=()=>{run=!run;refresh()};
reduce.addEventListener('change',()=>{run=!reduce.matches;refresh()});
canvas.onpointerdown=e=>{grip={x:e.clientX,y:e.clientY,t:e.timeStamp};velocity=0;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(!grip)return;
 const d=(e.clientX-grip.x)*6/canvas.clientWidth;
 turn+=d;elev=Math.min(.22,Math.max(-.19,elev-(e.clientY-grip.y)/canvas.clientHeight));
 velocity=run?Math.max(-3,Math.min(3,d*1000/Math.max(16,e.timeStamp-grip.t))):0;
 grip={x:e.clientX,y:e.clientY,t:e.timeStamp};paint()};
canvas.onlostpointercapture=()=>{grip=null;start()};
canvas.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn+=e.key==='ArrowLeft'?-.18:.18;paint()}};
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start()}).observe(canvas);
new ResizeObserver(resize).observe(canvas);
document.addEventListener('visibilitychange',start);dialog.addEventListener('close',start);
resize();refresh();
})();
