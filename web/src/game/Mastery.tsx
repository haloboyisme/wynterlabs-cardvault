import {useState} from "react";
import {level,total} from "./Skills";
import type {Solo,TaskFn} from "./solo";

type Props={featured?:string;conversation?:boolean;solo:Solo;task:TaskFn;busy:boolean};
const guests=[
  ["Pax","I skate across the sky and bring showers. Which print is mine?","rain"],
  ["Ivy","I want something green that unfurls in the shade.","leaf"],
  ["Nova","I collect night skies. Find me the one with a crescent.","moon"]
];
const returns=[
  ["Pax","My skate club needs a forest mascot for our next deck.","leaf"],
  ["Ivy","I want a long-eared friend for my midnight garden.","moon"],
  ["Nova","Which print shows what blocks my view of the stars when it rains?","rain"]
];
const courses=[[1,5,9],[4,10,11,12],[1,5,6,14]];
const moves=[["U","Up",-4],["L","Left",-1],["D","Down",4],["R","Right",1]] as const;
function Course({stage,task,busy}:Pick<Props,"busy"|"task">&{stage:number}){
  const [path,set]=useState("");
  const pos=Array.from(path).reduce((n,m)=>n+moves.find(([key])=>key===m)![2],0);
  const walls=courses[stage];
  return <article>
    <strong>Orbit flight school · {stage+1}/3</strong>
    <small className="quest-pay">★ 50 Games XP + 1 ticket</small>
    <p>Guide Orbit to ★ in 20 moves. Avoid the striped tiles. {20-path.length} left.</p>
    <div className="orbit-course" role="img" aria-label={`Orbit at row ${1+Math.floor(pos/4)}, column ${pos%4+1}. Star at 4, 4.`}>
      {Array.from({length:16},(_,i)=><span key={i} className={walls.includes(i)?"barrier":""}>{i===pos?"◉":i===15?"★":""}</span>)}
    </div>
    {moves.map(([key,label,d])=><button key={key} disabled={busy||pos===15||path.length>=20||pos+d<0||pos+d>15||walls.includes(pos+d)||Math.abs(pos%4-(pos+d)%4)>1}
      onClick={()=>set(path+key)}>{label}</button>)}
    <button disabled={busy||!path} onClick={()=>set(path.slice(0,-1))}>Undo step</button>
    <button disabled={busy||!path} onClick={()=>set("")}>Restart course</button>
    {pos===15&&<button disabled={busy} onClick={()=>task("train",stage+":"+path)}>Finish flight</button>}
  </article>;
}

export function Mastery({solo,task,busy,conversation,featured}:Props){
  const [hint,say]=useState("");
  const a=solo.arcade??{},n=a.guests??0,t=a.training??0,r=solo.room;
  const titles=["Specialty","Showcase","Landmark","Masterwork"];
  const goals=[
    ["Furnish your room, save it, then choose Build → Snapshot saved layout",!!r.snapshot?.length],
    ["Save a preset in Build → Floors & walls → Advanced design and help two visitors",!!solo.presets?.length&&n>=2],
    ["Help all three visitors and finish flight school",n===3&&t===3],
    ["Bank a score in all four city games",Object.keys(a.best??{}).length===4]
  ] as const;
  const goal=goals[r.rank-3],need=r.rank*2+3;
  const day=new Date().toISOString().slice(0,10);
  const customer=n<3?guests[n]:returns[Math.floor(Date.parse(day)/86400000)%3];
  const visitor=solo.here==="shop"&&(n<3||a.regularDay!==day),flight=t<3&&a.companion&&a.companion!=="rest";
  const promotion=r.size>=3&&goal;
  const chart=a.stars??0;
  if(!visitor&&!flight&&!promotion&&chart>=3)return null;
  return <section className="city-jobs">
    <h3>Side stories</h3>
    {visitor&&<details className="quest-fold" key={n} open={conversation||undefined}
      ref={node=>{if(node&&conversation)node.scrollIntoView?.({block:"nearest"});}}>
      <summary>{n===3?"Daily visit · Help":"Help"} {customer[0]} choose a print · 50 Projects XP + 1 ticket</summary>
      <strong>{customer[0]} · Shop counter</strong>
      {featured&&<p>“{featured} {["would look great on my board!","reminds me of my garden.","belongs in my star atlas."][n<3?n:Math.floor(Date.parse(day)/86400000)%3]}”</p>}
      <p>“{customer[1]}”</p>
      {Object.entries({leaf:"Fern spirit",moon:"Moon hare",rain:"Cloud skater"}).map(([id,name])=>
        <button key={id} disabled={busy} onClick={()=>{
          if(id!==customer[2])return say("Not quite. Try a different print.");
          say("");void task(n===3?"regular":"host",n===3?day+":"+id:id);
        }}>Recommend {name}</button>)}
      <small role="status">{hint}</small>
    </details>}
    {flight&&<details className="quest-fold"><summary>Orbit · Flight {t+1} · 50 Games XP + 1 ticket</summary>
      <Course key={t} stage={t} task={task} busy={busy}/></details>}
    {chart<3&&<details className="quest-fold">
      <summary>Nova · Star chart {chart+1} · 50 Games XP + 1 ticket</summary>
      <p>In Walk mode, open Phone → Travel → Observatory. Light all 16 stars, then bank the chart.</p>
      <small>Complete a flight and bring Orbit along for hints.</small>
    </details>}
    {promotion&&<article>
      <strong>Rank {r.rank+1} · {titles[r.rank-3]}</strong>
      {!goal[1]&&<p>{goal[0]}.</p>}
      {level(total(solo))<need&&<p>Reach player level {need}. See Skills for XP tips.</p>}
      <small className="quest-pay">★ 50 Projects XP + 1 ticket</small>
      {goal[1]&&level(total(solo))>=need&&<button disabled={busy} onClick={()=>task("promote",String(r.rank+1))}>Promote room</button>}
    </article>}
  </section>;
}
