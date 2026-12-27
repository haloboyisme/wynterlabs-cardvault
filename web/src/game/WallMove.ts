import type {Port} from "./solo";
import type {FinishSet} from "./Finishes";

export const faces=["front","left","right","bottom"];
export function wallId(index:number,i:number){
  return -(i<100?100:1000)*(index+1)-i;
}
export function wallSource(id:number,door?:Port,display?:Port):Port|undefined{
  if(id===-5)return display;
  if(id===-3)return door;
  if(id<=-1000&&id>-4500)return [faces[Math.floor(-id/1000)-1],-id%1000];
  if(id<=-100&&id>-500)return [faces[Math.floor(-id/100)-1],-id%100];
}
export const wideWindow=(id?:string)=>!!id&&/^(double|grand)-/.test(id);
export const windowStyle=(id:string)=>id.replace(/^(double|grand)-/,"");
export function wallContent(values:FinishSet,[wall,i]:Port){
  const decor=values["hang:"+(wall==="front"?"top":wall)+":"+i];
  if(decor||wall!=="front")return decor;
  const pane=values["pane:"+i];
  if(pane)return pane==="solid"?"":pane;
  if(values.manual==="yes"||values.windows==="solid")return "";
  if(i!==1&&i!==9&&!(i>=12&&i%4===0))return "";
  return (i>=12?"grand-":"double-")+(values.windows||"classic");
}
export function movePane(values:FinishSet,from:Port,to:Port){
  const next={...values};
  const key=([wall,i]:Port)=>wall==="front"?"pane:"+i:"hang:"+wall+":"+i;
  if(from[0]==="front")next[key(from)]="solid";
  else delete next[key(from)];
  next[key(to)]=wallContent(values,from);
  return next;
}

// Work in room coordinates so a camera turn never changes the saved wall.
export function snapWall(x:number,z:number,[w,h]:number[],radius=0):Port{
  const distances=[z,x,w-1-x,h-1-z];
  const side=faces[distances.indexOf(Math.min(...distances))];
  const horizontal=side==="front"||side==="bottom";
  const n=Math.round(horizontal?x:z);
  return [side,Math.max(radius,Math.min((horizontal?w:h)-1-radius,n))];
}

// Inverse floor projection lies beyond the wall for points above its base.
// Clip the ray to the room before snapping to avoid drift in corner views.
export function projectWall({x,z}:{x:number;z:number},dx:number,dz:number,bounds:number[],radius=0){
  const [w,h]=bounds;
  const enter=(p:number,d:number,n:number)=>Math.abs(d)<1e-6?0:Math.min(-p/d,(n-1-p)/d);
  const t=Math.max(0,enter(x,dx,w),enter(z,dz,h));
  return snapWall(x+t*dx,z+t*dz,bounds,radius);
}
