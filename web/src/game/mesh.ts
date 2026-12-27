// Software triangle renderer. World axes are right, up, and toward the camera.
// Orthographic projection with no camera yaw. Keep a static depth buffer for the room.
export const width=960,height=640,scale=80;
const angle=32*Math.PI/180, s=Math.sin(angle),c=Math.cos(angle);
export const floorPoint=(u:number,v:number)=>({x:Math.round((u-480)/scale+5),z:Math.round((v-277)/(scale*s))});
type V=[number,number,number];
const ink=0xff291524;
export const corners=["Front","Top left","Bottom left","Bottom right","Top right"];
export function orbit(lock:number,[w,h]:number[]){
  const angle=lock?(2*lock-1)*Math.PI/4:0;
  const a=Math.cos(angle),b=Math.sin(angle),cx=(w-1)/2,cz=(h-1)/2;
  return {lock,a,b,cx,cz,
    span:lock?(w+h)*Math.SQRT1_2:w,
    map(x:number,z:number){
      return lock?{x:5+(x-cx)*a-(z-cz)*b,z:(x-cx)*b+(z-cz)*a}:{x,z};
    },
    tile(u:number,v:number){
      const x=(u-480)/scale,z=(v-277)/(scale*s);
      return lock?{x:Math.round(cx+x*a+z*b)||0,z:Math.round(cz-x*b+z*a)||0}:floorPoint(u,v);
    },
    step(x:number,z:number){
      const n=lock%4;
      return [[x,z],[z,-x],[-x,-z],[-z,x]][n];
    }
  };
}
export class Scene{
  orbit=orbit(0,[11,8]);
  image=new ImageData(width,height);
  rgb=new Uint32Array(this.image.data.buffer);
  depth=new Float32Array(width*height).fill(-Infinity);
  ids=new Int16Array(width*height).fill(-1);
  revealPlayer=false;
  id=-1;
  origin:V=[0,0,0];
  mattress=0;
  recline=1;
  factor=1;center=5;front=0;
  co=1;si=0;zoom=1;
  at(x:number,z:number,yaw=0,elevation=0){
    this.origin=[x,elevation,z];this.co=Math.cos(yaw);this.si=Math.sin(yaw);
  }
  project(x:number,y:number,z:number):V{
    x*=this.zoom;y*=this.zoom;z*=this.zoom;
    if(this.mattress){
      const scale=this.mattress===2?.8:1;
      const t=this.recline,a=t*Math.PI/2,k=1+(scale-1)*t;
      // Rotate around the hips while settling onto the mattress.
      const dy=(y-.83)*k;
      [x,y,z]=[x*k,.83+(.68+.44*scale-.83)*t+Math.cos(a)*dy+Math.sin(a)*z*k,
        ((this.mattress===2?1.46:1.96)-.83*scale)*t-Math.sin(a)*dy+Math.cos(a)*z*k];
    }
    y+=this.origin[1];
    let X=this.origin[0]+x*this.co+z*this.si,Z=this.origin[2]+z*this.co-x*this.si;
    if(this.orbit.lock){
      const {cx,cz,a,b}=this.orbit,dx=X-cx,dz=Z-cz;
      X=5+dx*a-dz*b;Z=dx*b+dz*a;
    }
    return [480+(X-this.center)*scale*this.factor,(277+((Z-this.front)*s-y*c)*scale)*this.factor,Z*c+y*s];
  }
  triangle(a:V,b:V,d:V,color:number){
    const ax=b[0]-a[0],ay=b[1]-a[1],bx=d[0]-a[0],by=d[1]-a[1];
    const det=ax*by-ay*bx;
    if(Math.abs(det)<.001)return;
    const x0=Math.max(0,Math.ceil(Math.min(a[0],b[0],d[0]))),x1=Math.min(width-1,Math.floor(Math.max(a[0],b[0],d[0])));
    const y0=Math.max(0,Math.ceil(Math.min(a[1],b[1],d[1]))),y1=Math.min(height-1,Math.floor(Math.max(a[1],b[1],d[1])));
    const az=b[2]-a[2],bz=d[2]-a[2];
    const nx=ay*bz-az*by,ny=az*bx-ax*bz;
    // Keep the cel bands fixed in world space as the camera zooms.
    const unit=scale*this.factor;
    const light=(det*.57+unit*(nx*.5-ny*.66))*Math.sign(det)/Math.hypot(det,nx*unit,ny*unit);
    const shade=light<(this.id===-2?-.04:.32), shine=light>.81;
    const red=color>>16,green=(color>>8)&255,blue=color&255;
    // Cool violet shadow, flat midtone, warm molded-plastic highlight.
    const fill=0xff000000 | (shade?red*.61:shine?red*.78+56:red)
      | ((shade?green*.59:shine?green*.8+50:green)<<8)
      | ((shade?blue*.76+9:shine?blue*.85+37:blue)<<16);
    for(let y=y0;y<=y1;y++){
      const dy=y-a[1];
      for(let x=x0,i=y*width+x0;x<=x1;x++,i++){
        const dx=x-a[0],u=(dx*by-dy*bx)/det,v=(dy*ax-dx*ay)/det;
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        const z=a[2]+az*u+bz*v;
        if(z>=this.depth[i]){
          this.depth[i]=z;this.rgb[i]=fill;this.ids[i]=this.id;
        }else if(this.revealPlayer&&this.id===-2&&this.ids[i]!==-1&&this.ids[i]!==-2&&((x+y)&2)===0){
          // Striped silhouette through furniture and wall fixtures. Keep the original depth and hit IDs.
          this.rgb[i]=0xffeaff75;
        }
      }
    }
  }
  quad(a:V,b:V,d:V,e:V,color:number){this.triangle(a,b,d,color);this.triangle(a,d,e,color);}
  // One world unit per placement tile. Compensate only the grout width
  // for the camera pitch so both sets of grid lines have equal weight.
  floorGrid(cols:number,rows:number,build:boolean,paint:(x:number,z:number)=>number){
    const {a,b}=this.orbit;
    // Keep grout from overwhelming the tile color in distant views.
    const halfGap=Math.min(build?1.25:1,Math.max(.5,scale*this.factor*s*.13))/(scale*this.factor*s);
    const dx=.5-halfGap*Math.hypot(b,a*s);
    const dz=.5-halfGap*Math.hypot(a,b*s);
    const plane=(x:number,z:number,w:number,d:number,y:number,color:number)=>{
      this.quad(this.project(x-w,y,z-d),this.project(x+w,y,z-d),
        this.project(x+w,y,z+d),this.project(x-w,y,z+d),color);
    };
    plane((cols-1)/2,(rows-1)/2,cols/2,rows/2,0,build?0x48375e:0x26203f);
    // Invert the viewport for all camera locks. Group subpixel tiles in overview.
    const corners=[[0,0],[width,0],[0,height],[width,height]].map(([x,y])=>
      this.orbit.tile((x-480)/this.factor+480+(this.center-5)*scale,y/this.factor+this.front*scale*s));
    const xs=corners.map(p=>p.x),zs=corners.map(p=>p.z);
    const step=cols>40?Math.max(1,Math.ceil(.1/this.factor)):1;
    const start=(v:number[])=>Math.max(0,Math.floor((Math.min(...v)-2)/step)*step);
    const endX=Math.min(cols,Math.max(...xs)+3),endZ=Math.min(rows,Math.max(...zs)+3);
    for(let z=start(zs);z<endZ;z+=step)for(let x=start(xs);x<endX;x+=step){
      const u=(Math.min(step,cols-x)-1)/2,v=(Math.min(step,rows-z)-1)/2;
      plane(x+u,z+v,Math.max(.05,dx+u),Math.max(.05,dz+v),.003,paint(x,z));
    }
  }
  box(x:number,y:number,z:number,w:number,h:number,l:number,color:number){
    const v:V[]=[];
    for(const j of [-1,1])for(const k of [-1,1])for(const i of [-1,1])
      v.push(this.project(x+i*w/2,y+j*h/2,z+k*l/2));
    for(const [a,b,d,e] of [[4,5,7,6],[2,3,7,6],[0,1,5,4],[0,2,6,4],[1,3,7,5],[0,1,3,2]])
      this.quad(v[a],v[b],v[d],v[e],color);
  }
  // Revolve a radius/height profile around the vertical axis.
  spin(x:number,y:number,z:number,profile:number[][],color:number,stretch=1,n=14){
    let last:V[]=[];
    for(const [r,h] of profile){
      const ring:V[]=[];
      for(let j=0;j<n;j++){
        const t=j*2*Math.PI/n;
        ring.push(this.project(x+r*Math.sin(t),y+h,z+r*stretch*Math.cos(t)));
      }
      if(last.length)for(let j=0;j<n;j++){
        const k=(j+1)%n;this.quad(last[j],last[k],ring[k],ring[j],color);
      }
      last=ring;
    }
  }
  ball(x:number,y:number,z:number,r:number,h:number,l:number,color:number){
    const rings=[];
    for(let i=-4;i<=4;i++)rings.push([r*Math.cos(i*Math.PI/8),h*Math.sin(i*Math.PI/8)]);
    this.spin(x,y,z,rings,color,l/r);
  }
  copy(other:Scene){this.orbit=other.orbit;this.center=other.center;this.front=other.front;this.factor=other.factor;this.rgb.set(other.rgb);this.depth.set(other.depth);this.ids.set(other.ids);}
  outline(){
    const d=this.depth, rgb=this.rgb;
    // One screen row spans more floor depth at low zoom. Allow the projected
    // slope plus the small step from grout to tile before drawing an edge.
    const floorSlope=c/(scale*this.factor*s);
    const edge=Math.max(.115,floorSlope+.012);
    const thick=Math.max(.29,floorSlope+.18);
    const heavy=Math.max(.55,floorSlope+.44);
    // Thicken major depth breaks on the far side, preserving faces and hit IDs.
    for(let j=width+1;j<d.length-width-1;j++){
      const z=d[j];
      if(z===-Infinity)continue;
      const left=d[j-1],right=d[j+1],up=d[j-width],down=d[j+width];
      if(z-Math.min(left,right,up,down)<=edge)continue;
      rgb[j]=ink;
      if(z-left>thick)rgb[j-1]=ink;
      if(z-right>thick)rgb[j+1]=ink;
      if(z-up>thick)rgb[j-width]=ink;
      if(z-down>thick)rgb[j+width]=ink;
      if(z-Math.min(left,right,up,down)>heavy){
        if(z-left>heavy)rgb[j+1]=ink;
        if(z-right>heavy)rgb[j-1]=ink;
        if(z-up>heavy)rgb[j+width]=ink;
        if(z-down>heavy)rgb[j-width]=ink;
      }
    }
  }
}
