import {useState} from "react";
import catalog from "./finishes.json";

export type FinishSet=Partial<Record<keyof typeof catalog,string>>;
const groups=Object.keys(catalog) as (keyof FinishSet)[];
export function material(group:keyof FinishSet,id?:string){
  if(!id||!Object.hasOwn(catalog[group],id))return;
  const row=(catalog[group] as Record<string,string[]>)[id];
  return {colors:row.slice(1,group==="floor"?5:4).map(c=>parseInt(c,16)),pattern:row[group==="floor"?5:4]};
}

export function Finishes({value,change,cancel,save,busy}:{value:FinishSet;change:(s:FinishSet)=>void;cancel:()=>void;save:()=>void;busy:boolean}){
  const [past,undo]=useState<FinishSet[]>([]),[future,redo]=useState<FinishSet[]>([]);
  function pick(next:FinishSet){undo([...past.slice(-29),value]);redo([]);change(next);}
  return <fieldset className="finish-bar" disabled={busy}>
    <legend>Preview · This room only</legend>
    {groups.map(group=>{
      const id=value[group]??"",row=material(group,id);
      return <label key={group}>
        <span>{group==="floor"?"Floor":group==="wall"?"Walls":"Windows"}</span>
        <i aria-hidden="true" style={{background:row?"#"+row.colors[0].toString(16).padStart(6,"0"):"transparent"}}/>
        <select value={id} onChange={e=>{
          const next={...value};
          if(e.target.value)next[group]=e.target.value;else delete next[group];
          pick(next);
        }}>
          <option value="">Use room style</option>
          {id&&!row&&<option value={id}>Unavailable</option>}
          {Object.entries(catalog[group]).map(([key,[name]])=><option key={key} value={key}>{name}</option>)}
        </select>
      </label>;
    })}
    <div>
      <button disabled={!past.length} onClick={()=>{redo([...future,value]);change(past.at(-1)!);undo(past.slice(0,-1));}}>Undo finish</button>
      <button disabled={!future.length} onClick={()=>{undo([...past,value]);change(future.at(-1)!);redo(future.slice(0,-1));}}>Redo</button>
      <button onClick={cancel}>Cancel preview</button>
      <button className="apply" onClick={save}>Save design</button>
    </div>
  </fieldset>;
}
