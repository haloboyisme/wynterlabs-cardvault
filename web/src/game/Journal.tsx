import {MarketFinale,friendship,neighbors,names} from "./Market";
import {prints} from "./quest";
import {useState} from "react";
import {dates,games} from "./arcade";
import type {Solo} from "./solo";

type Entry=[string,boolean];
export function chapters(s:Solo){
  const shop=s.here==="shop"?s.room:s.other?.room;
  const garden=s.here==="garden"?s.room:s.other?.room;
  const main:Entry[]=[["Connect the greenhouse",!!s.other]],side:Entry[]=[];
  for(const [name,r] of [["Shop",shop],["Greenhouse",garden]] as const){
    main.push([name+" · Reading nook",!!r?.done.includes("nook")],[name+" · Mini gallery",!!r?.done.includes("gallery")]);
    for(const [i,title] of ["Specialty","Showcase","Landmark","Masterwork"].entries())
      side.push([name+" · "+title,(r?.rank??0)>=i+4]);
  }
  for(const [i,name] of ["Pax","Ivy","Nova"].entries()){
    side.push(["Find a print for "+name,(s.arcade?.guests??0)>i]);
    side.push(["Orbit · Flight "+(i+1),(s.arcade?.training??0)>i]);
  }
  const day=dates().day,index=Math.floor(Date.parse(day)/86400000)%4;
  const requests:Entry[]=[["games","Pip · "+games[(["lights","rail","draft","duel"] as const)[index]]],
    ["cards","Mina · Card table"],[["building","design","gardening","projects"][index],["Juno · Building","Sol · Design","Fern · Gardening","Luna · Projects"][index]]]
    .map(([skill,name])=>[name,s.arcade?.claimed?.[skill]===day]);
  const cleared=s.arcade?.day===day?s.arcade.today??[]:[];
  const city:Entry[]=Object.entries(games).map(([k,name])=>[name,cleared.some(id=>id===k)]);
  const stars:Entry[]=["First light","Radio silence","Home signal"].map((name,i)=>[name,(s.arcade?.stars??0)>i]);
  requests.push(["Shop · Returning customer",s.arcade?.regularDay===day]);
  const market:Entry[]=neighbors.flatMap(who=>[1,2,3].map((chapter):Entry=>[
    names[who]+" · Chapter "+chapter,(s.arcade?.bonds?.[who]?.length??0)>=chapter]));
  requests.push(["Market · Light the lanterns",s.arcade?.festivalDay===day]);
  return {"Lantern Market":market,"Observatory":stars,"Main story":main,"Side stories":side,"Daily requests":requests,"Daily games":city,"Add-ons":[] as Entry[]};
}
function Ring({list}:{list:Entry[]}){
  const percent=Math.round(100*list.filter(([,done])=>done).length/list.length);
  return <span className="quest-ring" style={{backgroundImage:`conic-gradient(#62ffdf ${percent}%,#42375d 0)`}}><b>{percent}%</b></span>;
}
export function StoryRing({solo}:{solo:Solo}){
  return <span aria-hidden="true"><Ring list={chapters(solo)["Main story"]}/></span>;
}
export function Journal({solo,completed=false}:{solo:Solo;completed?:boolean}){
  const groups=chapters(solo);
  const [filter,set]=useState(completed?"Completed":"All");
  return <section className="story-book">
    <p>Story progress stays saved. Daily goals reset at midnight UTC.</p>
    <div>{["All","Unfinished","Completed"].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>set(f)}>{f}</button>)}</div>
    {filter!=="All"&&!Object.values(groups).some(list=>list.some(([,done])=>done===(filter==="Completed")))&&<p>{filter==="Completed"?"No completed quests yet.":"You’re all caught up."}</p>}
    {Object.entries(groups).map(([name,list])=>{
      const visible=list.filter(([,done])=>filter==="All"||done===(filter==="Completed"));
      if(filter!=="All"&&!visible.length)return null;
      return <details key={name} open={name==="Main story"||filter!=="All"}>
        <summary>{list.length>0&&<Ring list={list}/>}<strong>{name}</strong>
          <small>{list.length?list.filter(([,done])=>done).length+" / "+list.length:"None installed"}</small></summary>
        {!visible.length&&<p>{list.length?"No matching quests.":"No add-on quests available."}</p>}
        {visible.map(([title,done])=><p key={title} className={done?"earned":""}><span aria-label={done?"Completed":"Unfinished"}>{done?"✓":"○"}</span> {title}</p>)}
      </details>;
    })}
    {filter!=="Unfinished"&&<MarketFinale data={solo.arcade??{}}/>}
    {filter!=="Unfinished"&&neighbors.map(who=>{
      const bond=friendship(solo.arcade??{},who);
      return bond.path&&<details key={who}><summary>{names[who]} · {bond.level}</summary>
        {bond.memories.map(text=><p key={text}>{text}</p>)}</details>;
    })}
    {filter!=="Unfinished"&&[solo.room,solo.other?.room].map((r,i)=>r?.center&&<p key={i}>
      {(i===0)===(solo.here==="shop")?"Shop":"Greenhouse"} · Mini gallery · {r.cards.map(k=>(k===r.center?"★ ":"")+prints[k]).join(" · ")}
    </p>)}
  </section>;
}
