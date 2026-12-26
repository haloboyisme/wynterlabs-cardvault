import {World,type Mode} from "../game/RoomWorld";
import {pocketAfter,starter,type Addons,type Design} from "../game/world";
import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../app/auth";
import {CardImage} from "../components/CardImage";
import {apiRequest} from "../lib/api";
import "../styles/room.css";

type Entry = {action:string;at:string;revision:number;slot?:number};
type Room = Design & {revision:number;slots:(string|null)[];avatar:number;theme:number;events:Entry[]};
type Cards = Record<string,string>;
type Edit = Partial<Design> & {action:"dress"|"build"|"place"|"clear"|"avatar"|"theme"|"upgrade";card?:string;slot?:number;style?:number};
type Art = Record<string,{images:Record<string,string>}>;
const base="/api/v1/studio";
const samples:Cards={moon:"Moon hare",sun:"Solar flare",rain:"Cloud skater",ice:"Frost gem",bloom:"Star bloom",leaf:"Fern spirit"};
const marks=["☾","☀","☁","❄","✿","♣"];

const themes=["Twilight","Lagoon","Apricot"];
const errorText=(e:unknown)=>e instanceof Error?e.message:"Unable to load your room.";

export function RoomPage({demo=false}:{demo?:boolean}){
  const {user}=useAuth();
  return <Shop demo={demo} key={demo?"preview":user?.id}/>;
}

