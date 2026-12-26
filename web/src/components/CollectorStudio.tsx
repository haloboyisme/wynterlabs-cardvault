import {useEffect,useMemo,useState} from "react";
import {Link} from "react-router-dom";
import {apiRequest} from "../lib/api";
import {useAuth} from "../app/auth";
import {CardImage} from "./CardImage";
import "../styles/studio.css";

type Cover={title:string;color:string;order:string[]};
type Pref={revision:number;covers:Record<string,Cover>;wishes:string[];email:boolean};
type Holding={id:string;name:string;detail:string;images:Record<string,string>;qty:number;binder:string;history:[string,number][];price:number|null};
type Pocket=Pick<Holding,"id"|"qty"|"binder">;
type Details=Record<string,Pick<Holding,"images"|"name"|"detail">>;
type SetInfo={id:string;name:string;total:number;owned:number};
type Print={id:string;name:string;detail:string;owned:boolean};
type Change={kind:"cover";binder:string;cover:Cover}|{kind:"wish";printing:string;enabled:boolean}|{kind:"email";enabled:boolean};
type Save=(change:Change)=>Promise<void>;
const usd=(c:number)=>(c/100).toLocaleString("en-US",{style:"currency",currency:"USD"});
const base="/api/v1/studio";
const message=(e:unknown)=>e instanceof Error?e.message:"Please reload and try again.";

export function CollectorStudio(){
  const {user}=useAuth();
  return <Workspace key={user?.id}/>;
}
function Workspace(){
  const [mode,tab]=useState("Binders");
  const [pref,set]=useState<Pref>();

  const [status,say]=useState("Opening your collection…");
  const [busy,lock]=useState(false);
  useEffect(()=>{
    let live=true;
    apiRequest<Pref>(base).then(prefs=>{
      if(live){set(prefs);say("");}
    }).catch(e=>say(message(e)));
    return ()=>{live=false;};
  },[]);
  const save:Save=async change=>{
    if(!pref||busy)return;
    lock(true);say("Saving…");
    try{
      set(await apiRequest<Pref>(base,{method:"PUT",body:JSON.stringify({...change,revision:pref.revision})}));
      say("Saved");
    }catch(e){say(message(e));}finally{lock(false);}
  };
  return <section className="studio cv-tools">
    <div className="cv-line"><h1>My collection</h1><Link to="/collection">Collection list</Link></div>
    <nav aria-label="Collector tools">{["Binders","Sets","Wishlist","Price history"].map(x=>
      <button key={x} aria-pressed={mode===x} onClick={()=>{tab(x);if(pref)say("");}}>{x}</button>)}
      <Link to="/collection/organize">Organize & set targets</Link></nav>
    <div role="status">{status}</div>
    {pref&&<fieldset disabled={busy}>
      {mode==="Binders"||mode==="Price history"?<Loaded key={mode} prices={mode==="Price history"} {...{pref,save}}/>:
        <Sets key={mode} {...{pref,save}} wishlist={mode==="Wishlist"}/>}
    </fieldset>}
  </section>;
}

function useResource<T>(url:string){
  const [result,set]=useState<{url:string;data?:T;error?:string}>();
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    if(!url)return;
    let live=true;
    apiRequest<T>(url).then(data=>{if(live)set({url,data});})
      .catch(e=>{if(live)set({url,error:message(e)});});
    return ()=>{live=false;};
  },[url,attempt]);
  const current=result?.url===url?result:undefined;
  return {data:current?.data,notice:<p role="status">{current?.error?
    <>{current.error} <button onClick={()=>{set(undefined);retry(n=>n+1);}}>Retry</button></>:"Loading…"}</p>};
}

function Loaded({prices,pref,save}:{prices:boolean;pref:Pref;save:Save}){
  const {data,notice}=useResource<Pocket[]|Holding[]>(prices?"/api/v1/inventory":base+"/pockets");
  if(!data)return notice;
  return prices?<Prices rows={data as Holding[]} {...{pref,save}}/>:<Binders rows={data} {...{pref,save}}/>;
}

