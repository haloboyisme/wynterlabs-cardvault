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
    ["design","Sol","Save a named room design in Build → Floors & walls → Advanced design.",!!solo.presets?.length],
    ["gardening","Fern","Place a plant and turn the room lights on.",kinds.has("plant")&&solo.room.light],
    ["projects","Luna","Complete either story project here.",!!solo.room.done.length]
  ] as const;
  const jobs=[
    ["games","Pip","Travel to "+(daily==="duel"?"Card Café":"Arcade Lounge")+" and bank a "+games[daily]+" score.",cleared.includes(daily)],
    ["cards","Mina","Visit Card Café and bank a score in Star Draft or Five Stars.",cleared.includes("draft")||cleared.includes("duel")],
    home[index]
  ] as const;
  const pending=jobs.filter(([skill])=>a.claimed?.[skill]!==day).sort((a,b)=>Number(b[3])-Number(a[3]));
  if(!pending.length)return null;
  return <section className="city-jobs">
    <h3>Daily requests</h3>
    {!deliveries(a)&&<p>Your first delivery also unlocks Orbit.</p>}
    {pending.map(([skill,name,goal,ready])=><article key={skill}>
      <strong>{name} · {ready?"Ready to claim":skill}</strong>
      {!ready&&<p>{goal}</p>}
      <small className="quest-pay">★ 50 {skill} XP + 1 ticket</small>
      {ready&&<button disabled={busy} onClick={()=>task("commission",day+":"+skill)}>Deliver to {name}</button>}
    </article>)}
    <small>Refreshes at midnight UTC.</small>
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

type Trail={x:number;z:number;at:number};
export function followOrbit(last:Trail|undefined,x:number,z:number,time:number,[w,h]:number[]){
  const d=last?Math.hypot(last.x-x,last.z-z):Infinity;
  if(!last||d>4||!time)return {x:x+(x<1.6?1.55:-1.55),z,at:time};
  const dx=last.x-x,dz=last.z-z;
  const distance=Math.max(1.23,1.55+(d-1.55)*Math.exp(-Math.min(300,time-last.at)/130));
  const angle=Math.atan2(dz,dx);
  for(const turn of [0,.65,-.65,1.57,-1.57,Math.PI]){
    const u=x+distance*Math.cos(angle+turn),v=z+distance*Math.sin(angle+turn);
    if(u>=0&&u<=w-1&&v>=0&&v<=h-1)return {x:u,z:v,at:time};
  }
  return {x:x+(x<1.6?1.55:-1.55),z,at:time};
}
export function drawOrbit(scene:Scene,a:Arcade|undefined,x:number,z:number,time:number,trail:{current:Trail|undefined},bounds:number[]){
  const shell=a?.companion;
  if(!shell||shell==="rest")return;
  const p=trail.current=followOrbit(trail.current,x,z,time,bounds);
  const flying=Math.hypot(p.x-x,p.z-z)>1.7;
  scene.at(p.x,p.z,.35*Math.sin(time*.002));
  scene.id=-2;
  const y=1.36+(flying?.24:0)+.14*Math.sin(time*.003),tint=styles[shell];
  scene.ball(0,y,0,.29,.25,.23,tint);
  scene.box(0,y,.18,.41,.21,.09,0x191731);
  for(const sign of [-1,1]){
    scene.box(sign*.095,y,.24,.047,time&&time%4200<270?.019:.083,.03,0xfcffff);
    scene.ball(sign*.3,y+.13*Math.sin(time*(flying?.019:.007)),0,.09,.07,.125,0xffe9bd);
  }
  scene.box(0,y+.28,0,.04,.15,.04,0x242035);
  scene.ball(0,y+.38,0,.066,.066,.066,0xffcd51);
}