function Shop({demo}:{demo:boolean}){
  const [room,setRoom]=useState<Room|null>(demo?{...starter(),avatar:0,theme:0,slots:["moon",null],events:[],revision:0}:null);
  const [cards,setCards]=useState<Cards>(demo?samples:{});
  const [art,setArt]=useState<Art>({});
  const [panel,setPanel]=useState<HTMLDivElement|null>(null);
  const [mode,tab]=useState<Mode>("Cards");
  const [addons,extensions]=useState<Addons>({});
  const [slot,select]=useState(demo?1:0);
  const [search,filter]=useState("");
  const [notice,say]=useState("");
  const [busy,lock]=useState(false);
  useEffect(()=>{
    if(demo)return;
    const controller=new AbortController();
    apiRequest<Room & {cards:Cards;addons:Addons}>(base+"/room",{signal:controller.signal})
      .then(({cards,addons,...data})=>{extensions(addons);setRoom(data);setCards(cards);})
      .catch(e=>{if(!controller.signal.aborted)say(errorText(e));});
    return ()=>controller.abort();
  },[demo]);
  const query=room?.slots.filter(Boolean).join("&ids=");
  useEffect(()=>{
    if(demo||!query)return;
    const controller=new AbortController();
    apiRequest<Art>(base+"/page?ids="+query,{signal:controller.signal}).then(setArt)
      .catch(()=>{if(!controller.signal.aborted)say("Artwork unavailable. Your cards are still on display.");});
    return ()=>controller.abort();
  },[demo,query]);
  if(!room)return <p role="status">{notice||"Opening your shop…"}</p>;
  const current=room;
  const size=room.slots.length;
  const filled=room.slots.filter(Boolean).length;
  const available=Object.keys(cards).filter(id=>!room.slots.includes(id)&&cards[id].toLowerCase().includes(search.trim().toLowerCase()));
  async function edit(change:Edit){
    if(busy)return false;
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
        if(change.layout){
          next.pocket=Object.fromEntries(pocketAfter(current,change.layout));
          next.layout=change.layout;
        }
        if(change.action==="avatar"||change.action==="theme")next[change.action]=change.style??0;
      }else next=await apiRequest<Room>(base+"/room",{method:"PUT",body:JSON.stringify({...change,revision:current.revision})});
      setRoom(next);
      if(change.action==="place"||change.action==="upgrade"){
        const free=next.slots.indexOf(null);
        if(free>=0)select(free);
        filter("");
      }
      say(change.action==="upgrade"?"New shelf unlocked!":demo?"Preview updated.":"Saved to your room.");
      return true;
    }catch(e){say(errorText(e));return false;}finally{lock(false);}
  }
  return <section className={"fox-shop sky-"+room.theme+" fur-"+room.avatar}>
    <div className="shop-top"><div><strong>{demo?"Guest preview · Changes reset on exit":"Private room · Only you can see it"}</strong>
      <h1>Starlight Card Shop</h1></div>
      <nav>{demo?<Link to="/play">Sign in to play</Link>:<><Link to="/scan">Scan a card</Link><Link to="/collection">Collection</Link></>}</nav></div>
    <div className="shop-grid">
      <div>
        <div className="mode-tabs">{(["Walk","Character","Build","Cards"] as const).map(name=>
          <button key={name} disabled={busy} aria-pressed={mode===name} onClick={()=>tab(name)}>{name}</button>)}</div>
        <World tab={tab} panel={panel} design={room} mode={mode} theme={room.theme} busy={busy} addons={addons}
          save={value=>edit({action:value.look?"dress":"build",...value})}>
          <div className="shop-rank">★ Level {size/2} / 3</div>
          <div className="shop-shelves">
            {room.slots.map((id,n)=><button data-spot={id?"filled":"empty"} key={n} disabled={busy} aria-pressed={slot===n}
              aria-label={"Spot "+(n+1)+": "+(id?cards[id]:"empty")} onClick={()=>{select(n);filter("");say("");tab("Cards");}}>
              {id?(demo?<span className={"sample-art art-"+id}>{marks[Object.keys(samples).indexOf(id)]}</span>:
                art[id]?<CardImage name={cards[id]} imageUris={art[id].images} retry={false}/>:<span>★</span>):<span>+</span>}
              <small>{id?cards[id].split(" · ")[0]:"Spot "+(n+1)}</small>
            </button>)}
          </div>
        </World>
        <div className="shop-goal"><strong>{filled}/{size} displayed</strong>
          <progress value={filled} max={size}/>
          {size===6?"Largest room unlocked":filled===size?<button disabled={busy} onClick={()=>edit({action:"upgrade"})}>Expand for free</button>:"Fill the shelf to expand"}</div>
      </div>
      <fieldset disabled={busy} className="shop-panel">
        <h2>{mode==="Cards"?"Spot "+(slot+1):mode==="Walk"?"Explore your room":mode==="Build"?"Room builder":"Your character"}</h2>
        {mode!=="Cards"&&<p>{mode==="Walk"?"Pick a destination on the floor. Your character walks around furniture.":mode==="Build"?"Use the tools in this panel to move, rotate or add furniture.":"Mix hair, clothes and accessories in this panel."}</p>}
        <div ref={setPanel}/>
        <div hidden={mode!=="Cards"}>
        {room.slots[slot]?<><p>{cards[room.slots[slot]!]}</p><button onClick={()=>edit({action:"clear",slot})}>Remove from display</button></>:<p>Choose a card to display here.</p>}
        <label>Find a card<input type="search" value={search} onChange={e=>filter(e.target.value)} placeholder="Name, set or number"/></label>
        <div className="shop-list">{available.slice(0,30).map(id=><button key={id} onClick={()=>edit({action:"place",slot,card:id})}>{cards[id]}</button>)}</div>
        {available.length>30&&<small>First 30 of {available.length}. Type to narrow the list.</small>}
        {!available.length&&<p>{search?"No matching cards.":"No spare cards. Remove one from display or add to your collection."}</p>}
        </div>
        <div role="status">{busy?"Saving…":notice}</div>
        <details><summary>Customize shop</summary>
          {(["theme"] as const).map(action=><label key={action}>Room color
            <select value={room[action]} onChange={e=>edit({action,style:Number(e.target.value)})}>
              {themes.map((name,n)=><option key={name} value={n}>{name}</option>)}
            </select></label>)}
        </details>
        <details><summary>Recent changes ({room.events.length})</summary>
          {!room.events.length&&<p>No changes yet.</p>}
          {room.events.map(e=><p key={e.revision}>{e.action}{e.slot!=null?" · Spot "+(e.slot+1):""} · {new Date(e.at).toLocaleString()}</p>)}
        </details>
      </fieldset>
    </div>
    <p>Display only. Cards stay in your collection. A scan does not verify ownership or create a digital asset.</p>
  </section>;
}
