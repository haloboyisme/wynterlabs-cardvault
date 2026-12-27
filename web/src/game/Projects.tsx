import {Planner,Expansion} from "./Planner";
import {objective,projectNames,prints} from "./quest";
import {useState} from "react";
import {sizes,type Solo,type TaskFn} from "./solo";
import type {Piece} from "./world";

export {prints};
export function Projects({solo:s,plant,lamp,task,layout,filled,read,travel,build}:{solo:Solo;plant:(k:string)=>void;lamp:()=>void;task:TaskFn;layout:Piece[];filled:number;read:()=>void;travel:()=>void;build:(kind?:string)=>void}){
  const r=s.room,nook=r.project==="nook";
  const {steps,next,count,missing,done}=objective(r,layout,filled);
  const [hidden,hide]=useState(false);
  const [hint,setHint]=useState("");
  const [change,switching]=useState(false);
  const choose=async(k:string)=>{
    setHint("");
    if(k===r.project||await task("project",k))switching(false);
  };
  const available=Object.entries(projectNames).filter(([k])=>!r.done.includes(k));
  const reward=!r.done.length?"Rank 2 · choose a finish"+(s.other?"":" · greenhouse permit"):
    s.other?"Rank 3 · both finishes":"Both finishes · connect the greenhouse for Rank 3";
  const active=r.project&&!done;
  const roomName=s.here==="shop"?"Shop":"Greenhouse";
  return <section className="project" aria-label="Project guide">
    {!!available.length&&<>
    <h3>{roomName} · Main story</h3>
    <button className="quest-link" onClick={()=>hide(!hidden)}>{hidden?"Show objective":"Hide objective"}</button>
    {!hidden&&<>{(!active||change)?<>
      <p>{active?"Switch without losing your progress.":"Choose a story to begin."}</p>
      {available.map(([k,name])=>{
        const step=objective({...r,project:k},layout,filled).next;
        return <button className="quest-choice" key={k} aria-label={name} onClick={()=>choose(k)}>
          <span aria-hidden="true">{k==="nook"?"☾":"✧"}</span>
          <span><strong>{name}</strong><small>Next · {step.label}</small>
          <small>★ 100 Projects XP · {reward}</small></span>
        </button>;
      })}
      {change&&active&&<button onClick={()=>switching(false)}>Back to project</button>}
    </>:<>
      <div className="quest-caption"><strong>{projectNames[r.project]}</strong><span>Active · {count} / {steps.length}</span></div>
      <progress aria-label="Project progress" max={steps.length} value={count}/>
      <div className="quest-step" key={next.key}>
        <h3 aria-live="polite">{next.label}</h3>
        {next.key==="window"&&<>
          <p>Use a free print, or display a card from your collection in Cards.</p>
          <div className="project-row">{["moon","sun","leaf"].map(k=><button key={k} onClick={()=>task("sample",k)}>{prints[k]}</button>)}</div>
        </>}
        {next.key==="build"&&<>
          <p>Still needed · {missing.join(", ")}. Place each piece, save the layout and exit Build.</p>
          <button className="quest-primary" onClick={()=>build(missing[0])}>Place {missing[0]}</button>
        </>}
        {next.key==="light"&&<><p>{nook?"A bookmark glints beside the lamp.":"Light up your worktable to begin."}</p>
          <button className="quest-primary" onClick={lamp}>Turn on the lamp</button></>}
        {next.key==="read"&&<><p>Follow the gold marker to read the hidden message.</p>
          <button className="quest-primary" onClick={read}>Walk to a seat and read</button></>}
        {next.key==="clue"&&<>
          <blockquote><span aria-hidden="true">☀　→　◐　→　?</span>“I borrow sunlight, change my shape and pull the tides.”</blockquote>
          <div className="project-row">{["leaf","moon","rain"].map(k=><button key={k} onClick={()=>k==="moon"?task("complete",k):setHint("Try another print. Think about what pulls the ocean tides.")}>{prints[k]}</button>)}</div>
          {hint&&<p role="status">{hint}</p>}
          <details><summary>Show a hint</summary><p>Look at the crescent in the night sky.</p></details>
        </>}
        {next.key==="curate"&&<>
          <p>{r.cards.length} of 3 selected. Tap a print again to remove it.</p>
          <div className="project-row">{Object.keys(prints).map(k=><button key={k} aria-pressed={r.cards.includes(k)} onClick={()=>task("exhibit",k)}>{prints[k]}</button>)}</div>
        </>}
        {next.key==="feature"&&<>
          <p>Pick the star of your exhibit to open the gallery.</p>
          {r.cards.map(k=><button className="quest-feature" key={k} onClick={()=>task("complete",k)}>Feature {prints[k]}</button>)}
          <details><summary>Change prints</summary>{r.cards.map(k=><button key={k} onClick={()=>task("exhibit",k)}>Remove {prints[k]}</button>)}</details>
        </>}
        <p className="quest-prize">★ Finish this story for 100 Projects XP · {reward}</p>
        {steps.some(step=>!step.ready&&step!==next)&&<details><summary>Coming up</summary>
          {steps.filter(step=>!step.ready&&step!==next).map(step=><p key={step.key}>{step.label}</p>)}
        </details>}
      </div>
      {available.length>1&&<button className="quest-link" onClick={()=>switching(true)}>Switch project</button>}
    </>}
    </>}
    </>}
    {r.done.length>0&&!r.finish&&<p className="quest-prize">Open Room rewards &amp; tools to choose your finish.</p>}
    {!s.other&&r.rank>=2&&<details className="quest-fold"><summary>Connect the greenhouse · 50 Building XP</summary>
      <p>Pick a door or stairs, then confirm both entrances to open your new room.</p>
      <Planner solo={s} task={task} layout={layout}/>
    </details>}
    {r.size<sizes.length&&r.rank>r.size&&<Expansion solo={s} task={task} layout={layout}/>}
    <details className="quest-fold"><summary>Room rewards &amp; tools</summary>
    {r.done.length>0&&<>
      {(!r.finish||r.done.length===2)&&<div className="project-row">{["amber","jade"].map(k=><button key={k} aria-pressed={r.finish===k} onClick={()=>task("finish",k)} disabled={r.finish===k}>{k==="amber"?"Amber lamp":"Jade frame"}</button>)}</div>}
    </>}
    {s.other&&<Planner solo={s} task={task} layout={layout}/>}
    <button className="quest-link" onClick={()=>build()}>Just decorate</button>
    </details>
    {s.other&&<button onClick={travel}>{s.here==="shop"?"Visit greenhouse":"Return home"}</button>}
    {s.here==="garden"&&<div><p>Choose what blooms in your planters.</p>{["iris","poppy"].map(k=><button key={k} disabled={!layout.some(p=>p.kind==="plant")} aria-pressed={r.seed===k} onClick={()=>plant(k)}>Plant {k}</button>)}</div>}
    {r.sample&&<button onClick={()=>task("sample","")}>Put away window print</button>}
  </section>;
}
