import {level,total,needed,threshold} from "./Skills";
import {useEffect,useMemo,useRef,useState} from "react";
import {garden,landing,legacy,sizes,type Solo,type TaskFn,type Port} from "./solo";
import {cells,route,type Piece} from "./world";

type Props={solo:Solo;layout:Piece[];task:TaskFn};
export function clearPath(items:Piece[],port:Port,bounds:number[]){
  return route(items,{x:5,z:5},landing(port,bounds[0]),bounds).length>0;
}
export function doorAccess(items:Piece[],bounds:number[]){
    // Flood once per wing instead of finding a separate route for every wall slot.
    const [w,h]=bounds,seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
    for(const p of items.flatMap(cells))seen[p.x+w*p.z]=2;
    queue[0]=5+5*w;seen[queue[0]]=1;
    for(let head=0,tail=1;head<tail;head++){
      const i=queue[head];
      for(const j of [i-w,i+w,i%w?i-1:-1,i%w<w-1?i+1:-1]){
        if(seen[j]===0){seen[j]=1;queue[tail++]=j;}
      }
    }
    return (port:Port)=>{
      const {x,z}=landing(port,w,h);
      return seen[x+w*z]===1;
    };
}
function MapView({items,size,port,expanded=size}:{items:Piece[];size:number[];port?:Port;expanded?:number[]}){
  const [w,h]=expanded,exit=port&&landing(port,w);
  return <svg className="floor-map" viewBox={[-.3,-.3,w+.6,h+.6].join(" ")} aria-label="Floor plan with furniture and entrance">
    <rect width={w} height={h} fill="#216463" stroke="#76ffdb" strokeWidth=".15" strokeDasharray=".45 .2"/>
    <rect width={size[0]} height={size[1]} fill="#463b70" stroke="#bfafff" strokeWidth=".1"/>
    {items.flatMap(cells).map((p,i)=><rect key={i} x={p.x} y={p.z} width="1" height="1" rx=".17" fill="#dfd4ff"/>)}
    <circle cx="5.5" cy="5.5" r=".5" fill="#ffc65b"/>
    {exit&&<circle cx={exit.x+.5} cy={exit.z+.5} r=".59" fill="#ff759f"/>}
  </svg>;
}
export function canExpand(s:Solo){
  const r=s.room;
  return r.size<sizes.length&&r.rank>r.size&&r.done.length>=Math.min(2,r.size)&&
    (r.size===1||!!s.other)&&level(total(s))>=needed(s);
}

function FloorPreview({solo:s,layout,task,cancel,busy=false}:Props&{cancel:()=>void;busy?:boolean}){
  const a=sizes[s.room.size-1],b=sizes[s.room.size];
  if(!canExpand(s))return null;
  return <>
    <MapView items={layout} size={a} expanded={b} port={s.ports?.[s.here]??s.room.entry??legacy(layout)}/>
    <p>{a.join(" × ")} → {b.join(" × ")} tiles · Free. Mint marks new space. Furniture stays in place.</p>
    {s.room.size>=3&&<p>Furniture capacity increases to {32+16*(s.room.size-2)}. Use Find me to return to your character.</p>}
    <button className="quest-primary" disabled={busy} onClick={()=>task("expand")}>{busy?"Expanding…":"Expand floor"}</button>
    <button disabled={busy} onClick={cancel}>Cancel</button>
  </>;
}

export function ExpansionDialog({solo,layout,task,busy,close,notice}:Props&{busy:boolean;close:()=>void;notice:string}){
  const ref=useRef<HTMLDialogElement>(null);
  const [failed,fail]=useState(false);
  useEffect(()=>{
    const el=ref.current!;
    el.showModal?.();
    return ()=>el.close?.();
  },[]);
  return <dialog className="orbit-os room-expansion" aria-labelledby="expand-title" ref={ref}
    open={!HTMLDialogElement.prototype.showModal} onCancel={e=>{e.preventDefault();if(!busy)close();}}>
    <h2 id="expand-title">Expand your {solo.here==="shop"?"card shop":"greenhouse"}?</h2>
    <strong>+25 Building XP</strong>
    <FloorPreview solo={solo} layout={layout} busy={busy} cancel={close} task={async()=>{
      fail(false);
      const ok=await task("expand");
      if(ok)close();else fail(true);
      return ok;
    }}/>
    {failed&&<p role="alert">{notice}</p>}
  </dialog>;
}

