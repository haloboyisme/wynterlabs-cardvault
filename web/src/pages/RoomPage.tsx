import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../app/auth";
import {CardImage} from "../components/CardImage";
import {apiRequest} from "../lib/api";
import "../styles/room.css";

type Entry = {action:string;at:string;revision:number;slot?:number};
type Room = {revision:number;slots:(string|null)[];avatar:number;theme:number;events:Entry[]};
type Cards = Record<string,string>;
type Edit = {action:"place"|"clear"|"avatar"|"theme"|"upgrade";card?:string;slot?:number;style?:number};
type Art = Record<string,{images:Record<string,string>}>;
const base="/api/v1/studio";
const samples:Cards={moon:"Moon hare",sun:"Solar flare",rain:"Cloud skater",ice:"Frost gem",bloom:"Star bloom",leaf:"Fern spirit"};
const marks=["☾","☀","☁","❄","✿","♣"];
const avatars=["Ember","Glacier","Plum"];
const themes=["Twilight","Lagoon","Apricot"];
const errorText=(e:unknown)=>e instanceof Error?e.message:"Unable to load your room.";

function Keeper({avatar}:{avatar:number}){
  return <svg className="keeper" role="img" aria-label={avatars[avatar]+" the shopkeeper"} viewBox="0 0 200 230">
    <g stroke="#261838" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
      <ellipse cx="100" cy="213" rx="85" ry="11" fill="#29193455" stroke="none"/>
      <path fill="currentColor" d="M114 194Q153 177 175 120Q218 199 140 205Z"/>
      <path fill="#fff1cb" d="M159 153L171 155L184 143L175 120Z"/>
      <path fill="#443672" d="M59 152L47 210H149L137 152Z"/>
      <path fill="#ffbe58" d="M72 151L100 202L128 151Z"/>
      <path fill="currentColor" d="M29 87L20 15Q50 20 71 45Q99 34 126 45Q156 19 180 15L170 90L187 119Q153 170 100 166Q49 170 12 119Z"/>
      <path fill="#27183a33" stroke="none" d="M168 85L182 119Q145 167 95 162L128 132Z"/>
      <path fill="#ff9d9c" stroke="none" d="M36 37L61 54L39 70ZM164 37L139 54L161 70Z"/>
      <path fill="#fff1d4" stroke="none" d="M20 119Q53 107 83 124Q100 133 117 124Q147 107 180 119Q111 204 20 119"/>
      {[66,134].map(x=><g key={x}><ellipse cx={x} cy="98" rx="10" ry="17" fill="#35214e"/><circle cx={x-3} cy="91" r="5" fill="white" stroke="none"/></g>)}
      <path fill="#251733" d="M94 119H106L100 124Z"/><path fill="none" strokeWidth="4" d="M88 133Q94 140 100 131Q106 140 112 133"/>
      <path fill="#62e2da" d="M51 147L102 166L145 147L151 167L101 186L47 167Z"/>
      <path fill="#ffe38b" d="M100 157L114 174L100 191L86 174Z"/>
      <path fill="#fff3dd" d="M40 209Q41 177 70 188L79 209ZM121 209L130 188Q159 177 160 209Z"/>
    </g>
  </svg>;
}

export function RoomPage({demo=false}:{demo?:boolean}){
  const {user}=useAuth();
  return <Shop demo={demo} key={demo?"preview":user?.id}/>;
}

