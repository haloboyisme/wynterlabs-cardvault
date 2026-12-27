import {Planner,Expansion} from "./Planner";
import {objective,projectNames,titles} from "./quest";
import {useState} from "react";
import {type Solo,type TaskFn} from "./solo";
import type {Piece} from "./world";

export const prints:Record<string,string>={moon:"☾ Moon hare",sun:"☀ Solar flare",leaf:"♣ Fern spirit",ice:"◆ Frost gem",rain:"☁ Cloud skater"};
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
  const reward=r.done.length===0?
    (s.other?"Rank 2 · bigger floor and a new finish":"Rank 2 · bigger floor and a greenhouse permit"):
    (s.other?"Rank 3 · both finishes and a larger floor":"Both finishes · connect the greenhouse for Rank 3");
  const journalNames:Record<string,string>={shop:"Card shop",garden:"Greenhouse"};
  return <section className="project" aria-label="Project guide">
    <small>CHAPTER 01　/　{s.here==="shop"?"THE SHOP":"GLASSHOUSE"}</small>
    <h2>A light in the window</h2>
    <button className="quest-link" onClick={()=>hide(!hidden)}>{hidden?"Show objective":"Hide objective"}</button>
    {!hidden&&<>{(!r.project||change)?<>
      <p>Pick a project. Anything you’ve already set up counts.</p>
      {Object.entries(projectNames).map(([k,name])=><button className="quest-choice" key={k} aria-label={name} onClick={()=>choose(k)}>
        <span aria-hidden="true">{k==="nook"?"☾":"✧"}</span>
        <span><strong>{name} {r.done.includes(k)?"✓":""}</strong>
        <small>{r.done.includes(k)?"View rewards":k==="nook"?"Follow a clue by lamplight":"Curate a three-print exhibit"}</small></span>
      </button>)}
      {r.done.length<2&&<p className="quest-prize">★ {reward}</p>}
      {change&&<button onClick={()=>switching(false)}>Back to project</button>}
    </>:<>
      <div className="quest-caption"><strong>{projectNames[r.project]}</strong><span>{count} / {steps.length}</span></div>
      <progress aria-label="Project progress" max={steps.length} value={count}/>
      {!done?<div className="quest-step" key={next.key}>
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
        <p className="quest-prize">★ {reward}</p>
        <details><summary>Full checklist</summary>
          {steps.map(step=><p key={step.key}>{step.ready?"✓":"○"} {step.label}</p>)}
        </details>
      </div>:<div className="quest-won" role="status">
        <strong>★ {titles[r.project]} unlocked</strong>
        <p>{r.done.length===1?"Pick a finish. Complete the other project to switch freely.":"Both finishes are yours. Switch them anytime."}</p>
      </div>}
      <button className="quest-link" onClick={()=>switching(true)}>Switch project</button>
    </>}
    </>}
    {r.done.length>0&&<>
      {(!r.finish||r.done.length===2)&&<div className="project-row">{["amber","jade"].map(k=><button key={k} aria-pressed={r.finish===k} onClick={()=>task("finish",k)} disabled={r.finish===k}>{k==="amber"?"Amber lamp":"Jade frame"}</button>)}</div>}
    </>}
    {r.center&&<p>Mini gallery · {r.cards.map(k=>(k===r.center?"★ ":"")+prints[k]).join(" · ")}</p>}
    {r.size<3?<Expansion solo={s} task={task} layout={layout}/>:<p>★ Largest available floor · 40 × 40</p>}
    {(s.other||r.rank>=2)&&<Planner solo={s} task={task} layout={layout}/>}
    {s.other&&<button onClick={travel}>{s.here==="shop"?"Visit greenhouse":"Return home"}</button>}
    {s.here==="garden"&&<div><p>Choose what blooms in your planters.</p>{["iris","poppy"].map(k=><button key={k} disabled={!layout.some(p=>p.kind==="plant")} aria-pressed={r.seed===k} onClick={()=>plant(k)}>Plant {k}</button>)}</div>}
    <details><summary>Discovery journal · {s.journal.length}</summary>{s.journal.map(j=>{
      const [place,k]=j.split("/");
      return <p key={j}>★ {journalNames[place]} · {titles[k]}</p>;
    })}<p>Earn a permit with one project. Finish both and connect the rooms for Rank 3.</p>
    {r.sample&&<button onClick={()=>task("sample","")}>Put away window print</button>}</details>
    <button className="quest-link" onClick={()=>build()}>Just decorate</button>
  </section>;
}
