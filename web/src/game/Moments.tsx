import {Cinematic,type Story} from "./Cinematic";
import type {Look,Addons} from "./world";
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
export function useMoments(look:Look|undefined,addons:Addons,demo:boolean,reduced:boolean){
  const ready=!!look;
  const [queue,play]=useState<string[]>([]);
  const key=demo?"demoIntro":"intro";
  useEffect(()=>{
    if(ready&&!preference(key,"")){play(["intro"]);rememberSetting(key,"seen");}
  },[ready,key]);
  useEffect(()=>{
    if(!queue.length)return;

    function escape(e:KeyboardEvent){if(e.key==="Escape"){e.stopImmediatePropagation();play(q=>q.slice(1));}}
    window.addEventListener("keydown",escape,true);
    return ()=>window.removeEventListener("keydown",escape,true);
  },[queue]);
  function saved(action:string,before:Solo,after:Solo){
    const story=action==="complete"?before.room.project:action;
    const next=Object.hasOwn(stories,story)?[story]:[];
    if(action!=="travel"&&after.room.rank>before.room.rank)next.push("rank");
    if(next.length)play(next);
  }
  const k=queue[0];
  const scene=k&&look&&<aside className={"moment scene-"+k} key={k} aria-live="polite">
    <button onClick={()=>play([])}>Skip</button>
    <Cinematic story={k as Story} look={look} addons={addons} reduced={reduced} done={()=>play(q=>q.slice(1))}/>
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
