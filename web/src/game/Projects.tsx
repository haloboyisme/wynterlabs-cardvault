import {useState} from "react";
import {sizes,type Solo,type TaskFn} from "./solo";
import type {Piece} from "./world";

export const prints:Record<string,string>={moon:"☾ Moon hare",sun:"☀ Solar flare",leaf:"♣ Fern spirit",ice:"◆ Frost gem",rain:"☁ Cloud skater"};
export function Projects({solo:s,task,layout,filled,read,travel,build}:{solo:Solo;task:TaskFn;layout:Piece[];filled:number;read:()=>void;travel:()=>void;build:()=>void}){
  const r=s.room,nook=r.project==="nook",done=r.done.includes(r.project);
  const [hint,setHint]=useState("");
  const missing=(nook?["books","chair","lamp"]:["desk","case","lamp"]).filter(k=>!layout.some(p=>p.kind===k||k==="chair"&&p.kind==="stool"));
  const choose=(k:string)=>{setHint("");void task("project",k);};
  const canFinish=r.project&&!done&&(r.sample||filled>0)&&!missing.length&&r.light;
  return <section className="project">
    <small>CHAPTER 01　/　{s.here==="shop"?"THE SHOP":"GLASSHOUSE"}</small>
    <h2>A light in the window</h2>
    <p>{r.done.length}/2 projects complete · {r.rank===3?"Established":r.rank===2?"Furnished":"Starter"}</p>
    <div className="project-row">{["nook","gallery"].map(k=><button key={k} aria-pressed={r.project===k} onClick={()=>choose(k)}>{r.done.includes(k)?"✓ ":""}{k==="nook"?"Reading nook":"Mini gallery"}</button>)}</div>
    {r.sample&&<button onClick={()=>task("sample","")}>Put away window print</button>}
    {!r.project&&<p>Follow a clue in the books or curate a tiny exhibition. Your existing furniture counts.</p>}
    {r.project&&!done&&<>
      <p>{nook?"Find the mark hidden in a book by lamplight.":"Arrange three prints at your desk, then choose the centerpiece for your case."}</p>
      {!filled&&!r.sample&&<div>Pick a free window print.{["moon","sun","leaf"].map(k=><button key={k} onClick={()=>task("sample",k)}>{prints[k]}</button>)}</div>}
      {missing.length>0?<button onClick={build}>Build and save · {missing.join(", ")}</button>:!r.light?<button onClick={()=>task("light")}>Turn on the lamp</button>:<p>✓ The lamp is on</p>}
      {canFinish&&nook&&(!r.seated?<button onClick={read}>Walk to a seat and read</button>:<>
        <p>☀ → ◐ → ?<br/>“I borrow sunlight, change my shape and pull the tides.”</p>
        {["leaf","moon","rain"].map(k=><button key={k} onClick={()=>k==="moon"?task("complete",k):setHint("Look through the window. Which shape shines at night?")}>{prints[k]}</button>)}
        <p role="status">{hint}</p>
      </>)}
      {canFinish&&!nook&&<>
        <div className="project-row">{Object.keys(prints).map(k=><button key={k} aria-pressed={r.cards.includes(k)} disabled={r.cards.length===3&&!r.cards.includes(k)} onClick={()=>task("exhibit",k)}>{prints[k]}</button>)}</div>
        {r.cards.length===3&&<><p>Choose the centerpiece to open your exhibit.</p>{r.cards.map(k=><button key={k} onClick={()=>task("complete",k)}>Feature {prints[k]}</button>)}</>}
      </>}
    </>}
    {done&&<p>★ {nook?"Moon reader":"Gallery curator"} unlocked. {r.done.length===1?"Finish the other project to unlock both finishes.":"Both finishes unlocked."}</p>}
    {r.done.length>0&&<>
      {(!r.finish||r.done.length===2)&&<div className="project-row">{["amber","jade"].map(k=><button key={k} aria-pressed={r.finish===k} onClick={()=>task("finish",k)} disabled={r.finish===k}>{k==="amber"?"Amber lamp":"Jade frame"}</button>)}</div>}
      {r.rank>r.size&&<details><summary>Preview larger floor</summary><p>{sizes[r.size-1].join(" × ")} → {sizes[r.rank-1].join(" × ")} tiles. Furniture stays in place. The camera pulls back.</p><button onClick={()=>task("expand")}>Expand floor</button></details>}
      {!s.other&&<><p>One room permit earned. Connect a greenhouse now or keep your permit.</p><button onClick={()=>task("link","door")}>Add doorway</button><button onClick={()=>task("link","stairs")}>Add stairs</button></>}
    </>}
    {s.other&&<button onClick={travel}>{s.here==="shop"?"Visit greenhouse":"Return home"}</button>}
    {s.here==="garden"&&<div><p>Choose what blooms in your planters.</p>{["iris","poppy"].map(k=><button key={k} disabled={!layout.some(p=>p.kind==="plant")} aria-pressed={r.seed===k} onClick={()=>task("seed",k)}>Plant {k}</button>)}</div>}
    <details><summary>Discovery journal · {s.journal.length}</summary>{s.journal.map(j=><p key={j}>★ {j.replace("/"," · ")}</p>)}<p>Earn a permit with one project. Finish both and connect the rooms for Rank 3.</p></details>
    <button onClick={()=>{choose("");build();}}>Just decorate</button>
  </section>;
}
