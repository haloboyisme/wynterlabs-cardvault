import {free,type Piece,type Point} from "./world";
import type {Solo} from "./solo";

export function customer(s:Solo,now=Date.now()){
  const count=s.arcade?.guests??0;
  if(s.here!=="shop"||count>=3&&s.arcade?.regularDay===new Date(now).toISOString().slice(0,10))return;
  const index=count<3?count:Math.floor(now/86400000)%3;
  const [name,hair,dye,color,hat,skin]=[
    ["Pax","spikes","sea","sky","cap","chestnut"],
    ["Ivy","buns","copper","mint","none","honey"],
    ["Nova","bob","orchid","night","ears","rose"]
  ][index];
  return {name,look:{hair,dye,color,hat,skin,top:"varsity",legs:"cargo",shoes:"cream",eyes:"jade"}};
}

// Visitors browse a short, unobstructed aisle and never own a placement slot.
export function aisle(layout:Piece[],entry:Point){
  for(const z of [3,4,2,6,1,5]){
    for(const x of [6,2,4,1,7]){
      const path=[0,1,2].map(d=>({x:x+d,z}));
      if(path.every(p=>free(layout,p.x,p.z)&&!(p.x===5&&z===5)&&!(p.x===entry.x&&z===entry.z)))
        return path;
    }
  }
  return [];
}
export function browseAt(path:Point[],now:number){
  const t=now/1000%8,step=t<4?Math.min(t,2):Math.max(0,6-t);
  return {x:path[0].x+step,z:path[0].z,yaw:t<2?Math.PI/2:t>=4&&t<6?-Math.PI/2:0,
    phase:t<2||t>=4&&t<6?Math.sin(t*Math.PI*3):0};
}