export function swap(ids:string[],a:string,b:string){
  const items=ids.slice(),i=items.indexOf(a),j=items.indexOf(b);
  if(i>=0&&j>=0)[items[i],items[j]]=[items[j],items[i]];
  return items;
}
function Binders({rows,pref,save}:{rows:Pocket[];pref:Pref;save:Save}){
  const [binder,pick]=useState(rows[0]?.binder||"");
  const [page,flip]=useState(0);
  const [moving,move]=useState("");
  const cover=Object.hasOwn(pref.covers,binder)?pref.covers[binder]:undefined;
  const positions=new Map(cover?.order.map((id,i)=>[id,i]));
  const list=rows.filter(r=>r.binder===binder).sort((a,b)=>(positions.get(a.id)??Infinity)-(positions.get(b.id)??Infinity));
  const ids=list.slice(page*9,page*9+9).map(r=>r.id).sort();
  const {data,notice}=useResource<Details>(ids.length?base+"/page?ids="+ids.join("&ids="):"");
  const pages=Math.ceil(list.length/9);
  const title=cover?.title||binder||"Unfiled";
  const color=cover?.color||"#563e92";
  function persist(order:string[],label=title,tint=color){
    void save({kind:"cover",binder,cover:{order,title:label,color:tint}});
  }
  function drop(from:string,to:string){
    if(from&&from!==to&&list.some(r=>r.id===from))persist(swap(list.map(r=>r.id),from,to));
    move("");
  }
  if(!rows.length)return <p>There are no cards in this account yet. <Link to="/scan">Scan a card</Link></p>;
  return <>
    <div className="cv-line"><label>Binder<select value={binder} onChange={e=>{pick(e.target.value);flip(0);move("");}}>
      {[...new Set(rows.map(r=>r.binder))].map(b=><option key={b} value={b}>{b||"Unfiled"}</option>)}</select></label>
      <Link to="/collection/organize">Create a binder or move cards</Link></div>
    <div className="book-layout">
      <aside><div className="leather" style={{backgroundColor:color}}><small>CARDVAULT</small><h2>{title}</h2>
        <span>{list.length} pockets · {list.reduce((s,r)=>s+r.qty,0)} cards</span></div>
        <details key={binder} className="vault-more"><summary>Edit cover</summary><form key={binder} onSubmit={e=>{
          e.preventDefault();const f=new FormData(e.currentTarget);
          persist(list.map(r=>r.id),String(f.get("title")).trim(),String(f.get("color")));
        }}><label>Cover title<input name="title" defaultValue={title} maxLength={80} required/></label>
          <label>Cover color<input type="color" name="color" defaultValue={color}/></label><button>Save cover</button></form></details>
        <p>{moving?"Choose another card to swap, even on another page. Tap the selected card to cancel.":"Drag cards to swap pockets, or tap two cards."}</p>
      </aside>
      <div><div className="cv-line"><button disabled={!page} onClick={()=>flip(page-1)}>← Previous</button>
        <strong>Page {page+1} / {pages}</strong><button disabled={page+1>=pages} onClick={()=>flip(page+1)}>Next →</button></div>
        {!data?notice:<div className="sleeve" key={binder+":"+page}>{Array.from({length:9},(_,i)=>{
          const pocket=list[page*9+i];
          if(pocket&&!data[pocket.id])return <span key={pocket.id}>Card changed. Reload.</span>;
          const r=pocket&&{...pocket,...data[pocket.id]};
          return r?<button className="pocket" key={r.id} draggable aria-pressed={moving===r.id}
            onDragStart={e=>{e.dataTransfer.setData("text/plain",r.id);move(r.id);}} onDragEnd={()=>move("")}
            onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();drop(e.dataTransfer.getData("text/plain"),r.id);}}
            onClick={()=>moving?drop(moving,r.id):move(r.id)} title={r.detail}>
            <CardImage name={r.name} imageUris={r.images} retry={false}/><span>{r.name} × {r.qty}</span></button>:
            <div key={i} className="pocket empty">{page*9+i+1}</div>;
        })}</div>}</div>
    </div>
  </>;
}

function Sets({pref,save,wishlist}:{pref:Pref;save:Save;wishlist:boolean}){
  const [sets,fill]=useState<SetInfo[]>([]);
  const [id,pick]=useState("");
  const [rows,list]=useState<Print[]>([]);
  const [query,search]=useState("");
  const [missing,only]=useState(!wishlist);
  const [status,say]=useState("Loading…");
  const [limit,more]=useState(60);
  const wishes=JSON.stringify(pref.wishes);
  useEffect(()=>{
    if(wishlist)return;
    apiRequest<SetInfo[]>(base+"/sets").then(data=>{fill(data);pick(data[0]?.id||"");if(!data.length)say("No active sets.");}).catch(e=>say(message(e)));
  },[wishlist]);
  useEffect(()=>{
    if(!wishlist&&!id)return;
    let live=true;list([]);say("Loading…");
    apiRequest<Print[]>(base+"/checklist"+(wishlist?"":"?set_id="+id)).then(data=>{
      if(live){list(data);say("");}
    }).catch(e=>{if(live)say(message(e));});
    return ()=>{live=false;};
  },[id,wishlist,wishlist?wishes:""]);
  const current=sets.find(s=>s.id===id);
  const matches=rows.filter(r=>(!missing||!r.owned)&&(r.name+" "+r.detail).toLowerCase().includes(query.toLowerCase()));
  return <>
    {!wishlist&&<label>Catalog set<select value={id} onChange={e=>{pick(e.target.value);search("");more(60);}}>
      {sets.map(s=><option key={s.id} value={s.id}>{s.name} · {s.owned}/{s.total}</option>)}</select></label>}
    {current&&<><h2>{current.name}</h2><progress max={current.total} value={current.owned}/>
      <p>{(100*current.owned/current.total).toFixed(1)}% complete · {current.owned} of {current.total} active printings · {current.total-current.owned} missing</p></>}
    <div className="cv-line"><input placeholder="Card name or number" aria-label="Find printing" value={query} onChange={e=>search(e.target.value)}/>
      <label><span><input type="checkbox" checked={missing} onChange={e=>only(e.target.checked)}/> Missing only</span></label></div>
    <p>{status||(!matches.length?(wishlist&&!rows.length?"Add cards from Sets to build your wishlist.":"No matching cards."):matches.length+" printings")}</p>
    {matches.slice(0,limit).map(r=>{
      const wanted=pref.wishes.includes(r.id);
      return <div className="cv-row" key={r.id}><div><Link to={"/cards/"+r.id}>{r.name}</Link><br/>{r.detail} · {r.owned?"Owned":"Missing"}</div>
        <button onClick={()=>void save({kind:"wish",printing:r.id,enabled:!wanted})}>{wanted?"Remove from wishlist":"+ Wishlist"}</button></div>;
    })}
    {limit<matches.length&&<button onClick={()=>more(limit+60)}>Show more</button>}
  </>;
}

