import {useEffect, useState} from "react";
import {Link} from "react-router-dom";
import {useAuth} from "../app/auth";
import {apiRequest} from "../lib/api";
import "../styles/inventory.css";

type Holding = {
  id:string; name:string; detail:string; revision:number; qty:number;
  binder:string; folder:string; price:number|null; cost:number|null;
  target:number|null; direction:"above"|"below";
};
const money = (n:number|null) => n===null ? "—" : (n/100).toLocaleString("en-US",{style:"currency",currency:"USD"});
export const triggered = (r:Pick<Holding,"target"|"price"|"direction">) =>
  r.price!==null && r.target!==null && (r.direction==="above" ? r.price>=r.target : r.price<=r.target);
export const gain = (r:Pick<Holding,"cost"|"price"|"qty">) =>
  r.price===null || r.cost===null ? null : (r.price-r.cost)*r.qty;

export function InventoryTools({full=false}:{full?:boolean}) {
  const {user}=useAuth();
  return <section className="cv-tools" key={user?.id}>
    <div className="cv-line"><strong>{user?.display_name} · Private collection</strong>
      <Link className="button ghost" to="/play">My card shop</Link>
      <Link className="button ghost" to="/collection/studio">Binders, sets & price history</Link>
      {full ? <Link to="/collection">Back to collection</Link> : <Link className="button primary" to="/scan">Scan a card</Link>}</div>
    <details className="vault-more"><summary>Advanced tools</summary>
      <nav aria-label="Collection tools">
        {!full && <Link to="/collection/organize">Organize cards, duplicates & alerts</Link>}
        <Link to="/collection/pricing">Missing prices</Link>
        <Link to="/custom-card-import">Add custom cards</Link>
        <Link to="/account">Account · {user?.email}</Link>
      </nav>
    </details>
    {full && <Organizer/>}
  </section>;
}