export function Expansion({solo:s,layout,task}:Props){
  const ref=useRef<HTMLDetailsElement>(null),b=sizes[s.room.size];
  const required=needed(s),xp=total(s),eligible=canExpand(s);
  if(!b)return null;
  return <section className="growth-goal">
    <strong>Expand to {b.join(" × ")} · 25 Building XP</strong>
    {level(xp)<required&&<><p>Reach level {required} · {threshold(required)-xp} XP left</p>
    <small>Try Games → Play for XP or open Skills for more ways to level up.</small></>}
    {eligible&&<details ref={ref}><summary>Preview larger floor</summary>
      <FloorPreview solo={s} layout={layout} task={task} cancel={()=>{ref.current!.open=false;}}/>
    </details>}
  </section>;
}
export function Planner({solo:s,layout,task}:Props){
  const [kind,set]=useState("");
  const [ports,change]=useState<Record<string,Port>>(()=>s.ports??{shop:s.room.entry??legacy(layout),garden:legacy(garden)});
  const wings=useMemo(()=>["shop","garden"].map(name=>{
    const here=name===s.here,items=here?layout:s.other?.layout??garden;
    const bounds=sizes[(here?s.room.size:s.other?.room.size??1)-1];
    const port=ports[name], [wall,n]=port;
    const display=(here?s.room:s.other?.room)?.showcase??["front",5];
    const reachable=doorAccess(items,bounds);
    const valid=Array.from({length:bounds[wall==="front"||wall==="bottom"?0:1]},(_,i)=>(wall!==display[0]||Math.abs(i-display[1])>2)&&reachable([wall,i]));
    return {name,items,bounds,port,wall,n,valid};
  }),[s,layout,ports]);
  useEffect(()=>{if(!kind)change(s.ports??{shop:s.room.entry??legacy(layout),garden:legacy(garden)});},[kind,s,layout]);
  if(!kind)return s.other?<button onClick={()=>{if(s.ports)change(s.ports);set(s.link);}}>Move connection</button>:<>
    <p>New room · One free greenhouse permit</p>
    <button onClick={()=>set("door")}>Add doorway</button><button onClick={()=>set("stairs")}>Add stairs</button></>;
  return <section><h3>{kind==="door"?"Doorway":"Stairs"} · Free</h3>
    <small>Keep a path between gold and pink. Blocked positions are disabled.</small>
    {wings.map(({name,items,bounds,port,wall,n,valid})=><div key={name}>
      <strong>{name==="shop"?"Card shop":"Greenhouse"}</strong>
      <MapView items={items} size={bounds} port={port}/>
      <label>{name} wall<select value={wall} onChange={e=>change({...ports,[name]:[e.target.value,0]})}>
        {["front","left","right","bottom"].map(k=><option key={k}>{k}</option>)}</select></label>
      <label>{name} position<select value={n} onChange={e=>change({...ports,[name]:[wall,+e.target.value]})}>
        {valid.map((v,i)=><option key={i} value={i} disabled={!v}>{i+1}{v?"":" · blocked"}</option>)}</select></label>
    </div>)}
    <button disabled={wings.some(w=>!w.valid[w.n])} onClick={async()=>{
      if(await task(s.other?"relocate":"link",[kind,...ports.shop,...ports.garden].join(":")))set("");
    }}>Confirm connection</button><button onClick={()=>set("")}>Cancel</button>
  </section>;
}
