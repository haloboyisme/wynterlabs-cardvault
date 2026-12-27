import {MarketFinale,Conversation,festival,Lanterns,neighbors,names as residents,type Neighbor} from "./Market";
import {visitorLook} from "./visitors";
import {Journal} from "./Journal";
import {Awards,Requests,drawOrbit} from "./Requests";
import {useEffect,useMemo,useRef,useState} from "react";
import {actor,roomMesh} from "./models";
import {Scene,floorPoint} from "./mesh";
import {approaches,nearestRoute,starter,type Look,type Addons,type Piece,type Point} from "./world";
import {initial,type Solo,type TaskFn} from "./solo";
import {board,colors,dates,games,prizes,type Arcade,type Game,type Glow} from "./arcade";
import {Pairs} from "./Devices";
import {Skills} from "./Skills";
import {preference} from "./camera";
import {stride,timeline,type Effects} from "./motion";
import "../styles/lounge.css";

type Station=Game|Neighbor|"lanterns"|"pairs"|"computer"|"host"|"rival"|"sofa"|"phone"|"exit";
const names={...games,...residents,lanterns:"Light lanterns",pairs:"Cosmic Pairs",computer:"Computer",host:"Pip’s prize counter",rival:"Mina · Card coach",sofa:"Chill corner",phone:"Phone",exit:"Return home"};
const lounge:(Piece&{use:Station})[]=[
  ...(["lights","rail","pairs","lights","rail","pairs"] as const).map((use,i)=>({
    kind:"console",x:i,z:1,turn:0,use,tint:["#ff50c9","#66f6da","#ffb94c"][i%3]})),
  {kind:"computer",x:9,z:1,turn:0,use:"computer"},{kind:"laptop",x:10,z:1,turn:0,use:"computer"},
  {kind:"table",x:7,z:4,turn:0,use:"draft"},{kind:"sofa",x:0,z:5,turn:0,use:"sofa",tint:"#9053ef"},
  {kind:"host",x:6,z:1,turn:0,use:"host"},{kind:"rival",x:10,z:4,turn:0,use:"rival"}
];
const cafe:typeof lounge=[
  {kind:"table",x:0,z:1,turn:0,use:"duel"},
  {kind:"table",x:4,z:1,turn:0,use:"duel"},
  {kind:"computer",x:9,z:1,turn:0,use:"computer"},
  {kind:"laptop",x:10,z:1,turn:0,use:"computer"},
  {kind:"sofa",x:0,z:5,turn:0,use:"sofa",tint:"#e27646"},
  {kind:"table",x:7,z:4,turn:0,use:"draft"},
  {kind:"rival",x:3,z:1,turn:0,use:"rival"},
  {kind:"host",x:10,z:5,turn:0,use:"host"}
];
function bazaar(shift:number):typeof lounge{
  const stalls:typeof lounge=[
    {kind:"pedestal",x:5,z:2,turn:0,use:"lanterns"},
    {kind:"sofa",x:1,z:6,turn:0,use:"sofa"},
    {kind:"console",x:9,z:5,turn:0,use:"lights"},
    {kind:"aquarium",x:0,z:1,turn:0,use:"lanterns"},
    {kind:"gumball",x:10,z:1,turn:0,use:"lanterns"}
  ];
  for(let i=0;i<3;i++){
    const use=neighbors[(i+shift)%3];
    stalls.push({kind:use,x:[2,5,8][i],z:[2,3,2][i],turn:0,use});
  }
  return stalls;
}
const npc=starter().look;
const entrance={x:5,z:6};
const titles=Object.keys(games) as Game[];
export function Goals({data:a}:{data:Arcade}){
  const {day,week}=dates(),today=a.day===day?a.today??[]:[],count=a.week===week?a.stamps??0:0;
  const remaining=titles.filter(k=>!today.includes(k));
  if(!remaining.length)return null;
  return <details className="quest-fold"><summary>Daily games · {remaining.length} left</summary>
    <p>Open Travel and bank a score in each game. The last one earns 2 extra tickets.</p>
    {remaining.map(k=><article key={k}><strong>{games[k]} · {k==="duel"?"Card Café":"Arcade Lounge"}</strong>
      <small className="quest-pay">★ 25 Games XP{k==="draft"||k==="duel"?" + 25 Cards XP":""} + 1 ticket</small></article>)}
    {count<6&&<p>Weekly bonus · Bank {6-count} more daily first clears before Monday UTC for 5 tickets.</p>}
  </details>;
}
function Scores({data:a}:{data:Arcade}){
  return <section><h3>Personal bests</h3>{titles.map(k=><p key={k}>{games[k]} · {a.best?.[k]??"—"}</p>)}</section>;
}