export function delta(points:[string,number][]){
  return points.length<2?null:points[points.length-1][1]-points[0][1];
}
function Prices({pref,save,rows}:{pref:Pref;save:Save;rows:Holding[]}){
  const [id,pick]=useState(rows[0]?.id);
  const [days,range]=useState(30);
  const start=Math.floor(Date.now()/86400000)*86400000-(days-1)*86400000;
  function series(r:Holding){return r.history.filter(([date])=>Date.parse(date)>=start);}
  const selected=rows.find(r=>r.id===id);
  const points=selected?series(selected):[];
  const prices=points.map(p=>p[1]),lo=Math.min(...prices),hi=Math.max(...prices);
  const movers=useMemo(()=>rows.map(r=>({r,d:delta(series(r))})).filter(x=>x.d!=null&&x.d!==0).sort((a,b)=>b.d!-a.d!),[rows,start]);
  return <>
    <div className="cv-line"><label>Card<select value={id||""} onChange={e=>pick(e.target.value)}>{rows.map(r=>
      <option key={r.id} value={r.id}>{r.name} · {r.detail}</option>)}</select></label>
      <select aria-label="Time range" value={days} onChange={e=>range(+e.target.value)}>{[7,30,90].map(n=><option key={n} value={n}>{n} days</option>)}</select></div>
    <h2>{selected?.name||"No cards yet"} {selected?.price!=null&&usd(selected.price)}</h2>
    <p>Per-copy estimates in USD. Hourly checks retain the latest observation per UTC day. Manual values fill gaps in catalog prices.</p>
    {points.length>1?<><svg viewBox="0 0 600 160" role="img" aria-label={"Price history from "+usd(prices[0])+" to "+usd(prices[prices.length-1])}>
      <polyline fill="none" stroke="currentColor" strokeWidth="3" points={points.map(([date,v])=>[8+584*(Date.parse(date)-Date.parse(points[0][0]))/(Date.parse(points[points.length-1][0])-Date.parse(points[0][0])),hi===lo?80:148-136*(v-lo)/(hi-lo)].join(",")).join(" ")}/>
    </svg><div className="cv-line"><span>{points[0][0]} · {usd(prices[0])}</span><span>Low {usd(lo)} · High {usd(hi)}</span><span>{points[points.length-1][0]} · {usd(prices[prices.length-1])}</span></div>
    <details><summary>Daily values</summary>{points.map(([date,v])=><p key={date}>{date} · {usd(v)}</p>)}</details></>:<p>Charts need two days of prices. {points[0]&&"First reading: "+points[0][0]+" · "+usd(points[0][1])}</p>}
    <div className="cv-line">{["Biggest gainers","Biggest losers"].map((title,i)=>{
      const items=(i?movers.filter(x=>x.d!<0).reverse():movers.filter(x=>x.d!>0)).slice(0,5);
      return <div key={title}><h3>{title}</h3>{!items.length&&<p>No recorded movement.</p>}{items.map(({r,d})=><div key={r.id}><button title={r.detail} onClick={()=>pick(r.id)}>{r.name} · {usd(d!)}</button></div>)}</div>;
    })}</div>
    <h3>Price alerts</h3><label><span><input type="checkbox" checked={pref.email} onChange={e=>void save({kind:"email",enabled:e.target.checked})}/> Email me when a price target is met</span></label>
    <p>Checks hourly, including targets already met when enabled. Another alert requires a new crossing or a changed target. <Link to="/collection/organize">Set targets</Link></p>
  </>;
}
