import {useState} from "react";
import type {TaskFn} from "./solo";
import type {Arcade} from "./arcade";
import "./observatory.css";

const charts=[
  ["First light","Nova found a blinking star above the shop. Trace its signal to the horizon.","0c"],
  ["Radio silence","A second pulse! Nova thinks it’s a distress call. Follow the relay beacons.","076c"],
  ["Home signal","A lost probe is calling for Orbit. Guide it back to the roof.","095af3"]
];

function nextSteps(path:string,marks:string){
  const last=parseInt(path.slice(-1),16);
  const next=marks.split("").find(c=>!path.includes(c));
  return [last-4,last+1,last+4,last-1].filter(i=>{
    const c=i.toString(16);
    return i>=0&&i<16&&Math.abs(i%4-last%4)<=1&&!path.includes(c)
      &&(!marks.includes(c)||c===next)&&(c!==marks.slice(-1)||path.length===15);
  });
}

// A trained companion searches only the remaining portion of this 4×4 chart.
function solve(path:string,marks:string):string|null{
  if(path.length===16)return path;
  for(const i of nextSteps(path,marks)){
    const result=solve(path+i.toString(16),marks);
    if(result)return result;
  }
  return null;
}

type Props={data:Arcade;busy:boolean;task:TaskFn;notice:string;leave:()=>void};
export function Observatory({data,busy,task,notice,leave}:Props){
  const [path,set]=useState("0"),[hint,show]=useState("");
  const index=data.stars??0,chart=charts[index];
  const marks=chart?.[2]??"",options=nextSteps(path,marks);
  function move(p:string){set(p);show("");}
  return <section className="star-roof">
    <header><strong>✧ Starlight Observatory</strong><button onClick={leave} disabled={busy}>Return home</button></header>
    {chart?<><small>CHART {index+1} / 3 · 50 Games XP + 1 ticket</small>
      <h2>{chart[0]}</h2><p>{chart[1]}</p>
      <p>Start at 1. Tap neighboring stars to light all 16 once. Visit numbers in order and end at {marks.length}.</p>
      <div className="star-field">
        <svg viewBox="0 0 8 8" aria-hidden="true"><polyline fill="none" stroke="#62ffdf" strokeWidth=".12" points={Array.from(path,c=>{
          const i=parseInt(c,16);return [2*(i%4)+1,2*Math.floor(i/4)+1].join(",");
        }).join(" ")}/></svg>
        {Array.from({length:16},(_,i)=>{
          const c=i.toString(16),mark=marks.indexOf(c)+1;
          return <button key={i} disabled={busy||!options.includes(i)} aria-pressed={path.includes(c)}
            aria-label={"Star "+(i+1)+(mark?", beacon "+mark:"")} data-hint={hint===c}
            onClick={()=>move(path+c)}>{mark||"✦"}</button>;
        })}
      </div>
      <div aria-live="polite">{path.length} / 16 lit · {hint==="back"?"Orbit suggests undoing a step.":hint?"Orbit points to star "+(parseInt(hint,16)+1):!options.length&&path.length<16?"Dead end. Undo a step.":"Follow the bright stars."}</div>
      <button disabled={busy||path.length===1} onClick={()=>move(path.slice(0,-1))}>Undo</button>
      <button disabled={busy||path.length===1} onClick={()=>move("0")}>Restart</button>
      {path.length===16?<button disabled={busy} onClick={()=>task("chart",index+":"+path)}>Bank chart</button>:
        !!data.training&&data.companion&&data.companion!=="rest"&&<button disabled={busy} onClick={()=>show(solve(path,marks)?.[path.length]??"back")}>Ask Orbit</button>}
    </>:<><h2>✦ Signal received</h2><p>The probe lands beside Orbit. Nova pins all three charts above the telescope. Your discovery is saved in this session’s Journal.</p></>}
    <p role="status">{busy?"Saving…":notice}</p>
  </section>;
}