type Props={layout:Piece[];place:"enter"|"cafe"|"market";travel:(place:"enter"|"cafe")=>void;solo:Solo;task:TaskFn;busy:boolean;notice:string;look:Look;addons:Addons;effects:Effects;leave:()=>void;demo:boolean};
function Challenge({game,data:a,task,busy}:{game:Game;data:Arcade;task:TaskFn;busy:boolean}){
  const [moves,set]=useState("");
  const round=a.round?.game===game?a.round:null;
  if(!round)return <section>
    {a.last?.game===game&&<h3 role="status">{a.last.score} points · +{a.last.earned} {a.last.earned===1?"ticket":"tickets"}</h3>}
    <p>{game==="duel"?"Play each of your five cards once against Mina’s visible lineup. Higher wins. Win at least three lanes.":game==="lights"?"Switch off the entire grid. Each button flips its neighbors above, below and to either side.":game==="rail"?"Swap neighbors to line up the signal from 1 to 6. Fewer swaps earn more points.":"Pick three cards that add up to the target. A wider gap between your highest and lowest card scores more."}</p>
    <p>Personal best · {a.best?.[game]??"—"}</p>
    {a.round&&<p>Starting replaces your unfinished {games[a.round.game]} board.</p>}
    <button disabled={busy} onClick={()=>task("challenge",game)}>{a.round?"Replace round":"Start round"}</button>
  </section>;
  const {tiles,sum,target,score,wins}=board(game,round.seed,moves);
  return <fieldset disabled={busy}>
    {game==="duel"?<>
      <p>Beat Mina in three lanes. Each card can be used once. Ties do not score.</p>
      <strong>Mina’s lineup</strong>
      <div className="signal duel">{tiles.map((n,i)=><b key={i} className={i===moves.length?"next":""}>{n}</b>)}</div>
      <div className="signal duel">{tiles.map((n,i)=><b key={i}>{moves[i]?Number(moves[i])+1:"–"}</b>)}</div>
      <strong>Your hand · {wins} wins</strong>
      <div className="swaps">{[0,1,2,3,4].map(i=><button key={i} disabled={moves.includes(String(i))} onClick={()=>set(moves+i)}> {i+1} </button>)}</div>
    </>:game==="rail"?<><p>Sort from 1 to 6 with the swap buttons.</p>
      <div className="signal">{tiles.map((n,i)=><b key={i}>{n}</b>)}</div>
      <div className="swaps">{tiles.slice(1).map((_,i)=><button key={i} disabled={moves.length>=20} aria-label={"Swap "+tiles[i]+" and "+tiles[i+1]} onClick={()=>set(moves+i)}>⇄</button>)}</div></>:
      <><p>{game==="lights"?"Turn every light off. A switch also flips its horizontal and vertical neighbors.":"Choose three · Total "+sum+" / "+target}</p>
      <div className="pulse-grid">{tiles.map((n,i)=>{
        const selected=moves.includes(String(i)),draft=game==="draft";
        return <button key={i} aria-pressed={draft?selected:!!n} aria-label={draft?"Card "+n:"Switch "+(i+1)}
          disabled={draft?!selected&&moves.length===3:moves.length>=20}
          onClick={()=>set(draft&&selected?moves.replace(String(i),""):moves+i)}>{draft?n:n?"✦":"·"}</button>;
      })}</div></>}
    <p aria-live="polite">{score?score+" points · Solved!":game==="duel"?(moves.length===5?"Try a different order.":"Choose your next card."):game==="draft"?"Spread your values for a bigger score.":moves.length+" / 20 moves"}</p>
    {score>0&&<button onClick={()=>task("solve",round.id+":"+moves)}>Bank score</button>}
    <button disabled={!moves} onClick={()=>set(moves.slice(0,-1))}>Undo move</button>
    <button disabled={!moves} onClick={()=>set("")}>Reset board</button>
  </fieldset>;
}

