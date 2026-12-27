import {dates,games,type Arcade} from "./arcade";
import type {Solo,TaskFn} from "./solo";
import type {Piece} from "./world";
import type {Scene} from "./mesh";

const styles={aqua:0x51eadf,berry:0xff6099,gold:0xffcd46};
export const deliveries=(a:Arcade)=>Object.values(a.deliveries??{}).reduce((sum,n)=>sum+n,0);
export function Requests({solo,layout,task,busy}:{solo:Solo;layout:Piece[];task:TaskFn;busy:boolean}){
  const a=solo.arcade??{},day=dates().day,index=Math.floor(Date.parse(day)/86400000)%4;
  const daily=(["lights","rail","draft","duel"] as const)[index];
  const cleared=a.day===day?a.today??[]:[],kinds=new Set(layout.map(p=>p.kind));
  const home=[
    ["building","Juno","Set up a seat, a lamp and a desk or bookshelf together.",["chair","stool","sofa"].some(k=>kinds.has(k))&&kinds.has("lamp")&&(kinds.has("desk")||kinds.has("books"))],
    ["design","Sol","Save a named room design in Customize room.",!!solo.presets?.length],
    ["gardening","Fern","Place a plant and turn the room lights on.",kinds.has("plant")&&solo.room.light],
    ["projects","Luna","Complete either story project here.",!!solo.room.done.length]
  ] as const;
  const jobs=[
    ["games","Pip","Bank a "+games[daily]+" score today.",cleared.includes(daily)],
    ["cards","Mina","Bank a score at either card table today.",cleared.includes("draft")||cleared.includes("duel")],
    home[index]
  ] as const;
  return <section className="city-jobs">
    <h3>Requests · {deliveries(a)} delivered</h3>
    <p>Each delivery earns 50 skill XP and a ticket. Your first delivery introduces Orbit, a little flying companion.</p>
    {jobs.map(([skill,name,goal,ready])=><article key={skill}>
      <strong>{name} · {skill}</strong>
      <p>{goal}</p>
      {a.claimed?.[skill]===day?<small>✓ Delivered today</small>:ready?
        <button disabled={busy} onClick={()=>task("commission",day+":"+skill)}>Deliver to {name}</button>:<small>In progress</small>}
    </article>)}
    <small>New requests at midnight UTC. Missed days carry no penalty.</small>
  </section>;
}

export function Awards({solo,task,busy}:{solo:Solo;task:TaskFn;busy:boolean}){
  const a=solo.arcade??{},count=deliveries(a);
  return <section className="city-jobs">
    <h3>City badges</h3>
    {[[!!a.clears,"First clear"],[Object.keys(a.best??{}).length===4,"All four games"],
      [!!a.owned?.length,"Glow collector"],[count>=6,"Neighborhood regular"]].map(([won,name])=>
      <p key={String(name)}>{won?"★":"☆"} {name}</p>)}
    {count>0&&<article><h3>Orbit · {count} {count===1?"delivery":"deliveries"}</h3>
      <p>Choose a shell or let Orbit rest. Your companion never loses progress.</p>
      {(["aqua","berry","gold","rest"] as const).map((style,i)=>{
        const need=[1,3,6,1][i];
        return <button key={style} disabled={busy||need>count} aria-pressed={style===a.companion}
          onClick={()=>task("companion",style)}>{style}{need>count?" · "+need+" deliveries":""}</button>;
      })}
    </article>}
  </section>;
}

export function drawOrbit(scene:Scene,a:Arcade|undefined,x:number,z:number,time:number){
  const shell=a?.companion;
  if(!shell||shell==="rest")return;
  scene.at(x+(x<1?.66:-.66),z+.08);
  scene.id=-2;
  const y=1.18+.085*Math.sin(time*.003),tint=styles[shell];
  scene.ball(0,y,0,.29,.25,.23,tint);
  scene.box(0,y,.18,.41,.21,.09,0x191731);
  for(const sign of [-1,1]){
    scene.box(sign*.095,y,.24,.047,.083,.03,0xfcffff);
    scene.ball(sign*.3,y+.06*Math.sin(time*.008),0,.09,.07,.125,0xffe9bd);
  }
  scene.box(0,y+.28,0,.04,.15,.04,0x242035);
  scene.ball(0,y+.38,0,.066,.066,.066,0xffcd51);
}
