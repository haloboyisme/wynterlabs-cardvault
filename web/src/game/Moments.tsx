import {useEffect,useState} from "react";
import {preference,rememberSetting} from "./camera";
import type {Solo} from "./solo";

const stories:Record<string,[string,string,string]>={
  intro:["Opening day","Choose a card, then start a project.","✦"],
  expand:["Beyond the window","New floor space stretches out before you.","↗"],
  link:["A path through the glass","Your greenhouse awaits.","♧"],
  nook:["A moonlit reading","The silver bookmark is yours.","☾"],
  gallery:["Opening night","Your centerpiece takes the spotlight.","♦"],
  finish:["Made to shine","A new finish for your room.","✧"],
  seed:["First bloom","Something stirs in the planters.","✿"],
  upgrade:["A growing collection","Two new places for favorite cards.","★"],
  rank:["Rising star","A new room rank unlocked.","★"]
};
export function useMoments(ready:boolean,demo:boolean){
  const [queue,play]=useState<string[]>([]);
  const key=demo?"demoIntro":"intro";
  useEffect(()=>{
    if(ready&&!preference(key,"")){play(["intro"]);rememberSetting(key,"seen");}
  },[ready,key]);
  useEffect(()=>{
    if(!queue.length)return;
    const skip=()=>play(q=>q.slice(1));
    function escape(e:KeyboardEvent){if(e.key==="Escape"){e.stopImmediatePropagation();skip();}}
    window.addEventListener("keydown",escape,true);
    const timer=setTimeout(skip,3200);
    return ()=>{clearTimeout(timer);window.removeEventListener("keydown",escape,true);};
  },[queue]);
  function saved(action:string,before:Solo,after:Solo){
    const story=action==="complete"?before.room.project:action;
    const next=stories[story]?[story]:[];
    if(action!=="travel"&&after.room.rank>before.room.rank)next.push("rank");
    if(next.length)play(next);
  }
  const k=queue[0];
  const portal=["link","expand","intro"].includes(k);
  const scene=k&&<aside className={"moment scene-"+k} key={k} aria-live="polite">
    <button onClick={()=>play([])}>Skip</button>
    <svg viewBox="0 0 320 146" aria-hidden="true" stroke="#271939" strokeWidth="3">
      <path fill="#745aa5" d="M12 96V15H308V96Z"/>
      <g className="unfold">{[0,1,2].map(i=><path key={i} fill={i===1?"#f9b977":"#db825d"} d={"M12 "+(96+i*15)+"h296v15H12Z"}/>)}</g>
      {portal?<g><path fill="#6fe2cf" d="M118 96V45Q160 -6 202 45V96Z"/>
      <circle cx="179" cy="41" r="11" fill="#fff2ae"/>
      {[125,149,185].map(x=><g key={x}><path fill="#259575" d={"M"+x+" 95q-15 -57 9 -15q17 -40 4 15Z"}/></g>)}
      <path className="shutter" fill="#ff776d" d="M118 96V45Q160 -6 202 45V96Z"/>
      </g>:<g>
        <path fill="#322350" d="M105 19H213V90H105Z"/>
        <path fill="#965779" d="M105 19H140L110 90H105ZM213 19H178L208 90H213Z"/>
        <path fill="#ffb966" d="M104 96H214V112H104Z"/>
        <g className="prize"><circle cx="159" cy="56" r="31" fill={k==="nook"?"#a4f9db":k==="gallery"?"#ff957a":"#ffda73"}/>
          <text x="159" y="73" textAnchor="middle" fontSize="45" stroke="none" fill="#392360">{stories[k][2]}</text>
        </g>
      </g>}
      <g className="prize"><rect x="45" y="28" width="54" height="75" rx="7" fill="#ffc967"/>
      <text x="72" y="82" textAnchor="middle" fontSize="42" stroke="none" fill="#4f285d">{stories[k][2]}</text></g>
      <g className="reaction"><path fill="#8a61eb" d="M223 127q1 -62 50 -43l16 43Z"/>
      <circle cx="253" cy="63" r="32" fill="#ffc28a"/>
      <path fill="#33234d" d="M218 70Q204 23 243 27L275 14L269 27Q300 23 284 77L263 44L253 56L247 47Z"/>
      <path d="M231 69q6 -10 12 0m13 0q6 -10 12 0m-26 9q8 10 16 0" fill="none"/></g>
    </svg>
    <strong>{stories[k][0]}</strong><small>{stories[k][1]}</small>
  </aside>;
  function journal(s:Solo,slots:number){
    const rooms=[s.room,...(s.other?[s.other.room]:[])];
    const unlocked=new Set(["intro",...rooms.flatMap(r=>r.done)]);
    if(s.other)unlocked.add("link");
    if(slots>2)unlocked.add("upgrade");
    for(const r of rooms){
      if(r.size>1)unlocked.add("expand");
      if(r.rank>1)unlocked.add("rank");
      if(r.finish)unlocked.add("finish");
      if(r.seed)unlocked.add("seed");
    }
    return <details><summary>Scene journal</summary>{[...unlocked].filter(name=>stories[name]).map(name=>
      <button key={name} onClick={()=>play([name])}>Replay · {stories[name][0]}</button>)}</details>;
  }
  return {scene,saved,journal};
}