function Organizer(){
  const [rows,setRows]=useState<Holding[]>([]);
  const [status,setStatus]=useState("Loading inventory…");
  const [busy,setBusy]=useState(false);
  const [filter,setFilter]=useState("All");
  const [binder,setBinder]=useState("");
  const [folder,setFolder]=useState("");
  const [q,setQ]=useState("");
  const [page,setPage]=useState(0);
  const [ids,select]=useState<string[]>([]);
  const [editing,edit]=useState<Holding|null>(null);
  async function refresh(message=""){
    setBusy(true);
    try {
      const data=await apiRequest<Holding[]>("/api/v1/inventory");
      setRows(data); select([]); edit(null); setPage(0);
      setStatus(data.length ? message : "No cards on this account.");
    } catch {setStatus("Could not reload inventory. Refresh before editing.");}
    finally {setBusy(false);}
  }
  useEffect(()=>{void refresh();},[]);
  const matches=rows.filter(r=>(!binder||r.binder===binder)&&(!folder||r.folder===folder)
    && (r.name+" "+r.detail).toLowerCase().includes(q.toLowerCase().trim())
    && (filter==="All" || (filter==="Duplicates" ? r.qty>1 : filter==="Alerts" ? triggered(r)
      : filter==="Unfiled" ? !r.binder&&!r.folder : r.target!==null)));
  const visible=matches.slice(page*30,page*30+30);
  const priced=matches.filter(r=>gain(r)!==null);
  const options=(list:Holding[],key:"binder"|"folder")=>Array.from(new Set(list.map(r=>r[key]).filter(Boolean))).sort().map(s=><option key={s}>{s}</option>);
  async function save(form:HTMLFormElement){
    const data=new FormData(form);
    const cents=(key:string)=>data.get(key) ? Math.round(Number(data.get(key))*100) : null;
    const selected=editing?[editing]:rows.filter(r=>ids.includes(r.id));
    const values={binder:data.get("binder"),folder:data.get("folder"),...(editing?{cost:cents("cost"),target:cents("target"),direction:data.get("direction")}:{})};
    setBusy(true);
    try {
      await apiRequest("/api/v1/inventory",{method:"PUT",body:JSON.stringify({values,move_only:!editing,
        revisions:Object.fromEntries(selected.map(r=>[r.id,r.revision]))})});
      setBinder("");setFolder("");setFilter("All");
      await refresh("Saved "+selected.length+" entries.");
    } catch(error){setStatus(error instanceof Error?error.message:"Save failed.");setBusy(false);}
  }
  return <>
    <h1>Collection organizer</h1>
    <div className="cv-line"><strong>{matches.length} entries · {matches.reduce((s,r)=>s+r.qty,0)} copies · {matches.reduce((s,r)=>s+r.qty-1,0)} extra</strong>
      <strong>Unrealized gain / loss {money(priced.length?priced.reduce((s,r)=>s+gain(r)!,0):null)}</strong>
      <button className="button ghost" disabled={busy} onClick={()=>void refresh()}>Refresh prices</button></div>
    <p>Based on {priced.length} matching entries with a cost and current estimate. Alerts compare per-copy prices on open or refresh. Extra copies share a printing, finish and condition.</p>
    <div className="cv-line" onChange={()=>{setPage(0);select([]);edit(null);}}>
      <input aria-label="Search inventory" placeholder="Card, set or number" value={q} onChange={e=>setQ(e.target.value)}/>
      <select aria-label="Binder filter" value={binder} onChange={e=>{setBinder(e.target.value);setFolder("");}}><option value="">All binders</option>{options(rows,"binder")}</select>
      <select aria-label="Folder filter" value={folder} onChange={e=>setFolder(e.target.value)}><option value="">All folders</option>{options(rows.filter(r=>!binder||r.binder===binder),"folder")}</select>
      <select aria-label="Inventory view" value={filter} onChange={e=>setFilter(e.target.value)}>{["All","Duplicates","Unfiled","Watching","Alerts"].map(x=><option key={x} value={x}>{x}{x==="Alerts"?" ("+rows.filter(triggered).length+")":""}</option>)}</select>
    </div>
    <p role="status">{status}</p>
    <datalist id="cv-binders">{options(rows,"binder")}</datalist><datalist id="cv-folders">{options(rows,"folder")}</datalist>
    {!!(editing||ids.length) && <form key={editing?.id||"move"} onSubmit={e=>{e.preventDefault();void save(e.currentTarget);}}>
      <strong>{editing?editing.name+" · "+editing.detail:"Move "+ids.length+" entries including all copies"}</strong>
      <p>Type a new location or choose one. Blank fields clear that location.</p>
      <div className="cv-line">{(["binder","folder"] as const).map(k=><label key={k}>{k==="binder"?"Binder":"Folder"}<input name={k} list={"cv-"+k+"s"} maxLength={80} defaultValue={editing?.[k]}/></label>)}
      {editing && <>
        <label>Cost per copy ($)<input name="cost" type="number" min="0" max="999999.99" step=".01" defaultValue={editing.cost===null?"":editing.cost/100}/></label>
        <label>Alert when<select name="direction" defaultValue={editing.direction}><option value="above">At or above</option><option value="below">At or below</option></select></label>
        <label>Target ($)<input name="target" type="number" min="0" max="999999.99" step=".01" defaultValue={editing.target===null?"":editing.target/100}/></label>
      </>}
      <button className="button primary" disabled={busy||ids.length>500}>Save</button>
      <button type="button" className="button ghost" onClick={()=>{edit(null);select([]);}}>Cancel</button></div>
      {ids.length>500 && <p>Select up to 500 entries at once.</p>}
    </form>}
    <div className="cv-line"><button className="button ghost" disabled={!!editing||!visible.length} onClick={()=>select([...new Set([...ids,...visible.map(r=>r.id)])])}>Select page</button>
      <button className="button ghost" disabled={!page} onClick={()=>setPage(page-1)}>Previous</button>
      {page+1} / {Math.max(1,Math.ceil(matches.length/30))}
      <button className="button ghost" disabled={(page+1)*30>=matches.length} onClick={()=>setPage(page+1)}>Next</button></div>
    {!matches.length && !busy && <p>No matching entries.</p>}
    {visible.map(r=><div className="cv-row" key={r.id}>
      <input type="checkbox" disabled={!!editing} aria-label={"Select "+r.name} checked={ids.includes(r.id)} onChange={e=>select(e.target.checked?[...ids,r.id]:ids.filter(i=>i!==r.id))}/>
      <div><strong>{r.name} × {r.qty}</strong><div>{r.detail.replaceAll("_"," ")}</div><small>{[r.binder,r.folder].filter(Boolean).join(" / ")||"Unfiled"}</small></div>
      <div>{money(r.price)} each · Cost {money(r.cost)}<div>Gain / loss {money(gain(r))}</div>
        {r.target!==null && <strong>{triggered(r)?"Alert met":"Watching"} {r.direction==="above"?"≥":"≤"} {money(r.target)}</strong>}</div>
      <button className="button ghost" disabled={busy} onClick={()=>{select([]);edit(r);document.querySelector(".cv-tools")?.scrollIntoView();}}>Organize</button>
    </div>)}
  </>;
}
