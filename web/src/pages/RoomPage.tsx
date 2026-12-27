import "../styles/phase8.css";
import {canExpand,ExpansionDialog} from "../game/Planner";
import {Awards,Requests} from "../game/Requests";
import {Observatory} from "../game/Observatory";
import {Lounge,Goals} from "../game/Lounge";
import {useRoomEffects} from "../game/motion";
import {guestSkills,total,level} from "../game/Skills";
import {Devices,Dock,hasInternet,type Device} from "../game/Devices";
import {Finishes,type FinishSet} from "../game/Finishes";
import {useMoments} from "../game/Moments";
import {initial,preview,sizes,type Solo,type Task} from "../game/solo";
import {World,type Gate,type Mode} from "../game/RoomWorld";
import {pocketAfter,starter,type Addons,type Design} from "../game/world";
import {useEffect, useState, useRef} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../app/auth";
import {CardImage} from "../components/CardImage";
import {apiRequest} from "../lib/api";
import "../styles/room.css";

type Entry = {action:string;at:string;revision:number;slot?:number};
type Room = Design & {solo:Solo;revision:number;slots:(string|null)[];avatar:number;theme:number;events:Entry[]};
type Cards = Record<string,string>;
type Edit = Partial<Design> & {value?:string;surfaces?:FinishSet;action:Task|"reset"|"surfaces"|"dress"|"build"|"place"|"clear"|"avatar"|"theme"|"upgrade";card?:string;slot?:number;style?:number};
type Art = Record<string,{images:Record<string,string>}>;
const base="/api/v1/studio";
const samples:Cards={moon:"Moon hare",sun:"Solar flare",rain:"Cloud skater",ice:"Frost gem",bloom:"Star bloom",leaf:"Fern spirit",nova:"Nova",mist:"Mist",star:"Starfall",orb:"Orbit",day:"Daybreak",dust:"Stardust"};
const marks=["☾","☀","☁","❄","✿","♣","✦","≈","☆","◎","◐","✧"];

const errorText=(e:unknown)=>e instanceof Error?e.message:"Unable to load your room.";

export function RoomPage({demo=false}:{demo?:boolean}){
  const {user}=useAuth();
  return <Shop demo={demo} key={demo?"preview":user?.id}/>;
}

