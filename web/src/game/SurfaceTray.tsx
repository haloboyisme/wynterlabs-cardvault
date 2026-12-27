import {useRef,useState} from "react";
import catalog from "./finishes.json";
import type {FinishSet} from "./Finishes";

export const targets=["floor","front","left","right","bottom"] as const;
type Target=typeof targets[number];
type Swatch={name:string;floor?:string;wall?:string;colors:string[]};
const swatches:Swatch[]=[
  {name:"Neon arcade",floor:"volt",wall:"neon",colors:["433578","262151","54ffe7"]},
  ...Object.entries(catalog.floor).map(([floor,[name,...colors]])=>({floor,name,colors})),
  ...Object.entries(catalog.wall).map(([wall,[name,...colors]])=>({wall,name,colors}))
];
export function coat(old:FinishSet,item:Swatch,target:Target,cols:number){
  const next={...old};
  if(target==="floor"&&item.floor)next.floor=item.floor;
  else if(target==="front"&&item.wall){
    for(let i=0;i<cols;i++)next["panel:"+i]=item.wall;
  }else if(target!=="floor"&&item.wall)next[target]=item.wall;
  else return;
  return next;
}
export function SurfaceTray({targetAt,apply,advanced,disabled}:{targetAt:(x:number,y:number)=>Target|undefined;apply:(item:Swatch,target:Target)=>Promise<boolean>;advanced:()=>void;disabled:boolean}){
  const start=useRef<{x:number;y:number;id:number}|null>(null);
  const [active,pick]=useState<Swatch>(),[ghost,move]=useState<{x:number;y:number}>(),[message,say]=useState("");
  const label=(i:Swatch)=>i.floor&&i.wall?"Both":i.floor?"Floor":"Wall";
  const valid=(i:Swatch,t:Target)=>t==="floor"?i.floor:i.wall;
  async function drop(i:Swatch,t?:Target){
    if(!t||!valid(i,t)){say("Choose "+(label(i)==="Both"?"a wall or floor":label(i).toLowerCase()+" space")+".");return;}
    say(await apply(i,t)?i.name+" applied · "+t:"Could not save this finish.");
  }
  return <details className="surface-stock"><summary>Floors &amp; walls</summary>
    <p>Drag a finish onto the room or tap it and choose a surface. Painted tiles stay in place.</p>
    {disabled&&<small>Finish the current edit first.</small>}
    <fieldset disabled={disabled}>
      <div className="paint-chips">{swatches.map(i=><button key={i.name} aria-pressed={active===i} onClick={()=>pick(i)}
        onPointerDown={e=>{
          if(e.button!==0||e.isPrimary===false)return;
          start.current={x:e.clientX,y:e.clientY,id:e.pointerId};
          e.currentTarget.setPointerCapture?.(e.pointerId);pick(i);say("");
        }}
        onPointerMove={e=>{
          const a=start.current;
          if(a&&a.id===e.pointerId&&Math.hypot(a.x-e.clientX,a.y-e.clientY)>5)move({x:e.clientX,y:e.clientY});
        }}
        onPointerUp={e=>{
          const a=start.current;start.current=null;move(undefined);
          if(a&&a.id===e.pointerId&&Math.hypot(a.x-e.clientX,a.y-e.clientY)>5)void drop(i,targetAt(e.clientX,e.clientY));
        }}
        onPointerCancel={()=>{start.current=null;move(undefined);}}>
        <span style={{background:i.floor?
          `repeating-conic-gradient(#${i.colors[0]} 0 25%,#${i.colors[1]} 0 50%) 0 0 / 24px 18px`:
          `linear-gradient(#${i.colors[0]} 62%,#${i.colors[2]} 62% 70%,#${i.colors[1]} 70%)`}}/>{i.name}<small>{label(i)}</small>
      </button>)}</div>
      {active&&targets.filter(t=>valid(active,t)).map(t=><button key={t} onClick={()=>drop(active,t)}>Apply to {t}{t==="floor"?"":" wall"}</button>)}
      <p role="status">{message}</p>
      <button onClick={advanced}>Advanced design</button>
    </fieldset>
    {ghost&&active&&<span className="paint-ghost" style={{left:ghost.x,top:ghost.y,borderColor:"#"+active.colors[2]}}>{active.name} · {targetAt(ghost.x,ghost.y)??"Drag to room"}</span>}
  </details>;
}
