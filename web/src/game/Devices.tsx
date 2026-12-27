import type {Effects} from "./motion";
import {Skills} from "./Skills";
import type {Solo,TaskFn} from "./solo";
import {useEffect,useLayoutEffect,useRef,useState,type ReactNode} from "react";

import {Journal,StoryRing} from "./Journal";
const icons={
  Inventory:"M4 7h16v14H4zM8 7V3h8v4M4 12h16m-10 3h4",
  Phone:"M8 2h8q2 0 2 2v16q0 2-2 2H8q-2 0-2-2V4q0-2 2-2ZM10 5h4m-3 14h2",
  Computer:"M3 4h18v13H3zM12 17v4m-5 0h10",
  Achievements:"M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
  Quests:"M5 21V3m0 1q4-3 8 0t7 0v10q-4 3-7 0t-8 0",
  Skills:"M3 19h18M5 16v-4h3v4M11 16V8h3v8M17 16V3h3v13",
  Games:"M8 6h8q4 0 5 6l1 5q-1 5-6-1H8q-5 6-6 1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.1m2-2h.1",
  Journal:"M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  Travel:"M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15",
  Lighting:"M9 17q0-2-2-4a7 7 0 1 1 10 0q-2 2-2 4zM10 21h4",
  Activity:"M2 12h5l3-8 4 16 3-8h5",
  Settings:"M3 6h18M3 12h18M3 18h18M8 3v6m8 0v6m-9 0v6",
  Display:"M5 4h14v16H5zM8 7h8v7H8zm0 10h5"
};
export type Device="Phone"|"Computer";
type App=Exclude<keyof typeof icons,Device>;
function Icon({name}:{name:keyof typeof icons}){
  return <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d={icons[name]}/></svg>;
}

// Location IDs determine connectivity independently of the room theme.
export function hasInternet(place:string){
  return ["shop","house","cafe","arcade"].includes(place);
}
export function Dock({open}:{open:(d:"Phone")=>void}){
  return <div className="device-dock">
    <button aria-label="Phone" title="Phone" aria-haspopup="dialog" onClick={()=>open("Phone")}><Icon name="Phone"/><span>Phone</span></button>
  </div>;
}

