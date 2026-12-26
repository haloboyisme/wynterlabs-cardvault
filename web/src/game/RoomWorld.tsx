import {createPortal} from "react-dom";
import {useEffect,useMemo,useRef,useState} from "react";
import {Scene,floorPoint,width,height} from "./mesh";
import {actor,roomMesh} from "./models";
import {pocketAfter,choices,items,free,route,starter,type Addons,type Design,type Look,type Piece,type Point} from "./world";

const spawn={x:5,z:5};
const dirs:Record<string,number[]>={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
const keys:Record<string,string>={w:"arrowup",a:"arrowleft",s:"arrowdown",d:"arrowright"};
const label=(s:string)=>s.startsWith("local:")?"Local · "+s.slice(6):s[0].toUpperCase()+s.slice(1);
export type Mode="Walk"|"Character"|"Build"|"Cards";
type Props={panel:HTMLDivElement|null;design:Design;addons:Addons;theme:number;busy:boolean;mode:Mode;tab:(mode:Mode)=>void;save:(value:Partial<Design>)=>Promise<boolean>;children:React.ReactNode};

export function World({panel,design,addons,theme,busy,mode,tab,save,children}:Props){
  const [look,dress]=useState(design.look),[layout,arrange]=useState(design.layout);
  const [picked,pick]=useState(-1),[kind,choose]=useState(""),[hint,tell]=useState("");
  const [history,remember]=useState<Piece[][]>([]);
  const [pos,move]=useState(spawn);
  const [cursor,point]=useState({x:4,z:4});
  const canvas=useRef<HTMLCanvasElement>(null);
  const foreground=useRef<HTMLCanvasElement>(null);
  const path=useRef<Point[]>([]),frame=useRef(0),direction=useRef(0);
  const drag=useRef(-1);
  const [seat,sit]=useState<{item:Piece;pose:string}|null>(null);
  const pocket=pocketAfter(design,layout);
  const build=mode==="Build";
  const dirty=build?JSON.stringify(layout)!==JSON.stringify(design.layout):JSON.stringify(look)!==JSON.stringify(design.look);
  useEffect(()=>{tell("");if(mode!=="Walk")sit(null);},[mode]);
  const ground=useMemo(()=>typeof ImageData==="undefined"?null:roomMesh(layout,theme,addons,build),[layout,theme,addons,build]);
  const scene=useMemo(()=>typeof ImageData==="undefined"?null:new Scene(),[]);
  const position=useRef(spawn);
  function paint(x:number,z:number,yaw:number,phase:number){
    if(!ground||!scene||!canvas.current)return;
    scene.copy(ground);
    if(build){
      scene.at(cursor.x,cursor.z);scene.id=-1;
      const color=free(layout,cursor.x,cursor.z)&&!(cursor.x===5&&cursor.z===5)?0x5df1ba:0xff7479;
      for(const sign of [-1,1]){
        scene.box(0,.05,.46*sign,.98,.04,.055,color);
        scene.box(.46*sign,.05,0,.055,.04,.98,color);
      }
    }
    if(mode==="Character"){
      scene.zoom=2.25;
      actor(scene,look,addons,5,6.65,0,0);
      scene.zoom=1;
    }else if(seat&&mode==="Walk"){
      const {item,pose}=seat;
      actor(scene,look,addons,item.x,item.z,item.turn*Math.PI/2,0,pose);
    }else actor(scene,look,addons,x,z,yaw,phase);
    scene.outline();
    canvas.current.getContext("2d")?.putImageData(scene.image,0,0);
    // Only foreground pixels occlude the interactive wall cards.
    const layer=foreground.current?.getContext("2d");
    if(layer){
      layer.clearRect(0,0,width,200);
      if(seat||z<3||mode==="Character"||layout.some(p=>p.z<2)){
        for(let j=0;j<width*200;j++)if(scene.ids[j]===-1)scene.rgb[j]=0;
        layer.putImageData(scene.image,0,0,0,0,width,200);
      }
    }
  }
  useEffect(()=>{
    path.current=[];cancelAnimationFrame(frame.current);direction.current=0;
    if(build||mode==="Character"||!free(layout,position.current.x,position.current.z)){position.current=spawn;move(spawn);}
    paint(position.current.x,position.current.z,0,0);
    return ()=>cancelAnimationFrame(frame.current);
  },[ground,look,mode,cursor,seat]);
  function walk(steps:Point[]){
    if(seat){sit(null);return;}
    if(!steps.length)return;
    cancelAnimationFrame(frame.current);
    path.current=steps;
    const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let start=performance.now();
    function tick(now:number){
      const p=position.current,q=path.current[0];
      if(!q)return;
      const f=reduced?1:Math.min(1,Math.max(0,(now-start)/205));
      const dx=q.x-p.x,dz=q.z-p.z;
      direction.current=Math.atan2(dx,dz);
      paint(p.x+dx*f,p.z+dz*f,direction.current,Math.sin(f*Math.PI)*(path.current.length%2?1:-1));
      if(f===1){position.current=q;move(q);path.current.shift();start=now;}
      if(path.current.length)frame.current=requestAnimationFrame(tick);
    }
    frame.current=requestAnimationFrame(tick);
  }
  function step(dir:string){
    const [dx,dz]=dirs[dir],p=build?cursor:position.current,x=p.x+dx,z=p.z+dz;
    if(build){if(x>=0&&x<=10&&z>=0&&z<=7)point({x,z});}
    else if(!path.current.length&&mode!=="Character"&&free(layout,x,z))walk([{x,z}]);
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(menu||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.target instanceof HTMLElement&&e.target.closest("input,select,textarea,[contenteditable=true]"))return;
      const k=e.key.toLowerCase(),dir=keys[k]??k;
      if(Object.hasOwn(dirs,dir)&&mode!=="Character"){e.preventDefault();step(dir);}
    }
    window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
  });
  function update(next:Piece[]){
    remember([...history.slice(-29),layout]);arrange(next);pick(-1);choose("");tell("Preview · Save layout to keep changes.");
  }
  function put(p:Point,index=picked){
    if(!kind&&index<0){tell("Select furniture or choose an item to add.");return;}
    if(!free(layout.filter((_,j)=>j!==index),p.x,p.z)||p.x===5&&p.z===5){tell("Choose an empty tile away from the gold entrance.");return;}
    if(index<0&&layout.length>=32){tell("32 item limit. Remove an item first.");return;}
    update(index<0?[...layout,{...p,kind,turn:0}]:layout.map((v,j)=>j===index?{...v,...p}:v));
  }
  function hit(e:React.PointerEvent<HTMLCanvasElement>){
    const rect=e.currentTarget.getBoundingClientRect(),u=Math.floor((e.clientX-rect.left)*width/rect.width),v=Math.floor((e.clientY-rect.top)*height/rect.height);
    return {p:floorPoint(u,v),id:ground?.ids[v*width+u]??-1};
  }
  const selected=layout[picked];
  const destination=useRef<Point|null>(null);
  useEffect(()=>{
    if(mode==="Walk"&&destination.current){
      walk(route(layout,position.current,destination.current));
      destination.current=null;
    }
  },[mode]);
  type Option=[string,()=>void,boolean?];
  const [detail,inspect]=useState("");
  const [menu,show]=useState<{x:number;y:number;title:string;options:Option[]}|null>(null);
  const popup=useRef<HTMLDivElement>(null);
  const hold=useRef(0),origin=useRef([0,0]),consumed=useRef(false);
  function stopHold(){window.clearTimeout(hold.current);}
  useEffect(()=>{show(null);return stopHold;},[mode,busy,design]);
  useEffect(()=>{
    if(!menu)return;
    const box=popup.current!;
    box.style.left=Math.max(6,Math.min(menu.x,innerWidth-box.offsetWidth-6))+"px";
    box.style.top=Math.max(6,Math.min(menu.y,innerHeight-box.offsetHeight-6))+"px";
    box.querySelector("button")?.focus({preventScroll:true});
    function close(){show(null);}
    function outside(e:Event){if(!box.contains(e.target as Node))close();}
    window.addEventListener("pointerdown",outside,true);
    window.addEventListener("focusin",outside);
    window.addEventListener("resize",close);
    window.addEventListener("scroll",outside,true);
    return ()=>{
      window.removeEventListener("pointerdown",outside,true);
      window.removeEventListener("focusin",outside);
      window.removeEventListener("resize",close);
      window.removeEventListener("scroll",outside,true);
    };
  },[menu]);
  function actions(x:number,y:number,target:Element){
    if(busy)return;
    const card=target.closest<HTMLButtonElement>("[data-spot]");
    const rect=canvas.current!.getBoundingClientRect();
    const u=Math.floor((x-rect.left)*width/rect.width),v=Math.floor((y-rect.top)*height/rect.height);
    const p=floorPoint(u,v),id=scene?.ids[v*width+u]??-1;
    const options:Option[]=[];
    let title="Shop";
    const branch=(name:string,children:Option[]):Option=>[name,()=>{
      show({x,y,title:title+" · "+name,options:[...children,["Back",()=>show({x,y,title,options})]]});
    },true];
    if(card){
      title=card.getAttribute("aria-label")||"Display";
      options.push([card.dataset.spot==="empty"?"Display a card":"Manage card",()=>card.click()]);
    }else if(id===-2||mode==="Character"){
      title="Your character";
      const self:Option[]=[["Change outfit",()=>tab("Character")],["Walk mode",()=>tab("Walk")]];
      if(seat)self.unshift(["Stand up",()=>sit(null)]);
      options.push(branch("Actions",self));
    }else if(layout[id]){
      const item=layout[id];
      title=label(item.kind);
      const selectItem=()=>{tab("Build");point({x:item.x,z:item.z});pick(id);choose("");};
      const model=addons[item.kind]?.model??item.kind;
      const pose=model==="bed"?"Rest":["chair","stool"].includes(model)?"Sit":"";
      const info:Record<string,string>={chair:"Upholstered seat",stool:"Round seat",bed:"Cushioned daybed",desk:"Writing desk",books:"Book collection",lamp:"Accent light",case:"Display cabinet",speaker:"Stereo speaker",plant:"Potted greenery"};
      const use:Option[]=[["Examine",()=>inspect(title+" · "+info[model]+" · "+(pose?pose+" or stand up. ":"Decorative. ")+"Move, rotate or pocket in your room.")]];
      if(pose)use.unshift([pose,()=>{tab("Walk");sit({item,pose});}]);
      if(model==="case")use.push(["View displays",()=>tab("Cards")]);
      options.push(branch("Actions",use),branch("Move item",[["Move",selectItem],["Rotate",()=>{
        selectItem();remember([...history.slice(-29),layout]);
        arrange(layout.map((a,j)=>j===id?{...a,turn:(a.turn+1)%4}:a));
      }],["Pocket",()=>{tab("Build");update(layout.filter((_,j)=>j!==id));}]]));
    }else if(free(layout,p.x,p.z)){
      title="Floor · "+(p.x+1)+", "+(p.z+1);
      if(build&&(selected||kind))options.push(["Place here",()=>{point(p);put(p);}]);
      options.push(["Walk here",()=>{
        const start=position.current;
        tab("Walk");
        if(mode==="Walk")walk(route(layout,start,p));
        else destination.current=p;
      }]);
      if(p.x!==5||p.z!==5)options.push(["Build here",()=>{tab("Build");point(p);pick(-1);choose("");}]);
    }
    if(!card&&id!==-2&&mode!=="Character")options.push(["Change outfit",()=>tab("Character")]);
    options.push(["View displays",()=>tab("Cards")]);
    show({x,y,title,options});
  }

  return <>
    {menu&&createPortal(<div className="room-actions" ref={popup} role="menu" aria-label={menu.title}
      onContextMenu={e=>e.preventDefault()}
      onKeyDown={e=>{
        const buttons=Array.from(e.currentTarget.querySelectorAll("button"));
        const i=buttons.indexOf(document.activeElement as HTMLButtonElement);
        if(e.key==="ArrowRight"&&buttons[i]?.hasAttribute("aria-haspopup"))buttons[i].click();
        if(e.key==="ArrowLeft")buttons.find(b=>b.textContent==="Back")?.click();
        if(e.key==="Escape"){show(null);canvas.current?.focus();}
        if(e.key==="ArrowDown"||e.key==="ArrowUp"){
          e.preventDefault();buttons[(i+(e.key==="ArrowDown"?1:-1)+buttons.length)%buttons.length].focus();
        }
      }}>
      <strong>Choose action</strong><span>{menu.title}</span>
      {menu.options.map(([name,act,sub])=><button aria-haspopup={sub?"menu":undefined} role="menuitem" key={name} onClick={()=>{show(null);act();}}>{name}</button>)}
      <button role="menuitem" onClick={()=>show(null)}>Cancel</button>
    </div>,document.body)}
    <div className="world-view"
      onContextMenu={e=>{
        e.preventDefault();stopHold();drag.current=-1;
        if(!consumed.current||!menu)actions(e.clientX,e.clientY,e.target as Element);
        consumed.current=true;
      }}
      onPointerDownCapture={e=>{
        stopHold();consumed.current=!!menu&&e.button===0;
        if(e.pointerType!=="touch"||!e.isPrimary)return;
        const {clientX:x,clientY:y,target}=e;
        origin.current=[x,y];
        hold.current=window.setTimeout(()=>{
          consumed.current=true;drag.current=-1;actions(x,y,target as Element);
        },500);
      }}
      onPointerMoveCapture={e=>{if(Math.hypot(e.clientX-origin.current[0],e.clientY-origin.current[1])>10)stopHold();}}
      onPointerUpCapture={stopHold} onPointerCancelCapture={stopHold}
      onClickCapture={e=>{if(consumed.current&&e.detail){e.preventDefault();e.stopPropagation();consumed.current=false;}}}>
      <canvas width={width} height={height} ref={canvas} tabIndex={0} aria-label="3D room. Tap the floor or use arrow keys to walk."
        style={{touchAction:build?"none":"pan-y"}}
        onPointerDown={e=>{
          if(menu||busy||mode==="Character"||e.button!==0||e.ctrlKey)return;
          const {id}=hit(e);
          if(!build)return;
          drag.current=id;e.currentTarget.setPointerCapture(e.pointerId);
          if(e.pointerType!=="touch"&&id>=0){pick(id);choose("");point({x:layout[id].x,z:layout[id].z});tell("Tap a free tile to move this item.");}
        }}
        onPointerCancel={()=>{drag.current=-1;}}
        onPointerUp={e=>{
          if(menu||consumed.current||busy||mode==="Character"||e.button!==0||e.ctrlKey)return;
          if(!build){walk(route(layout,position.current,hit(e).p));return;}
          if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
          const {p,id}=hit(e),old=drag.current;drag.current=-1;
          if(old>=0&&old===id){pick(id);choose("");point({x:layout[id].x,z:layout[id].z});return;}
          if(p.x<0||p.z<0||p.x>10||p.z>7)return;
          point(p);put(p,old>=0?old:picked);
        }}/>
      {children}
      <canvas className="scene-front" ref={foreground} width={width} height={200} aria-hidden="true"/>
    </div>
    {seat&&<button onClick={()=>sit(null)}>{seat.pose==="Rest"?"Resting":"Seated"} · Stand up</button>}
    {detail&&<div className="item-info" role="status">{detail} <button onClick={()=>inspect("")}>Close</button></div>}
    <small>Right-click or hold to choose an action.</small>
    <div className="world-controls">
      {mode!=="Character"&&<div className="world-pad">{Object.keys(dirs).map((dir,i)=><button key={dir} aria-label={(build?"Cursor ":"Walk ")+dir.slice(5)} onClick={()=>step(dir)}>{"←→↑↓"[i]}</button>)}</div>}
      <small>{build?`Tile ${cursor.x+1}, ${cursor.z+1}`:mode==="Character"?"Preview your look before saving.":`WASD · Arrows · Tap floor  /  ${pos.x+1}, ${pos.z+1}`}</small>
    </div>
    {panel&&(build||mode==="Character")&&createPortal(<fieldset className="design-tools" disabled={busy}>
      {build?<><p>Drag furniture, or select it and tap an empty tile. Gold marks your entrance.</p>
        <div><strong>Pocket</strong>{pocket.length===0?"Empty":pocket.map(([key,n])=>
          <button key={key} onClick={()=>{choose(key);pick(-1);tell("Choose a free tile to place this piece.");}}>{label(key)} × {n}</button>)}</div>
        <label>Add furniture<select value={kind} onChange={e=>{choose(e.target.value);pick(-1);tell("Tap an empty floor tile.");}}>
          <option value="">Choose item</option>{[...items,...Object.keys(addons).filter(k=>addons[k].category==="furniture")].map(k=><option key={k} value={k}>{label(k)}</option>)}
        </select></label>
        <label>Move existing · {layout.length}/32<select value={picked} onChange={e=>{pick(+e.target.value);choose("");}}>
          <option value={-1}>Select on floor</option>{layout.map((p,j)=><option key={j} value={j}>{label(p.kind)} · {p.x+1}, {p.z+1}</option>)}
        </select></label>
        <div><button disabled={!selected&&!kind} onClick={()=>put(cursor)}>Place here</button>
        <button disabled={!selected} onClick={()=>{arrange(layout.map((v,j)=>j===picked?{...v,turn:(v.turn+1)%4}:v));remember([...history.slice(-29),layout]);}}>Rotate</button>
        <button disabled={!selected} onClick={()=>update(layout.filter((_,j)=>j!==picked))}>Pocket</button>
        <button disabled={!history.length} onClick={()=>{arrange(history[history.length-1]);remember(history.slice(0,-1));pick(-1);tell("");}}>Undo</button>
        <button onClick={()=>update(starter().layout)}>Starter layout</button></div>
      </>:<div className="closet">{(Object.keys(choices) as (keyof Look)[]).map(cat=><label key={cat}>
        {({color:"Top color",dye:"Hair color",legs:"Bottoms"} as Record<string,string>)[cat]??label(cat)}
        <select value={look[cat]} onChange={e=>{dress({...look,[cat]:e.target.value});tell("");}}>
          {[...choices[cat],...Object.keys(addons).filter(k=>addons[k].category===cat)].map(k=><option key={k} value={k}>{label(k)}</option>)}
        </select></label>)}</div>}
      <div><button className="commit-design" disabled={!dirty} onClick={async()=>{
        if(await save(build?{layout}:{look})){remember([]);tell("Changes applied.");}
      }}>{build?"Save layout":"Save outfit"}</button>
      <button disabled={!dirty} onClick={()=>{arrange(design.layout);dress(design.look);remember([]);pick(-1);choose("");tell("");}}>Discard</button></div>
      <small role="status">{dirty?"Unsaved preview. ":""}{hint}</small>
    </fieldset>,panel)}
  </>;
}
