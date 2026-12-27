import type {Local} from "./solo";
import {approaches,nearestRoute,type Piece,type Point} from "./world";

export const projectNames:Record<string,string>={nook:"Reading nook",gallery:"Mini gallery"};
export const titles:Record<string,string>={nook:"Moon reader",gallery:"Gallery curator"};

// Derive progress from the same saved facts as the room. Switching projects never
// clears a display, a placed piece, or a partially curated exhibition.
export function objective(room:Local,layout:Piece[],filled:number){
  const reading=room.project==="nook";
  const needed=reading?["books","chair","lamp"]:["desk","case","lamp"];
  const missing=needed.filter(kind=>!layout.some(p=>p.kind===kind||kind==="chair"&&p.kind==="stool"));
  const steps=[
    {key:"window",label:"Choose a window print",ready:!!room.sample||filled>0,target:""},
    {key:"build",label:"Furnish the room",ready:!missing.length,target:""},
    {key:"light",label:"Light the room",ready:room.light,target:"lamp"},
    reading?{key:"read",label:"Take a seat",ready:room.seated,target:"chair"}:
      {key:"curate",label:"Pick three prints",ready:room.cards.length===3,target:"desk"},
    reading?{key:"clue",label:"Solve the bookmark clue",ready:false,target:"books"}:
      {key:"feature",label:"Choose your centerpiece",ready:false,target:"case"}
  ];
  const done=room.done.includes(room.project);
  const next=steps.find(step=>!step.ready)!;
  const count=done?steps.length:steps.filter(step=>step.ready).length;
  return {steps,next,done,missing,count,target:room.project&&!done?next.target:""};
}

export function seatPath(layout:Piece[],start:Point,item:Piece,bounds:number[]){
  return nearestRoute(layout,start,approaches(item),bounds);
}

export function readingSeat(layout:Piece[],start:Point,bounds:number[]){
  return layout.find(p=>(p.kind==="chair"||p.kind==="stool")&&seatPath(layout,start,p,bounds)!==undefined);
}

export const prints:Record<string,string>={moon:"☾ Moon hare",sun:"☀ Solar flare",leaf:"♣ Fern spirit",ice:"◆ Frost gem",rain:"☁ Cloud skater"};
