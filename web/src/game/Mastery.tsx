import {useState} from "react";
import {level,total} from "./Skills";
import type {Solo,TaskFn} from "./solo";

type Props={solo:Solo;task:TaskFn;busy:boolean};
const guests=[
  ["Pax","I skate across the sky and bring showers. Which print is mine?","rain"],
  ["Ivy","I want something green that unfurls in the shade.","leaf"],
  ["Nova","I collect night skies. Find me the one with a crescent.","moon"]
];
const courses=[[1,5,9],[4,10,11,12],[1,5,6,14]];
const moves=[["U","Up",-4],["L","Left",-1],["D","Down",4],["R","Right",1]] as const;
function Course({stage,task,busy}:Pick<Props,"busy"|"task">&{stage:number}){
  const [path,set]=useState("");
  const pos=Array.from(path).reduce((n,m)=>n+moves.find(([key])=>key===m)![2],0);
  const walls=courses[stage];
  return <article>
    <strong>Orbit flight school · {stage+1}/3</strong>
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

export function Mastery({solo,task,busy}:Props){
  const [hint,say]=useState("");
  const a=solo.arcade??{},n=a.guests??0,t=a.training??0,r=solo.room;
  const titles=["Specialty","Showcase","Landmark","Masterwork"];
  const goals=[
    ["Save a furnished layout snapshot",!!r.snapshot?.length],
    ["Save a named design and help two visitors",!!solo.presets?.length&&n>=2],
    ["Help all three visitors and finish flight school",n===3&&t===3],
    ["Bank a score in all four city games",Object.keys(a.best??{}).length===4]
  ] as const;
  const goal=goals[r.rank-3],need=r.rank*2+3;
  return <details className="city-jobs">
    <summary>Shop visitors · {n}/3 · Orbit training · {t}/3</summary>
    <p>Each visitor, flight and promotion earns one ticket and 50 XP once.</p>
    {solo.here!=="shop"?<p>Return to the shop to welcome visitors.</p>:n===3?<p>★ Everyone found their print.</p>:<article>
      <strong>{guests[n][0]} · Shop counter</strong>
      <p>“{guests[n][1]}”</p>
      {Object.entries({leaf:"Fern spirit",moon:"Moon hare",rain:"Cloud skater"}).map(([id,name])=>
        <button key={id} disabled={busy} onClick={()=>{
          if(id!==guests[n][2])return say("Not quite. Try a different print.");
          say("");void task("host",id);
        }}>Recommend {name}</button>)}
      <small role="status">{hint}</small>
    </article>}
    {t===3?<p>★ Orbit graduated!</p>:!a.companion||a.companion==="rest"?<p>Deliver a request and select a shell in Achievements to train Orbit.</p>:
      <Course key={t} stage={t} task={task} busy={busy}/>}
    {r.size<3?<p>Expand to 40 × 40 to start advanced ranks.</p>:goal?<article>
      <strong>Rank {r.rank+1} · {titles[r.rank-3]}</strong>
      <p>{goal[1]?"✓":"○"} {goal[0]} · Level {need} required</p>
      <button disabled={busy||!goal[1]||level(total(solo))<need} onClick={()=>task("promote",String(r.rank+1))}>Promote room</button>
    </article>:<p>★ Masterwork room</p>}
  </details>;
}
