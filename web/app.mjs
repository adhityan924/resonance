import {Drum,N,dt} from './wave.mjs';
import {renderer} from './surface.mjs';

const $=id=>document.getElementById(id);
const surface=$('surface'), scene=renderer(surface);
const home={angle:.5,tilt:.50};
const camera={...home,top:false,mesh:true};
const front=$('front');
let impulse;
let preset='pair',edge='fixed',tool='strike',drum=new Drum(),frame,last,carry=0,drag;
for(let i=0;i<29;i++)drum.advance();

function trace(){
  const canvas=$('trace'),c=canvas.getContext('2d');
  const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,2);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);c.scale(dpr,dpr);
  const rows=drum.trace,start=rows[0][0],span=Math.max(.1,drum.tick*dt-start);
  const bound=Math.max(1,Math.ceil(Math.max(...rows.map(r=>Math.abs(r[1])))));
  const x=t=>44+(w-64)*(t-start)/span,y=z=>(h-20)/2-(h-38)*z/(2*bound);
  c.font='11px Geist, sans-serif';c.fillStyle='#55657d';c.textAlign='right';
  for(const n of [bound,0,-bound]){
    c.fillText(n,35,y(n)+4);
    c.fillStyle=n?'#e6ebf3':'#bcc9dd';c.fillRect(44,y(n),w-64,1);c.fillStyle='#55657d';
  }
  const steps=w<500?3:6;
  c.textAlign='center';
  for(let i=0;i<=steps;i++){
    const t=start+span*i/steps;
    c.fillText(t.toFixed(2)+' s',x(t),h-2);
  }
  c.beginPath();
  for(const [t,z] of rows)c.lineTo(x(t),y(z));
  c.strokeStyle='#2859db';c.lineWidth=2;c.lineJoin='round';c.stroke();
  c.fillStyle='#2354cf';c.beginPath();c.arc(x(drum.tick*dt),y(drum.u[drum.index]),3.5,0,Math.PI*2);c.fill();
}

function draw(){
  scene.draw(drum,camera);
  if(impulse!==undefined)placeFront();
  const x=(drum.index%N+.5)/N,y=(Math.floor(drum.index/N)+.5)/N;
  $('coords').textContent='x '+x.toFixed(3)+' m  ·  y '+y.toFixed(3)+' m';
  $('clock').textContent=(drum.tick*dt).toFixed(3);
  const value=drum.u[drum.index];
  $('value').textContent=(Math.abs(value)<.0005?0:value).toFixed(3)+' mm';
  trace();
}

function animate(now){
  carry+=Math.max(0,Math.min(100,now-last))*.001*Number($('rate').value);
  last=now;
  if(carry>=dt){
    while(carry>=dt){drum.advance();carry-=dt}
    draw();
  }
  frame=requestAnimationFrame(animate);
}
function play(active){
  cancelAnimationFrame(frame);frame=null;
  $('play').lastChild.textContent=active?'Pause':'Play';
  $('play').querySelector('path').setAttribute('d',active?'M5 4h5v16H5ZM14 4h5v16h-5Z':'M6 4v16l14-8Z');
  if(!active)return;
  last=performance.now();frame=requestAnimationFrame(animate);
}
function reset(){
  play(false);carry=0;
  clearFront();
  drum=new Drum(preset,edge,+$('loss').value);
  draw();
}
function placeFront(){
  const [x,y]=scene.project(impulse);
  const slope=camera.top?1:Math.sin(camera.tilt);
  front.style.transform='translate('+x+'px,'+y+'px) scaleY('+slope+')';
}
function clearFront(){
  impulse=undefined;
  for(const a of front.getAnimations({subtree:true}))a.cancel();
}
function strike(index){
  drum.strike(index%N,Math.floor(index/N));
  clearFront();
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    impulse=index;
    placeFront();
    for(const [i,ring] of [...front.children].entries()){
      const animation=ring.animate([
        {transform:'scale(.06)',opacity:1},
        {transform:'scale(1)',opacity:0}
      ],{duration:570,delay:i*90,easing:'cubic-bezier(.17,.72,.5,1)'});
      if(i===2)animation.onfinish=()=>{impulse=undefined};
    }
  }
  play(true);
}
function hint(){
  $('hint').textContent=(camera.top?'':'Drag to rotate · ')+(tool==='strike'?'Tap to strike':'Tap to move P');
}
function controls(id,apply){
  const buttons=$(id).children;
  for(const button of buttons)button.onclick=()=>{
    for(const other of buttons)other.setAttribute('aria-pressed',other===button);
    apply(button.value,button.textContent);
  };
}
controls('presets',(value,label)=>{preset=value;$('title').textContent=label;reset()});
controls('edge',value=>{if(edge!==value){edge=value;reset()}});
controls('view',value=>{camera.top=value==='top';hint();draw()});
controls('tool',value=>{tool=value;hint()});
$('loss').oninput=e=>{
  drum.damping=+e.target.value;
  $('lossValue').textContent=drum.damping.toFixed(1)+' s⁻¹';
};
$('mesh').onchange=e=>{camera.mesh=e.target.checked;draw()};
$('home').onclick=()=>{Object.assign(camera,home);draw()};
$('play').onclick=()=>play(!frame);
$('restart').onclick=reset;
$('step').onclick=()=>{play(false);carry=0;drum.advance();draw()};
$('strike').onclick=()=>strike(drum.index);
$('method').onclick=()=>{play(false);$('notes').showModal()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)play(false)});
$('export').onclick=()=>{
  play(false);
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([drum.csv()],{type:'text/csv'}));
  a.download='resonance-'+preset+'-'+drum.tick+'.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1500);
};

function orient(angle,tilt){
  camera.angle=angle;camera.tilt=Math.max(.28,Math.min(1.22,tilt));
  scene.draw(drum,camera);
  if(impulse!==undefined)placeFront();
}
surface.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  surface.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,angle:camera.angle,tilt:camera.tilt,id:e.pointerId};
};
surface.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<5)return;
  drag.moved=true;
  if(!camera.top)orient(drag.angle+dx*.009,drag.tilt+dy*.007);
};
surface.onlostpointercapture=()=>{drag=null};
surface.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId||drag.moved)return;
  const index=scene.pick(e.offsetX,e.offsetY);
  if(index<0)return;
  if(tool==='strike')strike(index);
  else{drum.probe(index%N,Math.floor(index/N));draw()}
};
surface.onkeydown=e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  const arrows={ArrowLeft:-1,ArrowRight:1,ArrowUp:-N,ArrowDown:N};
  if(Object.hasOwn(arrows,e.key)){
    const next=drum.index+arrows[e.key];
    if(next>=0&&next<N*N&&Math.abs(next%N-drum.index%N)<=1){
      drum.probe(next%N,Math.floor(next/N));draw();
    }
  }else if(e.key==='Enter'&&!e.repeat)strike(drum.index);
  else if(e.key==='Home')$('home').click();
  else if(!camera.top&&/^[adws]$/i.test(e.key)){
    const key=e.key.toLowerCase();
    orient(camera.angle+.1*((key==='d')-(key==='a')),camera.tilt+.08*((key==='w')-(key==='s')));
  }else return;
  e.preventDefault();
};
new ResizeObserver(draw).observe(surface);
document.fonts.ready.then(draw);
draw();