export function Lounge({layout,place,travel,solo,look,addons,task,busy,notice,effects,leave,demo}:Props){
  const market=place==="market",coffee=place==="cafe";
  const [shift]=useState(()=>Math.floor(new Date().getUTCHours()/8));
  const stations=useMemo(()=>market?bazaar(shift):coffee?cafe:lounge,[market,coffee,shift]);
  const fest=festival();
  const choices:Station[]=market?["lanterns",...neighbors,"lights","sofa"]:coffee?["duel","draft","rival","host","sofa"]:["lights","rail","draft","pairs","host","rival","sofa"];
  const a=solo.arcade??{},canvas=useRef<HTMLCanvasElement>(null),pos=useRef(entrance),cancel=useRef<()=>void>(()=>{});
  const [panel,show]=useState<Station|null>(null),[heading,headingTo]=useState(""),[phone,app]=useState(""),[hint,tell]=useState("");
  const [rest,sit]=useState(false),dialog=useRef<HTMLDialogElement>(null);
  const low=preference("detail","Medium")==="Low";
  const scene=useMemo(()=>{
    if(typeof ImageData==="undefined")return null;
    const room=initial();
    if(market)room.room.surfaces={floor:"slate",wall:"laser",windows:"dusk",roof:"stars",rug:"off"};
    const base=roomMesh(stations.slice(0,market?-3:-2),coffee?3:4,{},false,room,undefined,low?"Low":"Medium");
    if(market){
      base.at(0,0);
      const lit=a.festivalDay===fest.day;
      base.id=0;
      for(let i=0;i<11;i++){
        base.at(i,0);
        const y=3.25-.26*Math.abs(Math.sin(i*.67));
        base.box(0,y,.05,1,.036,.04,0x342248);
        base.ball(0,y-.23,.05,.17,.21,.16,lit?fest.color:0x87598f);
        base.box(0,y-.45,.05,.2,.06,.17,0xffc865);
      }
      stations.forEach((p,id)=>{
        const n=neighbors.indexOf(p.use as Neighbor);
        if(n>=0)actor(base,visitorLook(n).look,{},p.x,p.z,0,0,"Wave",0,0,1,0,id);
      });
    }
    for(const [id,p] of stations.entries())if(p.use==="host"||p.use==="rival"){
      actor(base,{...npc,hair:p.use==="host"?"spikes":"buns",dye:p.use==="host"?"sea":"orchid",color:p.use==="host"?"mint":"melon"},{},p.x,p.z,0,0,"Wave");
      for(let i=0;i<base.ids.length;i++)if(base.ids[i]===-2)base.ids[i]=id;
    }
    stations.forEach((p,id)=>{
      if(p.kind!=="table")return;
      base.id=id;base.at(p.x+1,p.z+.5);
      for(let i=-2;i<=2;i++)base.box(i*.33,1.04,0,.26,.04,.4,i%2?0xff66bc:0x5affd9);
    });
    return {base,frame:new Scene()};
  },[low,coffee,stations,market,a.festivalDay,fest.day]);
  const trail=useRef<{x:number;z:number;at:number}|undefined>(undefined);
  function paint(p=pos.current,yaw=0,phase=0,pose="",reach=0){
    if(!scene)return;
    const {base,frame}=scene;
    frame.copy(base);frame.revealPlayer=true;
    if(a.glow&&a.glow!=="off"){
      frame.at(p.x,p.z);frame.id=-1;
      for(let i=0;i<16;i++)frame.box(.45*Math.cos(i*Math.PI/8),.04,.45*Math.sin(i*Math.PI/8),.09,.03,.09,colors[a.glow]);
    }
    drawOrbit(frame,a,p.x,p.z,effects.reduced?0:performance.now(),trail,[11,8]);
    actor(frame,look,addons,p.x,p.z,yaw,phase,pose,pose==="Wave"?0:reach,effects.reduced?0:reach*800);
    frame.outline();canvas.current?.getContext("2d")?.putImageData(frame.image,0,0);
  }
  useEffect(()=>{paint();return ()=>cancel.current();},[scene,look,a.glow,a.companion]);
  useEffect(()=>{
    if(panel)dialog.current?.showModal?.();
    return ()=>dialog.current?.close?.();
  },[panel]);
  function stop(){
    cancel.current();headingTo("");sit(false);paint();
  }
  function open(k:Station){
    if(k==="exit"){leave();return;}
    app("");show(k);
  }
  function walk(id:number,tile?:Point){
    if(busy)return;
    stop();tell("");
    const p=stations[id],kind=id===-3?"exit":p?.use;
    const options=tile?[tile]:id===-3?[{x:8,z:0}]:approaches(p);
    const path=nearestRoute(stations,pos.current,options,[11,8]);
    if(!path){tell("Choose a clear floor tile.");return;}
    headingTo(kind?names[kind]:"Floor");
    const quick=effects.reduced||!scene;
    function arrive(){
      const at=pos.current;
      const yaw=p?Math.atan2(p.x-at.x,p.z-at.z):Math.PI;
      function finish(){
        headingTo("");
        if(!kind){paint();return;}
        if(kind==="sofa"){sit(true);paint({x:at.x,z:p.z},0,0,"Sit");return;}
        effects.cue(kind==="computer"?"keys":"paper");open(kind);
      }
      if(quick||!kind){finish();return;}
      const action=kind==="computer"?"Type":kind==="draft"||kind==="duel"?"Card":kind==="host"||kind==="rival"||neighbors.includes(kind as Neighbor)?"Wave":"Arcade";
      cancel.current=timeline(action==="Wave"?"Reach":action,false,t=>paint(at,yaw,0,action,t),finish);
    }
    if(quick||!path.length){pos.current=path.at(-1)??pos.current;arrive();return;}
    let start=performance.now(),frame=0,last=-100;
    cancel.current=()=>cancelAnimationFrame(frame);
    function tick(now:number){
      if(now-last<(low?50:30)){frame=requestAnimationFrame(tick);return;}
      last=now;
      const at=pos.current,to=path![0],dx=to.x-at.x,dz=to.z-at.z,t=Math.max(0,Math.min(1,(now-start)/155));
      paint({x:at.x+t*dx,z:at.z+t*dz},Math.atan2(dx,dz),stride(t,path!.length%2?1:-1));
      if(t===1){pos.current=path!.shift()!;start=now;effects.cue("step");}
      if(path!.length)frame=requestAnimationFrame(tick);else arrive();
    }
    frame=requestAnimationFrame(tick);
  }
  function visit(k:Station){
    if(k==="phone"){stop();open(k);return;}
    walk(stations.findIndex(p=>p.use===k));
  }
  function pick(e:React.MouseEvent<HTMLCanvasElement>,context=false){
    if(panel||busy)return;
    const rect=e.currentTarget.getBoundingClientRect(),x=Math.floor((e.clientX-rect.left)*960/rect.width),y=Math.floor((e.clientY-rect.top)*640/rect.height);
    const id=scene?.base.ids[y*960+x]??-1;
    if(id===-3){walk(id);return;}
    if(stations[id]?.use==="computer"&&!context){tell("Right-click or hold a computer to use it.");return;}
    if(stations[id])walk(id);else walk(-1,floorPoint(x,y));
  }
  const root=useRef<HTMLElement>(null),pressed=useRef<boolean[]>([]);
  useEffect(()=>{root.current?.scrollIntoView?.({block:"start",behavior:"instant"});},[]);
  const touch=useRef<{x:number;y:number;at:number}|null>(null);
  const close=()=>{show(null);paint();};
  useEffect(()=>{
    if(!navigator.getGamepads)return;
    const timer=setInterval(()=>{
      if(document.hidden||busy)return;
      const pad=Array.from(navigator.getGamepads()).find(p=>p?.mapping==="standard");
      if(!pad){pressed.current=[];return;}
      const keys=pad.buttons.map(b=>b.pressed);
      const hit=(i:number)=>keys[i]&&!pressed.current[i];
      const area=panel?dialog.current:root.current;
      const options=Array.from(area?.querySelectorAll<HTMLButtonElement>("button:enabled")??[]);
      const current=options.indexOf(document.activeElement as HTMLButtonElement);
      if(hit(1)){if(panel)close();else stop();}
      else if(hit(0)&&current>=0)options[current].click();
      else if(hit(0)||hit(12)||hit(13)||hit(14)||hit(15)){
        const dir=hit(12)||hit(14)?-1:1;
        options[current<0?0:(current+dir+options.length)%options.length]?.focus();
      }
      pressed.current=keys;
    },75);
    return ()=>clearInterval(timer);
  });
  const title=panel?names[panel]:"";
  return <section ref={root} className={"fox-shop studio33 arcade lounge"+(coffee?" café":"")}>
    <header><div><small>{demo?"GUEST · SESSION ONLY":"SOLO · STARLIGHT CITY"}</small><h1>{market?"Lantern Market":coffee?"Moonrise Card Café":"Neon Arcade Lounge"}</h1></div>
      <strong>★ {a.tickets??0} {a.tickets===1?"ticket":"tickets"}</strong><button disabled={busy} onClick={()=>visit("phone")}>Phone</button>
      <button disabled={busy} onClick={()=>{stop();leave();}}>Return home</button></header>
    <div className="club-floor"><canvas ref={canvas} width={960} height={640} aria-label={market?"Market floor":"Arcade floor"} tabIndex={0}
      onPointerDown={e=>{touch.current=e.pointerType==="touch"?{x:e.clientX,y:e.clientY,at:performance.now()}:null;}}
      onPointerCancel={()=>{touch.current=null;}}
      onClick={e=>{
        const t=touch.current;touch.current=null;
        if(t&&Math.hypot(e.clientX-t.x,e.clientY-t.y)>12)return;
        pick(e,!!t&&performance.now()-t.at>=450);
      }} onContextMenu={e=>{e.preventDefault();if(!heading)pick(e,true);}}
      onKeyDown={e=>{
        if(e.key==="Escape"){stop();return;}
        const dir=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]} as Record<string,number[]>)[e.key];
        if(dir){e.preventDefault();if(!heading)walk(-1,{x:pos.current.x+dir[0],z:pos.current.z+dir[1]});}
      }}/>
      <div className="marquee">{market?fest.icon+" "+fest.title:coffee?"☕ MOONRISE":"✦ STARLIGHT ✦"}<small>{market?"LANTERN MARKET":coffee?"CARD CAFÉ":"PLAY • COLLECT • RELAX"}</small></div>
    </div>
    <div className="club-strip" role="status">{heading?<button onClick={stop}>{heading} · Cancel</button>:rest?<button onClick={stop}>Stand up</button>:hint||(market?residents[neighbors[shift]]+" opens the market this shift. Pick a neighbor or light the lanterns.":"Tap a station or the floor. Right-click or hold a computer for scores.")}</div>
    <nav aria-label={market?"Market stalls":"Lounge stations"}>{choices.map(k=>
      <button key={k} disabled={busy} onClick={()=>visit(k)}><b aria-hidden="true">{({pax:"⚡",ivy:"❀",nova:"☾",lanterns:"✧",lights:"✦",rail:"⇄",draft:"♠",pairs:"☾",host:"★",rival:"♥",sofa:"☕",duel:"♣"} as Record<string,string>)[k]}</b>{names[k]}</button>)}</nav>
    {panel&&<dialog className="orbit-os shop-panel handset" open={!HTMLDialogElement.prototype.showModal} ref={dialog} aria-label={title} onCancel={e=>{e.preventDefault();if(!busy)close();}}>
      <header><h2>{title}</h2><button disabled={busy} onClick={close}>Close</button></header>
      {panel==="phone"&&<><button onClick={()=>app("journal")}>Journal</button><button onClick={()=>app("quests")}>Quests</button><button onClick={()=>app("skills")}>Skills</button>
        <button onClick={()=>app("scores")}>Achievements</button><button onClick={()=>app("travel")}>Travel</button>
        {phone==="journal"&&<Journal solo={solo}/>}{phone==="travel"&&<><button disabled={busy} onClick={()=>travel(coffee?"enter":"cafe")}>{coffee?"Visit Arcade Lounge":"Visit Card Café"}</button><button disabled={busy} onClick={leave}>Return to {solo.here==="shop"?"card shop":"greenhouse"}</button></>}
        {phone==="quests"&&<><Requests solo={solo} task={task} busy={busy} layout={layout}/><Goals data={a}/><button onClick={()=>app("journal")}>View Journal</button></>}{phone==="skills"&&<Skills solo={solo}/>}{phone==="scores"&&<><Scores data={a}/><Awards solo={solo} task={task} busy={busy}/></>}</>}
      {panel==="computer"&&<><Scores data={a}/><Awards solo={solo} task={task} busy={busy}/><Skills solo={solo}/><p>Network online · {a.clears??0} rewarded clears</p>
        <h3>Ticket history</h3>{a.receipts?.map((r,i)=><p key={i}>{new Date(r.at).toLocaleDateString()} · {games[r.item as Game]??r.item} · {r.delta>0?"+":""}{r.delta} → {r.balance}</p>)??"No tickets yet."}</>}
      {market&&neighbors.includes(panel as Neighbor)&&<MarketFinale data={a}/>}
      {panel==="lanterns"&&<Lanterns data={a} task={task} busy={busy}/>}
      {neighbors.includes(panel as Neighbor)&&<Conversation who={panel as Neighbor} data={a} task={task} busy={busy}/>}
      {panel==="host"&&<><p>“Hey, I’m Pip! Each first clear earns tickets. Pick a glow and wear it back home.”</p>
        <h3>★ {a.tickets??0} {a.tickets===1?"ticket":"tickets"}</h3>
        {(Object.keys(prizes) as Glow[]).map(k=>{
          const owned=a.owned?.includes(k);
          return <button key={k} disabled={busy||a.glow===k||(!owned&&(a.tickets??0)<prizes[k])} onClick={()=>task("prize",k)}>
            {k} · {a.glow===k?"Equipped":owned?"Equip":prizes[k]+" tickets"}</button>;
        })}<button disabled={busy||!a.glow||a.glow==="off"} onClick={()=>task("prize","off")}>Remove glow</button></>}
      {panel==="rival"&&<><p>{coffee?"“I’m Mina. Try sacrificing your lowest card against my five. Save your best cards for close wins.”":"“I’m Mina. In Star Draft, try the smallest and largest cards first. Subtract them from your target to find the third.”"}</p>
        <button onClick={()=>{show(null);visit(coffee?"duel":"draft");}}>Practice at the table</button></>}
      {panel==="pairs"&&<Pairs key={solo.round?.id??"practice"} solo={solo} task={task} busy={busy}/>}
      {titles.includes(panel as Game)&&<Challenge key={a.round?.id??"start"} game={panel as Game} data={a} task={task} busy={busy}/>}
      <small role="status">{busy?"Saving…":notice}</small>
    </dialog>}
  </section>;

}
