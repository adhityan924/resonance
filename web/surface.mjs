import {N} from './wave.mjs';

const stops=[[32,28,108],[54,61,196],[50,141,242],[115,215,247],[222,237,246],[255,199,123],[255,126,61],[236,63,57],[151,19,61]];
const palette=Array.from({length:1025},(_,i)=>{
  const a=Math.min(7,i>>7), t=i/128-a;
  return stops[a].map((c,j)=>c+(stops[a+1][j]-c)*t);
});
const limit=(v,m)=>Math.min(m,Math.max(0,v));

export function renderer(canvas){
  const ctx=canvas.getContext('2d');
  const X=new Float32Array(N*N),Y=X.slice(),Z=X.slice(),light=X.slice();
  let image,depth,cells,w,h,scale;

  function resize(){
    scale=Math.min(1.5,window.devicePixelRatio);
    const width=Math.round(canvas.clientWidth*scale),height=Math.round(canvas.clientHeight*scale);
    if(width===w&&height===h)return;
    canvas.width=w=width;
    canvas.height=h=height;
    image=ctx.createImageData(w,h);
    depth=new Float32Array(w*h);
    cells=new Int16Array(w*h);
  }

  // Barycentric interpolation uses the same visible triangle for shading and pointer hits.
  function triangle(a,b,c,u,mesh){
    const x=X[a],y=Y[a],dx=X[b]-x,dy=Y[b]-y,ex=X[c]-x,ey=Y[c]-y;
    const det=dx*ey-dy*ex;
    if(!det)return;
    const left=Math.max(0,Math.ceil(Math.min(x,X[b],X[c])));
    const right=Math.min(w-1,Math.max(x,X[b],X[c]));
    const top=Math.max(0,Math.ceil(Math.min(y,Y[b],Y[c])));
    const bottom=Math.min(h-1,Math.max(y,Y[b],Y[c]));
    const pixels=image.data;
    for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
      const s=((i-x)*ey-(j-y)*ex)/det,t=((j-y)*dx-(i-x)*dy)/det;
      if(s<0||t<0||s+t>1)continue;
      const k=j*w+i,r=1-s-t,z=r*Z[a]+s*Z[b]+t*Z[c];
      if(z<depth[k])continue;
      depth[k]=z;
      const v=r*u[a]+s*u[b]+t*u[c];
      const color=palette[limit(Math.round(512+v*128),1024)];
      const px=a%N+s*(b-a),py=Math.floor(a/N)+t*(c-a)/N;
      cells[k]=Math.round(py)*N+Math.round(px);
      let shade=r*light[a]+s*light[b]+t*light[c];
      if(mesh){
        const near=Math.min(Math.abs(px-4*Math.round(px/4)),Math.abs(py-4*Math.round(py/4)));
        shade*=.69+.31*Math.min(1,near*6);
      }
      const o=k*4;
      pixels[o]=color[0]*shade;
      pixels[o+1]=color[1]*shade;
      pixels[o+2]=color[2]*shade;
      pixels[o+3]=255;
    }
  }

  function draw(d,{angle,tilt,top,mesh}){
    resize();
    if(!w||!h)return;
    const {u,index}=d;
    const cos=Math.cos(top?0:angle),sin=Math.sin(top?0:angle);
    const rise=top?1:Math.sin(tilt),up=top?0:Math.cos(tilt);
    const span=Math.abs(cos)+Math.abs(sin);
    const size=Math.min((w-24*scale)/span,(h-30*scale)/(span*rise+.18*up));
    image.data.fill(0);
    depth.fill(-Infinity);
    cells.fill(-1);
    for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
      const x=i/(N-1)-.5,y=j/(N-1)-.5;
      const forward=x*sin+y*cos,height=Math.max(-.24,Math.min(.24,u[k]*.02));
      X[k]=w/2+size*(x*cos-y*sin);
      Y[k]=h/2+size*(forward*rise-height*up);
      Z[k]=forward*up+height*rise;
      const a=(u[i?k-1:k]-u[i<N-1?k+1:k])*.96;
      const b=(u[j?k-N:k]-u[j<N-1?k+N:k])*.96;
      const diffuse=(.78-.38*a-.5*b)/Math.sqrt(1+a*a+b*b);
      light[k]=top?1:.78+.31*diffuse;
    }
    for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){
      const k=j*N+i;
      triangle(k,k+1,k+N,u,mesh);
      triangle(k+1+N,k+N,k+1,u,mesh);
    }
    ctx.putImageData(image,0,0);
    const x=X[index],y=Y[index];
    ctx.save();
    ctx.lineWidth=2*scale;
    ctx.strokeStyle='#162340';ctx.fillStyle='white';
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-24*scale);ctx.stroke();
    ctx.beginPath();ctx.arc(x,y,5*scale,0,Math.PI*2);ctx.fill();ctx.stroke();
    const labelY=Math.max(12*scale,y-30*scale);
    ctx.fillStyle='#162340';
    ctx.beginPath();ctx.arc(x,labelY,10*scale,0,Math.PI*2);ctx.fill();
    ctx.font='650 '+11*scale+'px Geist, sans-serif';ctx.textAlign='center';
    ctx.fillStyle='white';ctx.fillText('P',x,labelY+4*scale);
    ctx.restore();
  }

  function pick(x,y){
    const i=Math.floor(x*scale),j=Math.floor(y*scale);
    return i<0||i>=w||j<0||j>=h?-1:cells[i+j*w];
  }
  const project=index=>[X[index]/scale,Y[index]/scale];
  return {draw,pick,project};
}
