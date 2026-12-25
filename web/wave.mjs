export const N=97, dt=1/240, speed=1.25, ratio=speed*dt*N;
export const mid=(N-1)/2;
const cells=N*N;

export function initial(x,y,mode,edge){
  const r=(a,b)=>Math.hypot(x-a,y-b);
  if(mode==='flat')return 0;
  if(mode==='pulse')return 10*Math.exp(-170*r(.5,.5)**2);
  if(mode==='standing'){
    const f=edge==='fixed'?Math.sin:Math.cos;
    return 7*f(3*Math.PI*x)*f(3*Math.PI*y);
  }
  const packet=d=>11*Math.cos(43*d)*Math.exp(-25*d*d);
  return packet(r(.29,.5))+packet(r(.71,.5));
}

export class Drum{
  constructor(mode='pair',edge='fixed',damping=1){
    this.edge=edge;
    this.damping=damping;
    this.tick=0;
    this.u=new Float64Array(cells);
    this.past=new Float64Array(cells);
    for(let i=0;i<cells;i++)
      this.u[i]=initial((i%N+.5)/N,(Math.floor(i/N)+.5)/N,mode,edge);
    this.advance(true);
    this.probe(mid,mid);
  }

  probe(x,y){
    if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>=N||y<0||y>=N)throw RangeError('Probe outside grid');
    this.index=x+N*y;
    this.trace=[];
    this.record();
  }

  record(){
    this.trace.push([this.tick*dt,this.u[this.index],this.damping]);
    if(this.trace.length>1+2/dt)this.trace.shift();
  }

  strike(x,y){
    for(let j=0;j<N;j++)for(let i=0;i<N;i++)
      this.past[j*N+i]-=dt*160*Math.exp(-((x-i)**2+(y-j)**2)/32);
  }

  advance(initialize=false){
    const {u,past}=this;
    const wall=this.edge==='fixed'?-1:1;
    const q=this.damping*dt/2, r2=ratio**2;
    for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
      const ghost=wall*u[k];
      const lap=(i?u[k-1]:ghost)+(i<N-1?u[k+1]:ghost)
        +(j?u[k-N]:ghost)+(j<N-1?u[k+N]:ghost)-4*u[k];
      past[k]=initialize?u[k]+.5*r2*lap:(2*u[k]-(1-q)*past[k]+r2*lap)/(1+q);
    }
    if(initialize)return;
    this.past=u;
    this.u=past;
    this.tick++;
    this.record();
  }

  csv(){
    const x=(this.index%N+.5)/N,y=(Math.floor(this.index/N)+.5)/N;
    const rows=this.trace.map(([t,z,b])=>[t.toFixed(7),x.toFixed(6),y.toFixed(6),z.toFixed(7),b,this.edge].join(','));
    return ['time_s,x_m,y_m,displacement_mm,damping_per_s,edge',...rows].join('\r\n')+'\r\n';
  }
}
