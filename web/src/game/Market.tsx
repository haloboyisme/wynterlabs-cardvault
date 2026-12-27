import {useState} from "react";
import type {Arcade} from "./arcade";
import type {TaskFn} from "./solo";

export const neighbors=["pax","ivy","nova"] as const;
export type Neighbor=typeof neighbors[number];
export const names={pax:"Pax",ivy:"Ivy",nova:"Nova"};
export function festival(now=new Date()){
  const month=now.getUTCMonth(),season=Math.floor(((month+1)%12)/3);
  const [title,order,color,icon]=[
    ["Frostlight","2013",0x86eaff,"❄"],["Petal parade","1302",0xff94c1,"✿"],
    ["Solar carnival","3120",0xffcf56,"☀"],["Harvest moon","0231",0xff9554,"☾"]
  ][season];
  return {title:month===11&&now.getUTCDate()>=24?"Starfall holidays":String(title),
    order:String(order),color:Number(color),icon:String(icon),day:now.toISOString().slice(0,10)};
}
const stories={
  pax:[
    ["My skate crew needs a new emblem. What says speed?","A comet","A lightning bolt"],
    ["That print from your shop is perfect! Where should we put the emblem?","Paint the ramp","Print team jackets"],
    ["The lights are on and the crowd is here. Pick our finale!","A group glide","A solo jump"]
  ],
  ivy:[
    ["The market has one empty planter. What would you grow after dark?","Moonflowers","Glow moss"],
    ["Your print gave me an idea for a secret garden. How do visitors find it?","A ribbon trail","Painted stones"],
    ["Look at the first bloom under the lanterns! Who gets the seeds?","The school garden","The rooftop gardeners"]
  ],
  nova:[
    ["There’s a faint signal above the market. What should we use?","A radio dish","A glass telescope"],
    ["Your print matches the signal pattern. How should we answer?","Send a rhythm","Flash a star map"],
    ["The lanterns picked up a reply! What do we call our discovery?","The Little Echo","The Violet Voyager"]
  ]
};
const echoes={
  pax:[["The comet looks fast even standing still.","The bolt splits the sky!"],["Everyone wants to try our ramp.","We look like a real team now."],["We crossed the line together.","I stuck the landing!"]],
  ivy:[["The petals open at dusk.","The moss glows like a tiny city."],["The ribbons dance in the breeze.","Children are following the stones."],["The class named a flower after you.","The rooftops are blooming."]],
  nova:[["The dish picked up a heartbeat.","There’s a shape behind the stars."],["It repeated our rhythm.","It traced the map backwards."],["The Little Echo is on every radio.","The Violet Voyager made the sky atlas."]]
};
export function friendship(data:Arcade,who:Neighbor){
  const path=data.bonds?.[who]??"";
  return {path,level:["New face","Acquaintance","Friend","Close friend"][path.length],
    memories:Array.from(path,(c,i)=>echoes[who][i][c==="a"?0:1])};
}
type Props={data:Arcade;busy:boolean;task:TaskFn};
export function Conversation({who,data,busy,task}:{who:Neighbor}&Props){
  const {path,level,memories}=friendship(data,who),n=path.length;
  const chapter=stories[who][n];
  const branch=n===1&&path[0]==="b"?{
    pax:"Your print would look great beside the bolt. What should we decorate?",
    ivy:"Your print glows like our moss. How will people find it?",
    nova:"The telescope shows a pattern like your print. What should we send?"
  }[who]:n===2&&path[1]==="b"?{
    pax:"Our jackets shine under the lanterns. How do we end the show?",
    ivy:"The stones led everyone here. Who should grow the next flowers?",
    nova:"The map led us to a new star. What name should go on the chart?"
  }[who]:null;
  return <section className="market-story">
    <strong>{level} · {n}/3</strong>
    {n>0&&<p role="status">{memories.at(-1)}</p>}
    {!chapter?<p>Our story is in your Journal. See you at the next festival!</p>:
     n===1&&(data.guests??0)<=neighbors.indexOf(who)?<p>Come back after helping {names[who]} choose a print in your shop. Open Phone → Quests at home.</p>:
     n===2&&!data.festivals?<p>Light the lanterns at the festival stand, then come back for the finale.</p>:
     <><p>“{branch??chapter[0]}”</p><small>Choose either reply · 50 Projects XP + 1 ticket</small>
       {chapter.slice(1).map((label,i)=><button disabled={busy} key={label} onClick={()=>task("friend",who+":"+n+(i?"b":"a"))}>{label}</button>)}</>}
  </section>;
}
export function MarketFinale({data}:{data:Arcade}){
  if(!neighbors.every(k=>data.bonds?.[k]?.length===3))return null;
  const b=data.bonds!;
  return <article className="market-story">
    <strong>★ The last lantern · 9/9</strong>
    <p>Pax {b.pax[2]==="a"?"leads the crew across the square":"lands a jump at the fountain"}.
      {" "}Ivy hands out {b.ivy[0]==="a"?"moonflowers":"glowing moss"}.
      {" "}Above you, Nova points to {b.nova[2]==="a"?"the Little Echo":"the Violet Voyager"}.</p>
    <p>The last lantern carries your shop’s name. Your neighbors saved you a seat.</p>
  </article>;
}
export function Lanterns({data,busy,task}:Props){
  const {day,order,title,icon}=festival();
  const [lit,set]=useState(""),[hint,tell]=useState("");
  const symbols=["Moon","Leaf","Star","Wave"];
  if(data.festivalDay===day)return <p>{icon} {title} is glowing! You lit the lanterns today. Come back after midnight UTC.</p>;
  return <section className="market-story">
    <strong>{icon} {title} · {lit.length}/4</strong>
    <p>Light the lanterns from left to right in this order.</p>
    <p>{Array.from(order,c=>symbols[+c]).join(" → ")}</p>
    {symbols.map((label,i)=><button key={label} aria-pressed={lit.includes(String(i))} disabled={busy||lit.includes(String(i))}
      onClick={()=>{if(+order[lit.length]!==i){tell("Try "+symbols[+order[lit.length]]+" next.");return;}tell("");set(lit+i);}}>{label}</button>)}
    <p role="status">{hint}</p>
    {lit===order?<button disabled={busy} onClick={()=>task("festival",day+":"+lit)}>Collect 50 Games XP + 1 ticket</button>:<small>Daily reward · 50 Games XP + 1 ticket</small>}
  </section>;
}