function shuffle(){
  const cards=["☾","✿","♣","☀","☾","✿","♣","☀"];
  for(let i=cards.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  return cards;
}
export function Pairs({solo,task,busy}:{solo:Solo;task:TaskFn;busy:boolean}){
  const [deck,deal]=useState(()=>solo.round?Array.from(solo.round.deck,k=>["☾","✿","♣","☀"][+k]):shuffle()),[up,flip]=useState<number[]>([]),[found,keep]=useState<number[]>([]),[turns,count]=useState(0);
  useEffect(()=>{
    if(up.length!==2)return;
    const timer=setTimeout(()=>flip([]),850);
    return ()=>clearTimeout(timer);
  },[up]);
  function reveal(i:number){
    if(up.length===2||up.includes(i)||found.includes(i))return;
    if(up.length){
      count(turns+1);
      if(deck[up[0]]===deck[i]){keep([...found,up[0],i]);flip([]);return;}
    }
    flip([...up,i]);
  }
  return <section><h3>Cosmic Pairs</h3><p role="status">{found.length===8?"All four pairs found!":found.length/2+" / 4 pairs"} · {turns} {turns===1?"turn":"turns"}</p>
    <div className="pair-grid">{deck.map((symbol,i)=>{
      const visible=up.includes(i)||found.includes(i);
      return <button key={i} aria-label={"Tile "+(i+1)+(visible?" "+symbol:"")} aria-pressed={visible} disabled={found.includes(i)} onClick={()=>reveal(i)}>{visible?symbol:"?"}</button>;
    })}</div>
    {solo.round?<><p>XP round · Match all four pairs</p>
      {found.length===8&&<button disabled={busy} onClick={()=>task("pairs",solo.round!.id+":"+found.join(""))}>Claim Games XP</button>}</>:
      <><small>Practice · {solo.wins??0} XP rounds won</small>
      <button onClick={()=>{deal(shuffle());count(0);flip([]);keep([]);}}>New round</button></>}
    <button disabled={busy} onClick={()=>task("deal")}>{solo.round?"Restart XP round":"Play for XP"}</button>
  </section>;
}

function Settings({roomName,resetRoom}:{roomName:string;resetRoom:()=>void}){
  const [confirm,warn]=useState(false);
  return <section>
    <h3>{roomName}</h3>
    {confirm?<><p role="alert"><strong>Reset this room? This cannot be undone.</strong></p>
      <p>All furniture goes to Pocket with drawer contents intact. Windows and décor are packed together. Unsaved edits will be lost.</p>
      <p>Room connections, card displays, progress and other rooms stay safe.</p>
      <button onClick={()=>warn(false)}>Cancel</button>
      <button onClick={resetRoom}>Reset and pocket items</button>
    </>:<button onClick={()=>warn(true)}>Reset room</button>}
  </section>;
}

type Props={lounge:ReactNode;goals:ReactNode;effects:Effects;arcade:boolean;inventory:ReactNode;solo:Solo;task:TaskFn;achievements:ReactNode;display:ReactNode;roomName:string;resetRoom:()=>void;scene:ReactNode;startQuests:boolean;device:Device;close:()=>void;quests:(target:HTMLDivElement|null)=>void;walk:boolean;go:(target:Device|"Walk"|"Cards"|"Travel")=>void;
  journal:ReactNode;lighting:ReactNode;activity:ReactNode;destination:string;rank:number;notice:string;busy:boolean};
export function Devices({lounge,goals,effects,arcade,inventory,solo,task,achievements,display,roomName,resetRoom,scene,startQuests,device,close,quests,walk,go,journal,lighting,activity,destination,rank,notice,busy}:Props){
  const [historyOnly,setHistoryOnly]=useState(false);
  const [app,launch]=useState<App|null>(arcade?"Games":startQuests&&device==="Phone"?"Quests":null);
  const dialog=useRef<HTMLDialogElement>(null),title=useRef<HTMLHeadingElement>(null);
  const pc=device==="Computer";
  const label=arcade?"Arcade":device;
  const apps:App[]=["Inventory","Skills","Achievements","Games","Journal","Travel","Display"];
  if(pc)apps.push("Lighting","Activity");else {apps.unshift("Quests");apps.push("Settings");}
  useLayoutEffect(()=>{
    const el=dialog.current!;
    el.showModal?.();
    return ()=>el.close?.();
  },[]);
  useLayoutEffect(()=>{title.current?.focus();dialog.current?.scrollTo?.(0,0);},[app]);
  return <dialog className={"orbit-os shop-panel "+(pc?"desktop":"handset")} aria-label={label}
    ref={dialog} open={!HTMLDialogElement.prototype.showModal} onCancel={e=>{e.preventDefault();close();}}>
    <header><Icon name={arcade?"Games":device}/><strong>STARLIGHT / {label}</strong><button aria-label={"Close "+label} onClick={close}>×</button></header>
    <h2 ref={title} tabIndex={-1}>{app??"My apps"}</h2>
    {!app&&<><small>Room rank {rank} · {pc?"Desktop edition":"Pocket edition"}</small>
      <div className="app-grid">{apps.map(name=><button key={name} onClick={()=>{
        if(name==="Quests"&&!walk){go(device);return;}
        setHistoryOnly(false);launch(name);
      }}>{name==="Journal"?<StoryRing solo={solo}/>:<Icon name={name}/>}{name}</button>)}</div></>}
    {app==="Achievements"&&achievements}
    {!pc&&app==="Quests"&&<><fieldset disabled={busy}><div ref={quests}/>{Object.values(solo.arcade?.bonds??{}).join("").length<9&&<details className="quest-fold">
        <summary>Lantern Market · Meet the neighbors</summary><p>Visit each stall. Help neighbors in your shop and light the lanterns to finish their stories. Each chapter earns 50 Projects XP and one ticket.</p>
        <button onClick={()=>launch("Travel")}>Choose destination</button></details>}{goals}<button className="journal-link" onClick={()=>{setHistoryOnly(true);launch("Journal");}}>View completed quests in Journal</button></fieldset>{scene}</>}
    {app==="Inventory"&&inventory}
    {app==="Skills"&&<Skills solo={solo}/>}
    {app==="Games"&&<Pairs key={solo.round?.id??"practice"} solo={solo} task={task} busy={busy}/>}
    {app==="Journal"&&<>{!pc&&walk&&<button onClick={()=>launch("Quests")}>View active quests</button>}<Journal solo={solo} completed={historyOnly}/><div onClick={e=>{if((e.target as Element).closest("button"))close();}}>{journal}</div></>}
    {app==="Travel"&&<section><h3>My rooms</h3>{destination?<button onClick={()=>go("Travel")}>Visit {destination}</button>:<p>Complete a quest and connect the greenhouse to visit it.</p>}
      {!pc&&lounge}</section>}
    {app==="Display"&&<fieldset disabled={busy}>{display}</fieldset>}
    {!pc&&app==="Settings"&&<fieldset disabled={busy}><label><input type="checkbox" checked={effects.reduced} disabled={effects.system} onChange={e=>effects.motion(e.target.checked)}/> Reduce motion</label>
      <label>Sound effects · {effects.volume}%<input type="range" min="0" max="100" value={effects.volume} onChange={e=>effects.volumeTo(+e.target.value)}/></label>
      <Settings roomName={roomName} resetRoom={resetRoom}/></fieldset>}
    {app==="Lighting"&&lighting}
    {app==="Activity"&&activity}
    {app&&<footer>{!arcade&&<button onClick={()=>launch(null)}>← All apps</button>}<small role="status">{busy?"Saving…":notice}</small></footer>}
  </dialog>;
}
