import type {Port} from "./solo";
import type {FinishSet} from "./Finishes";

export const faces=["front","left","right","bottom"];
export function wallSource(id:number,door?:Port):Port|undefined{
  if(id===-3)return door;
  if(id<=-100&&id>-500)return [faces[Math.floor(-id/100)-1],-id%100];
}
export function wallContent(values:FinishSet,[wall,i]:Port){
  const decor=values["hang:"+(wall==="front"?"top":wall)+":"+i];
  if(decor||wall!=="front")return decor;
  const pane=values["pane:"+i];
  if(pane)return pane==="solid"?"":pane;
  if(values.manual==="yes"||values.windows==="solid")return "";
  return i===1||i===9||i>=12&&i%4===0?values.windows||"city":"";
}
export function movePane(values:FinishSet,from:Port,to:Port){
  const next={...values};
  const key=([wall,i]:Port)=>wall==="front"?"pane:"+i:"hang:"+wall+":"+i;
  if(from[0]==="front")next[key(from)]="solid";
  else delete next[key(from)];
  next[key(to)]=wallContent(values,from);
  return next;
}