function Shop({demo}:{demo:boolean}){
  const [room,setRoom]=useState<Room|null>(demo?{avatar:0,theme:0,slots:["moon",null],events:[],revision:0}:null);
  const [cards,setCards]=useState<Cards>(demo?samples:{});
  const [art,setArt]=useState<Art>({});
  const [slot,select]=useState(demo?1:0);
  const [search,filter]=useState("");
  const [notice,say]=useState("");
  const [busy,lock]=useState(false);
  useEffect(()=>{
    if(demo)return;
    const controller=new AbortController();
    apiRequest<Room & {cards:Cards}>(base+"/room",{signal:controller.signal})
      .then(({cards,...data})=>{setRoom(data);setCards(cards);})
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
    if(busy)return;
    lock(true);
    try{
      let next:Room;
      if(demo){
        const slots=current.slots.slice();
        if(change.action==="upgrade")slots.push(null,null);
        else if(change.action==="avatar"||change.action==="theme"){
          // Cosmetic choices are applied below without touching the shelf.
        }else slots[slot]=change.card??null;
        const revision=current.revision+1;
        next={...current,slots,revision,events:[{...change,revision,at:new Date().toISOString()},...current.events.slice(0,49)]};
        if(change.action==="avatar"||change.action==="theme")next[change.action]=change.style??0;
      }else next=await apiRequest<Room>(base+"/room",{method:"PUT",body:JSON.stringify({...change,revision:current.revision})});
      setRoom(next);
      if(change.action==="place"||change.action==="upgrade"){
        const free=next.slots.indexOf(null);
        if(free>=0)select(free);
        filter("");
      }
      say(change.action==="upgrade"?"New shelf unlocked!":demo?"Preview updated.":"Saved to your room.");
    }catch(e){say(errorText(e));}finally{lock(false);}
  }
  return <section className={"fox-shop sky-"+room.theme+" fur-"+room.avatar}>
    <div className="shop-top"><div><strong>{demo?"Guest preview · Changes reset on exit":"Private room · Only you can see it"}</strong>
      <h1>Starlight Card Shop</h1></div>
      <nav>{demo?<Link to="/play">Sign in to play</Link>:<><Link to="/scan">Scan a card</Link><Link to="/collection">Collection</Link></>}</nav></div>
    <div className="shop-grid">
      <div>
        <div className="shop-scene">
          <div className="shop-window" aria-hidden="true"><b>✦</b>　✧　 ✦</div>
          <div className="shop-awning" aria-hidden="true"/>
          <div className="shop-rank">★ Level {size/2} / 3</div>
          <Keeper avatar={room.avatar}/>
          <div className="shop-shelves">
            {room.slots.map((id,n)=><button key={n} disabled={busy} aria-pressed={slot===n}
              aria-label={"Spot "+(n+1)+": "+(id?cards[id]:"empty")} onClick={()=>{select(n);filter("");say("");}}>
              {id?(demo?<span className={"sample-art art-"+id}>{marks[Object.keys(samples).indexOf(id)]}</span>:
                art[id]?<CardImage name={cards[id]} imageUris={art[id].images} retry={false}/>:<span>★</span>):<span>+</span>}
              <small>{id?cards[id].split(" · ")[0]:"Spot "+(n+1)}</small>
            </button>)}
          </div>
        </div>
        <div className="shop-goal"><strong>{filled}/{size} displayed</strong>
          <progress value={filled} max={size}/>
          {size===6?"Largest room unlocked":filled===size?<button disabled={busy} onClick={()=>edit({action:"upgrade"})}>Expand for free</button>:"Fill the shelf to expand"}</div>
      </div>
      <fieldset disabled={busy} className="shop-panel">
        <h2>Spot {slot+1}</h2>
        {room.slots[slot]?<><p>{cards[room.slots[slot]!]}</p><button onClick={()=>edit({action:"clear",slot})}>Remove from display</button></>:<p>Choose a card to display here.</p>}
        <label>Find a card<input type="search" value={search} onChange={e=>filter(e.target.value)} placeholder="Name, set or number"/></label>
        <div className="shop-list">{available.slice(0,30).map(id=><button key={id} onClick={()=>edit({action:"place",slot,card:id})}>{cards[id]}</button>)}</div>
        {available.length>30&&<small>First 30 of {available.length}. Type to narrow the list.</small>}
        {!available.length&&<p>{search?"No matching cards.":"No spare cards. Remove one from display or add to your collection."}</p>}
        <div role="status">{busy?"Saving…":notice}</div>
        <details><summary>Customize shop</summary>
          {(["avatar","theme"] as const).map(action=><label key={action}>{action==="avatar"?"Shopkeeper":"Room color"}
            <select value={room[action]} onChange={e=>edit({action,style:Number(e.target.value)})}>
              {(action==="avatar"?avatars:themes).map((name,n)=><option key={name} value={n}>{name}</option>)}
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
