import test from 'node:test';
import assert from 'node:assert/strict';
import {N,mid,dt,ratio,Drum} from './web/wave.mjs';

function run(d,n){
  for(let i=0;i<n;i++)d.advance();
  return d;
}
test('zero displacement remains at rest and the mesh respects the Courant limit',()=>{
  assert.ok(ratio<1/Math.SQRT2);
  assert.ok(run(new Drum('flat'),100).u.every(z=>z===0));
});
test('opposed packets preserve both reflection symmetries',()=>{
  const {u}=run(new Drum(),40);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
    assert.ok(Math.abs(u[i+N*j]-u[N-1-i+N*j])<1e-10);
    assert.ok(Math.abs(u[i+N*j]-u[i+N*(N-1-j)])<1e-10);
  }
});
test('fixed walls reverse the reflected pulse while free walls preserve its sign',()=>{
  for(const edge of ['free','fixed']){
    const d=new Drum('flat',edge,0);
    for(let i=0;i<N*N;i++)d.u[i]=d.past[i]=Math.exp(-((i%N-16)**2)/20);
    run(d,64);
    assert.ok(d.u[mid*N+16]*(edge==='fixed'?-1:1)>.4);
  }
});
test('undamped standing mode tracks discrete dispersion for 10 seconds',()=>{
  const omega=2*Math.asin(Math.SQRT2*ratio*Math.sin(3*Math.PI/(2*N)));
  for(const edge of ['free','fixed']){
    const d=new Drum('standing',edge,0);
    const start=d.u.slice();
    run(d,2400);
    assert.ok(d.u.every((z,i)=>Math.abs(z-start[i]*Math.cos(omega*d.tick))<1e-9));
  }
});
test('damping suppresses the same mode',()=>{
  const d=run(new Drum('standing','fixed',3),960);
  assert.ok(Math.max(...d.u.map(Math.abs))<.025);
});
test('probe moves, edge strikes and bounded CSV retain exact timestamps and location',()=>{
  const d=new Drum('flat');
  d.probe(0,N-1);
  d.strike(0,N-1);
  d.advance();
  assert.ok(d.u[d.index]>0);
  assert.throws(()=>d.probe(N,0),RangeError);
  run(d,600);
  const [header,...rows]=d.csv().trim().split('\r\n');
  assert.equal(header.split(',').length,6);
  assert.equal(rows.length,481);
  for(const [i,row] of rows.entries()){
    const [time,x,y,z,b,edge]=row.split(',');
    assert.ok(Math.abs(time-(d.tick-480+i)*dt)<1e-7);
    assert.ok(Math.abs(x-.5/N)<1e-6&&Math.abs(y-1+.5/N)<1e-6);
    assert.ok(Math.abs(z-d.trace[i][1])<1e-7);
    assert.equal(+b,1);
    assert.equal(edge,'fixed');
  }
  d.probe(1,1);
  assert.equal(d.trace.length,1);
});

test('the surface raster and probe picking use the same projection',async t=>{
  const {renderer}=await import('./web/surface.mjs');
  const previous=globalThis.window;
  globalThis.window={devicePixelRatio:1};
  t.after(()=>{if(previous===undefined)delete globalThis.window;else globalThis.window=previous});
  let pixels;
  const noop=()=>{};
  const context={
    createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),
    putImageData:image=>{pixels=image.data},
    save:noop,restore:noop,beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop,
    arc:noop,fill:noop,fillText:noop
  };
  const scene=renderer({getContext:()=>context,clientWidth:600,clientHeight:400});
  const d=run(new Drum(),29);
  scene.draw(d,{top:true,mesh:false});
  assert.deepEqual(scene.project(mid+N*mid),[300,200]);
  assert.deepEqual(scene.project(mid),[300,15]);
  assert.equal(scene.pick(300,200),mid+N*mid);
  assert.equal(scene.pick(0,0),-1);
  assert.equal(scene.pick(300,15),mid);
  scene.draw(d,{angle:.5,tilt:.5,mesh:true});
  let colored=0;
  for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+3]===0)continue;
    const cell=scene.pick((i/4)%600,Math.floor(i/2400));
    assert.ok(cell>=0&&cell<N*N);
    if(Math.abs(pixels[i]-pixels[i+2])>65)colored++;
  }
  assert.ok(colored>7000);
});

test('preview stays within the displayed height range',()=>{
  const d=run(new Drum(),29);
  assert.ok(Math.max(...d.u.map(Math.abs))<12);
  assert.ok(Math.min(...d.u)<-4&&Math.max(...d.u)>4);
});