function Shop({demo}:{demo:boolean}){
  const effects=useRoomEffects();
  const [away,travel]=useState<"enter"|"cafe"|"observatory"|"market"|null>(null);
  const [arcade,playArcade]=useState(false);
  const [room,setRoom]=useState<Room|null>(demo?{...starter(),solo:{...initial(),xp:{cards:25}},avatar:0,theme:4,slots:["moon",null],events:[],revision:0}:null);
  const [cards,setCards]=useState<Cards>(demo?samples:{});
  const [art,setArt]=useState<Art>({});
  const [panel,setPanel]=useState<HTMLDivElement|null>(null);
  const gate:Gate=useRef(null);
  const latest=useRef<Room|null>(null);
  const [corner,lockView]=useState(0);
  const [draft,previewDesign]=useState<FinishSet|null>(null);
  const [expanding,expandRoom]=useState(false);
  const [wide,focusRoom]=useState(false);
  const [mode,tab]=useState<Mode>("Walk");
  const [resetEpoch,remount]=useState(0);
  const [device,openDevice]=useState<Device|null>(null);
  const [startQuests,startApp]=useState(false);
  function openApps(d:Device,quests=false){
    if(d==="Computer"&&(!room||!hasInternet(room.solo.here)||!room.layout.some(p=>p.kind==="computer"||p.kind==="laptop")))return;
    startApp(quests);openDevice(d);
  }
  const [questPanel,showQuests]=useState<HTMLDivElement|null>(null);
  const closeDevice=()=>{openDevice(null);playArcade(false);};
  function switchMode(next:Mode|"Travel"|Device){
    closeDevice();focusRoom(false);gate.current?.(next);
  }
  const [addons,extensions]=useState<Addons>({});
  const [slot,select]=useState(demo?1:0);
  const [search,filter]=useState("");
  const [notice,say]=useState("");
  const [busy,lock]=useState(false);
  useEffect(()=>{
    if(demo)return;
    const controller=new AbortController();
    apiRequest<Room & {cards:Cards;addons:Addons}>(base+"/room",{signal:controller.signal})
      .then(({cards,addons,...data})=>{if(controller.signal.aborted)return;extensions(addons);setRoom(decorate(data,addons));setCards(cards);})
      .catch(e=>{if(!controller.signal.aborted)say(errorText(e));});
    return ()=>controller.abort();
  },[demo]);
  function decorate(data:Room,models:Addons){
    for(const wing of [data,data.solo.other]){
      if(!wing)continue;
      for(const piece of [...wing.layout,...((wing===data?data.solo.room:data.solo.other!.room).snapshot??[])]){
        if(models[piece.kind])piece.model=models[piece.kind].model;
      }
    }
    return data;
  }
  const query=room?[...new Set([...room.slots,...room.layout.flatMap(p=>p.display??[])].filter(Boolean))].join("&ids="):"";
  useEffect(()=>{
    if(demo||!query)return;
    const controller=new AbortController();
    const ids=query.split("&ids=");
    const page=(chunk:string[])=>apiRequest<Art>(base+"/page?ids="+chunk.join("&ids="),{signal:controller.signal});
    async function loadArt(){
      const parts:Art[]=[];
      for(let i=0;i<ids.length;i+=9)parts.push(await page(ids.slice(i,i+9)));
      return parts;
    }
    loadArt()
      .then(parts=>{if(!controller.signal.aborted)setArt(Object.assign({},...parts));})
      .catch(()=>{if(!controller.signal.aborted)say("Artwork unavailable. Your cards are still on display.");});
    return ()=>controller.abort();
  },[demo,query]);
  const moments=useMoments(room?.look,addons,demo,effects.reduced);
  if(!room)return <p role="status">{notice||"Opening your shop…"}</p>;
  const {solo}=room,local=solo.room;
  const task=(action:Task,value?:string)=>edit({action,value});
  const size=room.slots.length;
  const filled=room.slots.filter(Boolean).length;
  const available=mode!=="Cards"&&!device?[]:Object.keys(cards).filter(id=>!room.slots.includes(id)&&cards[id].toLowerCase().includes(search.trim().toLowerCase()));
  async function edit(change:Edit){
    if(busy)return false;
    const current=latest.current??room!;
    lock(true);
    try{
      let next:Room;
      if(demo){
        const slots=current.slots.slice();
        if(change.action==="upgrade")slots.push(null,null);
        else if(change.action==="place"||change.action==="clear")slots[slot]=change.card??null;
        const revision=current.revision+1;
        next={...current,slots,revision,events:[{...change,revision,at:new Date().toISOString()},...current.events.slice(0,49)]};
        if(change.look)next.look=change.look;
        if(change.action==="reset")change={...change,layout:[]};
        if(change.layout){
          next.pocket=Object.fromEntries(pocketAfter(current,change.layout));
          const spares=Object.keys(current.solo.drawers??{}).filter(id=>
            !change.layout!.some(p=>p.uid===id)&&!current.solo.other?.layout.some(p=>p.uid===id)&&id.startsWith(current.solo.here+"/"));
          next.layout=change.layout.map(p=>p.kind==="drawer"&&!p.uid?
            {...p,uid:spares.shift()??current.solo.here+"/"+crypto.randomUUID()}:p);
        }
        if(change.action==="avatar"||change.action==="theme")next[change.action]=change.style??0;
        preview(next,change.action,change.value);
        if(change.action==="surfaces"){
          next.solo.room.surfaces=change.surfaces;
          const name=change.value?.trim();
          if(name)next.solo.presets=[{name,surfaces:change.surfaces!},...(next.solo.presets??[]).filter(p=>p.name!==name)];
        }
        guestSkills(next.solo,next.slots,next.layout);
      }else next=await apiRequest<Room>(base+"/room",{method:"PUT",body:JSON.stringify({...change,layout:change.layout?.map(({model,...p})=>p),revision:current.revision})});
      if(!demo)decorate(next,addons);
      latest.current=next;
      setRoom(next);
      if(["place","dress","build"].includes(change.action))effects.cue("paper");
      if(change.action==="surfaces"){previewDesign(null);if(corner&&mode==="Cards")tab("Walk");}
      if(change.action==="reset"){
        closeDevice();previewDesign(null);focusRoom(false);lockView(0);filter("");remount(n=>n+1);tab("Build");
      }
      moments.saved(change.action,current.solo,next.solo);
      if(change.action==="travel"){closeDevice();focusRoom(false);previewDesign(null);tab("Walk");lockView(0);}
      if(change.action==="place"||change.action==="upgrade"){
        const free=next.slots.indexOf(null);
        if(free>=0)select(free);
        filter("");
      }
      const gain=total(next.solo)-total(current.solo);
      say(gain>0?"+"+gain+" XP · Player level "+level(total(next.solo)):change.action==="upgrade"?"New shelf unlocked!":demo?"Preview updated.":"Saved to your room.");
      return true;
    }catch(e){say(errorText(e));return false;}finally{lock(false);}
  }
  async function visit(enter:"enter"|"cafe"|"observatory"|"market"|null){
    if(busy||mode!=="Walk"||draft)return;
    if(await task("visit",enter??"leave")){
      closeDevice();focusRoom(false);travel(enter);
    }
  }
  if(away==="observatory")return <Observatory key={solo.arcade?.stars??0} data={solo.arcade??{}} task={task} busy={busy} notice={notice} leave={()=>void visit(null)}/>;
  if(away)return <Lounge key={away} place={away} travel={visit} layout={room.layout} demo={demo} solo={solo} look={room.look} addons={addons} effects={effects}
    busy={busy} task={task} notice={notice} leave={()=>void visit(null)}/>;
  const cardPicker=<div>
        {room.slots[slot]?<><p>{cards[room.slots[slot]!]}</p><button onClick={()=>edit({action:"clear",slot})}>Remove from display</button></>:<p>Choose a card to display here.</p>}
        <label>Find a card<input type="search" value={search} onChange={e=>filter(e.target.value)} placeholder="Name, set or number"/></label>
        <div className="shop-list">{available.slice(0,30).map(id=><button key={id} onClick={()=>edit({action:"place",slot,card:id})}>{cards[id]}</button>)}</div>
        {available.length>30&&<small>First 30 of {available.length}. Type to narrow the list.</small>}
        {!available.length&&<p>{search?"No matching cards.":"No spare cards. Remove one from display or add to your collection."}</p>}
        </div>;
  const style="arcade starlight-home";
  const newcomer=!local.project&&!local.done.length;
  const bonds=Object.values(solo.arcade?.bonds??{}).join("").length;
  return <section className={"fox-shop night-house studio33 "+(effects.reduced?"still-room ":"")+style+(wide?" wide-room":"")+" sky-4 fur-"+room.avatar}>
    {!device&&moments.scene}
    {expanding&&<ExpansionDialog solo={solo} layout={room.layout} task={task} busy={busy} close={()=>expandRoom(false)} notice={notice}/>}
    {(device||arcade)&&<Devices goals={<><Goals data={solo.arcade??{}}/><Requests solo={solo} task={task} busy={busy} layout={room.layout}/></>} lounge={<section>
      <h3>Starlight City</h3>
      <button className="city-stop neon-stop" aria-label="Visit Lantern Market" disabled={busy||mode!=="Walk"||!!draft} onClick={()=>visit("market")}>
        <span aria-hidden="true">✧</span><strong>Visit Lantern Market</strong><small>Meet neighbors · Light the lanterns</small></button>
      <button className="city-stop neon-stop" aria-label="Visit Arcade Lounge" disabled={busy||mode!=="Walk"||!!draft} onClick={()=>visit("enter")}>
        <span aria-hidden="true">✦</span><strong>Visit Arcade Lounge</strong><small>Puzzle cabinets · Pip’s prizes</small></button>
      <button className="city-stop moon-stop" aria-label="Visit Card Café" disabled={busy||mode!=="Walk"||!!draft} onClick={()=>visit("cafe")}>
        <span aria-hidden="true">☾</span><strong>Visit Card Café</strong><small>Five Stars · Star Draft · Mina</small></button>
      <button className="city-stop neon-stop" aria-label="Visit Observatory" disabled={busy||mode!=="Walk"||!!draft} onClick={()=>visit("observatory")}>
        <span aria-hidden="true">✧</span><strong>Visit Observatory</strong><small>Three star charts · Orbit hints</small></button>
      <p>{mode!=="Walk"||draft?"Finish or discard your preview and switch to Walk before traveling.":"Solo games, card practice and prizes. Your room stays as you left it."}</p>
    </section>} effects={effects} arcade={arcade} inventory={<section>
      <h3>In your pocket</h3>
      {Object.entries(room.pocket??{}).some(([,n])=>n>0)?
        Object.entries(room.pocket??{}).filter(([,n])=>n>0).map(([kind,n])=><p key={kind}>{kind} × {n}</p>):
        <p>Pocket an item in Build to store it here.</p>}
      <h3>{solo.here==="shop"?"Home shop":"Greenhouse"}</h3>
      <p>{room.layout.length} furnishings · {filled}/{size} wall cards</p>
    </section>} solo={solo} task={task} achievements={<section className="room-awards">
      {[
        ["Moon reader",local.done.includes("nook")||solo.other?.room.done.includes("nook")],
        ["Gallery curator",local.done.includes("gallery")||solo.other?.room.done.includes("gallery")],
        ["Growing collection",size>2],["Second home",!!solo.other],
        ["Room to grow",local.size>1||(solo.other?.room.size??1)>1]
      ].map(([name,earned])=><p key={String(name)}><strong>{earned?"★":"☆"} {name}</strong> · {earned?"Earned":"Locked"}</p>)}
      <Awards solo={solo} task={task} busy={busy}/>
    </section>} roomName={solo.here==="shop"?"Home shop":"Greenhouse"} resetRoom={()=>void edit({action:"reset",value:solo.here})}
      display={<><label>Display spot<select value={slot} onChange={e=>{select(+e.target.value);filter("");}}>
        {room.slots.map((id,i)=><option key={i} value={i}>{i+1} · {id?cards[id]:"Empty"}</option>)}
      </select></label>
      {filled===size&&size<12&&<button onClick={()=>edit({action:"upgrade"})}>Expand shelf</button>}
      {room.slots[slot]&&<small>Choosing a card replaces this spot. Both cards stay in your collection.</small>}
      {cardPicker}</>} startQuests={startQuests} device={device??"Phone"} close={closeDevice} quests={showQuests} walk={mode==="Walk"} go={switchMode}
      rank={local.rank} notice={notice} busy={busy} destination={solo.other?(solo.here==="shop"?"greenhouse":"card shop"):""}
      scene={moments.scene} journal={moments.journal(solo,size)}
      lighting={<fieldset disabled={busy||!!draft}>
        <legend>Studio lighting &amp; style</legend>
        <button disabled={!room.layout.some(p=>p.kind==="lamp")} onClick={()=>task("light")}>{local.light?"Lights off":"Lights on"}</button>
        {draft&&<p>Finish your room preview to change lighting.</p>}
      </fieldset>}
      activity={<section><h3>Recent changes ({room.events.length})</h3>
        {!room.events.length&&<p>No changes yet.</p>}
        {room.events.map(e=><p key={e.revision}>{e.action}{e.slot!=null?" · Spot "+(e.slot+1):""} · {new Date(e.at).toLocaleString()}</p>)}
      </section>}/>}
    <div className="shop-top"><div><strong>{demo?"Guest preview · Changes reset on exit":"Private room · Only you can see it"}</strong>
      <h1>{solo.here==="shop"?"Starlight Card Shop":"Starlight Greenhouse"}</h1></div>
      <nav>{demo?<Link to="/play">Sign in to play</Link>:<><Link to="/scan">Scan a card</Link><Link to="/collection">Collection</Link></>}</nav></div>
    <div className="house-bar">
      <div><strong>{solo.here==="shop"?"Card shop":"Greenhouse"} · Rank {local.rank}</strong><small>Player level {level(total(solo))} / 99</small><small>{sizes[local.size-1].join(" × ")} tiles · {solo.other?"2 rooms":"1 room"}</small></div>
      <button disabled={busy} onClick={()=>{
        focusRoom(false);gate.current?.("Phone");
      }}>Phone · Quests</button>
      <button aria-pressed={wide} disabled={mode!=="Walk"} onClick={()=>focusRoom(!wide)}>{wide?"Show tools":"Focus room"}</button>
      <details><summary>Floor plan</summary><p>★ Card shop {solo.other?" — "+solo.link+" — Greenhouse":" · Earn a permit to connect a greenhouse"}</p>
        {solo.other&&<button disabled={busy} onClick={()=>gate.current?.("Travel")}>{solo.here==="shop"?"Enter greenhouse":"Go home"}</button>}
      </details>
    </div>
    {draft&&<Finishes slots={room.slots.map((id,i)=>id?cards[id]:"Spot "+(i+1))} lockView={lockView} showcase={local.showcase} port={solo.ports?.[solo.here]??local.entry??["front",8]} value={draft} change={previewDesign} cancel={()=>previewDesign(null)} busy={busy}
      bounds={sizes[local.size-1]} presets={solo.presets??[]} save={name=>void edit({action:"surfaces",surfaces:draft,value:name})}/>}
    <div className="shop-grid">
      <div>
        <div className="mode-tabs">{(["Walk","Character","Build","Cards"] as const).map(name=>
          <button key={name} disabled={busy} aria-pressed={mode===name} onClick={()=>switchMode(name==="Cards"&&mode==="Cards"?"Walk":name)}>{name}</button>)}</div>
        <World advanced={()=>{previewDesign(local.surfaces??{});requestAnimationFrame(()=>document.querySelector(".finish-bar")?.scrollIntoView?.({block:"start"}));}} effects={effects} playArcade={()=>playArcade(true)} cardNames={cards} renderCard={id=>demo?<span className={"sample-art art-"+id}>{marks[Object.keys(samples).indexOf(id)]}</span>:
          art[id]?<CardImage name={cards[id]} imageUris={art[id].images} retry={false}/>:<span>★</span>} openApps={openApps} deviceOpen={!!device||arcade||expanding} questPanel={questPanel} closeDevice={closeDevice} dock={<>
            <Dock open={openApps}/>
            {mode==="Walk"&&!device&&!arcade&&!draft&&!moments.scene&&canExpand(solo)&&
              <button className="expand-ready" aria-haspopup="dialog" disabled={busy} onClick={()=>expandRoom(true)}>
                <b aria-hidden="true">!</b> Expand room
              </button>}
          </>} previewing={!!draft} saveWindows={surfaces=>edit({action:"surfaces",surfaces})} framed={room.slots.map((id,i)=>id?(demo?<span className={"sample-art art-"+id}>{marks[Object.keys(samples).indexOf(id)]}</span>:
          art[id]?<CardImage name={cards[id]} imageUris={art[id].images} retry={false}/>:<span>★</span>):<span>{i+1}</span>)} lock={mode==="Character"||mode==="Cards"&&!draft?0:corner} lockView={lockView} key={solo.here+":"+resetEpoch} gate={gate} solo={draft?{...solo,room:{...local,surfaces:draft}}:solo} task={task} filled={filled} tab={next=>{tab(next);if(next!=="Walk")focusRoom(false);}} panel={panel} design={room} mode={mode} theme={4} busy={busy} addons={addons}
          save={value=>edit({action:value.look?"dress":"build",...value})}>

          <div className={"shop-shelves"+(size>6?" double":"")}>
            {room.slots.map((id,n)=><button data-spot={id?"filled":"empty"} key={n+":"+id} disabled={busy||mode==="Build"} aria-pressed={slot===n} aria-expanded={mode==="Cards"&&slot===n}
              aria-label={"Spot "+(n+1)+": "+(id?cards[id]:"empty")} onClick={()=>{
                if(mode==="Cards"&&slot===n){switchMode("Walk");return;}
                select(n);filter("");say("");gate.current?.("Cards");
              }}>
              {id?(demo?<span className={"sample-art art-"+id}>{marks[Object.keys(samples).indexOf(id)]}</span>:
                art[id]?<CardImage name={cards[id]} imageUris={art[id].images} retry={false}/>:<span>★</span>):<span>+</span>}
              <small>{id?cards[id].split(" · ")[0]:"Spot "+(n+1)}</small>
            </button>)}
          </div>
        </World>
        <div className="shop-goal"><strong>{filled}/{size} displayed</strong>
          <progress value={filled} max={size}/>
          {size===12?"Largest shelf unlocked":filled===size?<button disabled={busy} onClick={()=>edit({action:"upgrade"})}>Expand for free</button>:"Fill the shelf to add card slots"}</div>
      </div>
      <fieldset disabled={busy} className="shop-panel">
        {mode!=="Walk"&&<h2>{mode==="Cards"?"Spot "+(slot+1):mode==="Build"?"Room builder":"Your character"}</h2>}
        {mode!=="Cards"&&mode!=="Walk"&&<p>{mode==="Build"?"Use the tools in this panel to move, rotate or add furniture.":"Mix hair, clothes and accessories in this panel."}</p>}
        {mode==="Walk"&&!draft&&<aside className="welcome-card">
          <small>✦ {newcomer?"START HERE":"STARLIGHT CITY"}</small>
          <h2>{newcomer?"Make this place yours":"Lantern Market"}</h2>
          <p>{newcomer?"Tap the floor to walk. Tap a visitor to chat. Try a first project with free prints.":"Open Phone → Travel to meet neighbors and light the lanterns."}</p>
          {newcomer?<button onClick={()=>gate.current?.("Phone")}>Pick a first project</button>:<>
            <progress aria-label="Neighbor stories" max={9} value={bonds}/><small>{bonds} of 9 chapters</small></>}
        </aside>}
        <div ref={setPanel}/>
        {mode==="Cards"&&!device&&cardPicker}
        <div role="status">{busy?"Saving…":notice}</div>
      </fieldset>
    </div>
    <p>Display only. Cards stay in your collection. A scan does not verify ownership or create a digital asset.</p>
  </section>;
}
