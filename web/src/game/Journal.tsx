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
  return {"Main story":main,"Side stories":side,"Daily requests":requests,"Add-ons":[] as Entry[]};
}
function Ring({list}:{list:Entry[]}){
  const percent=Math.round(100*list.filter(([,done])=>done).length/list.length);
  return <span className="quest-ring" style={{backgroundImage:`conic-gradient(#62ffdf ${percent}%,#42375d 0)`}}><b>{percent}%</b></span>;
}
export function StoryRing({solo}:{solo:Solo}){
  return <span aria-hidden="true"><Ring list={chapters(solo)["Main story"]}/></span>;
}
export function Journal({solo}:{solo:Solo}){
  const [filter,set]=useState("All");
  return <section className="story-book">
    <p>Permanent progress across your rooms. Daily requests are separate.</p>
    <div>{["All","Unfinished","Completed"].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>set(f)}>{f}</button>)}</div>
    {Object.entries(chapters(solo)).map(([name,list])=>{
      const visible=list.filter(([,done])=>filter==="All"||done===(filter==="Completed"));
      return <details key={name} open={name==="Main story"}>
        <summary>{list.length>0&&<Ring list={list}/>}<strong>{name}</strong>
          <small>{list.length?list.filter(([,done])=>done).length+" / "+list.length:"None installed"}</small></summary>
        {!visible.length&&<p>{list.length?"No matching quests.":"No add-on quests available."}</p>}
        {visible.map(([title,done])=><p key={title} className={done?"earned":""}><span aria-label={done?"Completed":"Unfinished"}>{done?"✓":"○"}</span> {title}</p>)}
      </details>;
    })}
  </section>;
}
