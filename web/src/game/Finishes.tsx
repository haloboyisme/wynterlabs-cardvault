import {wallContent,windowStyle,wideWindow} from "./WallMove";
import {useState} from "react";
import catalog from "./finishes.json";

export type FinishSet=Record<string,string>;
const groups=Object.keys(catalog) as (keyof typeof catalog)[];
export function material(group:keyof typeof catalog,id?:string){
  if(group==="windows"&&id&&wideWindow(id)){
    id=windowStyle(id);
    if(id==="classic")id="city";
  }
  if(!id||!Object.hasOwn(catalog[group],id))return;
  const row=(catalog[group] as Record<string,string[]>)[id];
  return {colors:row.slice(1,group==="floor"?5:4).map(c=>parseInt(c,16)),pattern:row[group==="floor"?5:4]};
}

export function Finishes({slots,showcase=["front",5],port,lockView,value,change,cancel,save,busy,bounds,presets}:{slots:string[];showcase?:[string,number];port?:[string,number];lockView:(n:number)=>void;bounds:number[];presets:{name:string;surfaces:FinishSet}[];value:FinishSet;change:(s:FinishSet)=>void;cancel:()=>void;save:(name:string)=>void;busy:boolean}){
  const [name,rename]=useState(""),[tool,select]=useState("tile"),[brush,color]=useState("oak");
  const [w,h]=bounds;
  const [col,chooseCol]=useState(0),[row,chooseRow]=useState(0);
  const page=w>40?20:w,x0=col<w?col:0,z0=tool==="tile"&&row<h?row:0;
  const across=Math.min(page,w-x0),down=tool==="tile"?Math.min(page,h-z0):1;
  const range=(n:number)=>Array.from({length:Math.ceil(n/page)},(_,i)=>
    <option key={i} value={i*page}>{i*page+1}–{Math.min(n,(i+1)*page)}</option>);
  const [side,wall]=useState("top"),[decoration,choose]=useState("city"),[source,move]=useState("");
  const choices:Record<string,string>={picture:"Sunset picture",light:"Neon wall light",shelf:"Trophy display",vine:"Hanging plant",comet:"Comet neon sign",pennant:"Arcade pennant",vinyl:"Gold record"};
  for(const [id,[label]] of Object.entries(catalog.windows))if(id!=="solid"){
    choices[id]=label+" window";
    choices["double-"+id]=label+" double window";
    choices["grand-"+id]=label+" grand window";
  }
  const itemLabel=(id:string)=>id==="double-classic"?"Classic double window":id==="grand-classic"?"Classic grand window":choices[id];
  slots.forEach((name,i)=>choices["card"+i]="Frame · "+name);
  const length=side==="left"||side==="right"?h:w;
  function mounted(face:string,i:number){return wallContent(value,[face==="top"?"front":face,i]);}
  function place(i:number){
    const next={...value};
    function write(face:string,n:number,item:string){
      const key="hang:"+face+":"+n;
      delete next[key];
      if(face==="top"){
        next["pane:"+n]=material("windows",item)?item:"solid";
        if(next["pane:"+n]!=="solid")return;
      }
      if(item)next[key]=item;
    }
    if(decoration==="move"){
      if(!source){move(side+":"+i);return;}
      const [from,index]=source.split(":");
      const item=mounted(from,+index);
      move("");
      if(!item||from===side&&+index===i)return;
      write(from,+index,"");write(side,i,item);
    }else write(side,i,decoration);
    pick(next);
  }
  const group=tool==="tile"?"floor":tool==="panel"?"wall":"windows";
  function set(key:string,v:string){
    const next={...value};
    if(v)next[key]=v;else delete next[key];
    pick(next);
  }
  function load(data:FinishSet){
    const next={...data};
    for(const key of Object.keys(next)){
      const [k,x,z]=key.split(":");
      if(k==="hang"?+z>=(x==="left"||x==="right"?h:w):+x>=w||k==="tile"&&+z>=h)delete next[key];
    }
    if(port){
      const face=port[0]==="front"?"top":port[0];
      delete next["hang:"+face+":"+port[1]];
      if(face==="top")delete next["pane:"+port[1]];
    }
    pick(next);
  }
  const [past,undo]=useState<FinishSet[]>([]),[future,redo]=useState<FinishSet[]>([]);
  function pick(next:FinishSet){move("");undo([...past.slice(-29),value]);redo([]);change(next);}
  return <fieldset className="finish-bar" disabled={busy}>
    <legend>Preview · This room only</legend>
    <details className="finish-tools"><summary>Designer rooms</summary>
      <small>Preview a palette. Keep your individual tiles and wall decorations.</small>
      {[
        ["Laser tag","pulse","laser","dusk","slats","stars","#ff62c2"],
        ["Rainforest café","jade","canopy","mist","glass","beams","#82fad3"],
        ["Sunrise soda shop","solar","honey","sol","round","plain","#fff49e"],
        ["Orbital station","slate","orbit","luna","glass","stars","#85baff"],
        ["Midnight diner","mono","neon","city","slats","stars","#ff70ba"],
        ["Winter observatory","ice","lilac","frost","round","stars","#82dfff"],
        ["Lagoon lodge","oak","sea","lake","glass","beams","#ffd286"]
      ].map(([name,floor,wall,windows,doorStyle,roof,glow])=>
        <button key={name} onClick={()=>pick({...value,floor,wall,windows,doorStyle,roof,glow})}>{name}</button>)}
    </details>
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
    <details className="finish-tools" onToggle={e=>{if(e.currentTarget.open)lockView(({top:1,left:1,bottom:2,right:4} as Record<string,number>)[side]);}}>
      <summary>Windows &amp; wall décor</summary>
      <div className="wall-tabs">{["top","left","right","bottom"].map((face,i)=>
        <button key={face} aria-pressed={side===face} onClick={()=>{wall(face);lockView([1,1,4,2][i]);}}>{face}</button>)}</div>
      <label>Wall tool<select value={decoration} onChange={e=>{choose(e.target.value);move("");}}>
        <option value="move">Move existing</option><option value="">Remove</option>
        {Object.entries(choices).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select></label>
      <small role="status">{source?"Choose an empty spot on any wall.":decoration==="move"?"Choose a window or decoration to move.":"Choose a numbered spot to place or replace an item."} Top and bottom count from the left. Side walls count from the top.</small>
      {source&&<button onClick={()=>move("")}>Cancel wall move</button>}
      <div className="wall-spots">{Array.from({length},(_,i)=>{
        const item=mounted(side,i),taken=showcase[0]===(side==="top"?"front":side)&&Math.abs(i-showcase[1])<=2?"Card display":port?.[0]===(side==="top"?"front":side)&&port[1]===i?"Door":"";
        const selected=source.split(":");
        const placing=decoration==="move"?(source?mounted(selected[0],+selected[1]):""):decoration;
        const wide=wideWindow(placing),face=side==="top"?"front":side;
        const edge=!!placing&&[i-1,i+1].some(n=>{
          if(source===side+":"+n)return false;
          if(n<0||n>=length)return wide;
          if(wide&&(mounted(side,n)||port?.[0]===face&&port[1]===n||
            showcase[0]===face&&Math.abs(n-showcase[1])<=2))return true;
          return wideWindow(value[side==="top"?"pane:"+n:"hang:"+side+":"+n]);
        });
        return <button key={i} aria-label={side+" "+(i+1)+" "+(taken||itemLabel(item)||"Empty")}
          aria-pressed={source===side+":"+i} disabled={edge||!!taken||decoration==="move"&&(source?!!item:!item)||!decoration&&!item}
          onClick={()=>place(i)}><b>{i+1}</b>{taken||itemLabel(item)||"＋"}</button>;
      })}</div>
    </details>
    <details className="finish-tools"><summary>Paint tiles, walls &amp; windows</summary>
      <label>Surface<select value={tool} onChange={e=>{select(e.target.value);color("");}}>
        <option value="tile">Floor tiles</option><option value="panel">Front wall panels</option>
      </select></label>
      <label>Brush<select value={brush} onChange={e=>color(e.target.value)}>
        <option value="">Erase override</option>
        {Object.entries(catalog[group]).map(([id,row])=><option key={id} value={id}>{row[0]}</option>)}
      </select></label>
      <label><input type="checkbox" checked={value.manual==="yes"} onChange={e=>set("manual",e.target.checked?"":"yes")}/>Hide preset windows</label>
      <small>Tap a square to paint. Move the card display in Build. Use Windows &amp; wall décor to move windows.</small>
      {w>40&&<><label>Columns<select value={x0} onChange={e=>chooseCol(+e.target.value)}>{range(w)}</select></label>
        {tool==="tile"&&<label>Rows<select value={z0} onChange={e=>chooseRow(+e.target.value)}>{range(h)}</select></label>}</>}
      <div className="paint-map" style={{gridTemplateColumns:"repeat("+across+", minmax(32px,1fr))"}}>
        {Array.from({length:across*down},(_,i)=>{
          const x=x0+i%across,z=z0+Math.floor(i/across),key=tool+":"+x+(tool==="tile"?":"+z:"");
          const swatch=material(group,value[key]||value[group]);
          return <button key={key} aria-label={tool+" "+(x+1)+" "+(z+1)} aria-pressed={!!value[key]}
            style={{background:swatch?"#"+swatch.colors[0].toString(16).padStart(6,"0"):undefined}}
            onClick={()=>set(key,brush)}>{value[key]?"●":x+1}</button>;
        })}
      </div>
      <label><input type="checkbox" checked={value.rug==="off"} onChange={e=>set("rug",e.target.checked?"off":"")}/>Hide rug</label>
      {["left","right","bottom"].map(k=><label key={k}>{k} wall<select value={value[k]??""} onChange={e=>set(k,e.target.value)}>
        <option value="">Default</option>{Object.entries(catalog.wall).map(([id,row])=><option key={id} value={id}>{row[0]}</option>)}
      </select></label>)}
    </details>
    <details className="finish-tools"><summary>Doors, ceiling &amp; lighting</summary>
      {Object.entries({doorStyle:["glass","round","slats"],roof:["plain","beams","stars"]}).map(([k,options])=><label key={k}>{k==="roof"?"Ceiling":"Door style"}
        <select value={value[k]??""} onChange={e=>set(k,e.target.value)}><option value="">Default</option>{options.map(o=><option key={o}>{o}</option>)}</select></label>)}
      {Object.entries({door:"#42c6b7",ceiling:"#35243f",glow:"#ffda79"}).map(([k,v])=><label key={k}>{k} color<input type="color" value={value[k]??v} onChange={e=>set(k,e.target.value)}/></label>)}
      {["brightness","saturation"].map(k=><label key={k}>{k} {value[k]??100}%<input type="range" min={k==="brightness"?50:0} max="160" value={value[k]??100} onChange={e=>set(k,e.target.value)}/></label>)}
      <small>Door styling appears when rooms are linked. The ceiling is shown in cutaway.</small>
    </details>
    <details className="finish-tools"><summary>My presets · {presets.length}/12</summary>
      <label>Preset name<input maxLength={40} value={name} onChange={e=>rename(e.target.value)}/></label>
      <small>Save design with a name to store or replace a preset. Applying one crops tiles outside this room.</small>
      {presets.map(p=><button key={p.name} onClick={()=>{rename("");load(p.surfaces);}}>Apply {p.name}</button>)}
    </details>
    <div>
      <button disabled={!past.length} onClick={()=>{move("");redo([...future,value]);change(past.at(-1)!);undo(past.slice(0,-1));}}>Undo finish</button>
      <button disabled={!future.length} onClick={()=>{move("");undo([...past,value]);change(future.at(-1)!);redo(future.slice(0,-1));}}>Redo</button>
      <button onClick={cancel}>Cancel preview</button>
      <button className="apply" disabled={!!name.trim()&&presets.length>=12&&!presets.some(p=>p.name===name.trim())} onClick={()=>save(name.trim())}>Save design</button>
    </div>
  </fieldset>;
}
