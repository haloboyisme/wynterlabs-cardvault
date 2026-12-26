import {useCamera} from "./camera";
import {clearPath} from "./Planner";
import {objective,readingSeat,seatPath} from "./quest";
import {landing,sizes,type Solo,type TaskFn} from "./solo";
import {Projects,prints} from "./Projects";
import {createPortal} from "react-dom";
import {useEffect,useMemo,useRef,useState} from "react";
import {Scene,floorPoint,width,height} from "./mesh";
import {actor,furniture,roomMesh} from "./models";
import {pocketAfter,choices,items,free,route,starter,type Addons,type Design,type Look,type Piece,type Point} from "./world";

const spawn={x:5,z:5};
const dirs:Record<string,number[]>={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
const keys:Record<string,string>={w:"arrowup",a:"arrowleft",s:"arrowdown",d:"arrowright"};
const label=(s:string)=>s.startsWith("local:")?"Local · "+s.slice(6):s[0].toUpperCase()+s.slice(1);
export type Mode="Walk"|"Character"|"Build"|"Cards";
export type Gate={current:((next:Mode|"Travel")=>void)|null};
type Props={gate:Gate;solo:Solo;task:TaskFn;filled:number;panel:HTMLDivElement|null;design:Design;addons:Addons;theme:number;busy:boolean;mode:Mode;tab:(mode:Mode)=>void;save:(value:Partial<Design>)=>Promise<boolean>;children:React.ReactNode};

export function World({panel,design,addons,theme,busy,mode,tab:setMode,save,children,gate,solo,task,filled}:Props){
  const local=solo.room,bounds=sizes[local.size-1];
  const [run,sprint]=useState(false);
  const port=solo.ports?.[solo.here];
  const arrival=port?landing(port,bounds[0]):spawn;
  const open=(items:Piece[],x:number,z:number)=>free(items,x,z,bounds);
  const [pending,ask]=useState<Mode|"Travel"|null>(null);
  const [emote,gesture]=useState("");
  const [query,find]=useState("");
  const [photo,posePhoto]=useState(false);
  const [approach,aim]=useState<{item:Piece;pose:string}|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);

  function tab(next:Mode|"Travel"){
    if(busy||next===mode)return;
    posePhoto(false);
    if(dirty&&(build||mode==="Character")){ask(next);return;}
    proceed(next);
  }
  function proceed(next:Mode|"Travel"){
    ask(null);
    if(next==="Travel"){void task("travel");return;}
    setMode(next);
  }
  function reset(){arrange(design.layout);dress(design.look);remember([]);pick(-1);choose("");tell("");}
  useEffect(()=>{gate.current=tab;return ()=>{gate.current=null;};});
  useEffect(()=>{if(pending)dialog.current?.showModal?.();else dialog.current?.close?.();},[pending]);
  function photograph(){
    const source=canvas.current;if(!source)return;
    const result=document.createElement("canvas");result.width=width;result.height=height;
    const ctx=result.getContext("2d")!;
    ctx.fillStyle="#231b40";ctx.fillRect(0,0,width,height);ctx.drawImage(source,0,0);
    const link=document.createElement("a");link.download="Starlight.png";link.href=result.toDataURL("image/png");link.click();
  }
  const [look,dress]=useState(design.look),[layout,arrange]=useState(design.layout);
  const [picked,pick]=useState(-1),[kind,choose]=useState(""),[hint,tell]=useState("");
  const [history,remember]=useState<Piece[][]>([]);
  const [pos,move]=useState(arrival);
  const [cursor,point]=useState({x:4,z:4});
  const canvas=useRef<HTMLCanvasElement>(null);
  const foreground=useRef<HTMLCanvasElement>(null);
  const path=useRef<Point[]>([]),frame=useRef(0),direction=useRef(0);
  const drag=useRef(-1);
  const [seat,sit]=useState<{item:Piece;pose:string}|null>(null);
  const pocket=pocketAfter(design,layout);
  const build=mode==="Build";
  const camera=useCamera(build?cursor:seat?.item??pos,bounds[0],mode==="Character"||mode==="Cards");
  const {view,follow,adjust,quality}=camera;
  const {x:left,z:top,scale:factor}=view;
  const tile=(x:number,y:number)=>floorPoint((x-480)/factor+480+left*80,y/factor+top*80*Math.sin(32*Math.PI/180));
  const oldSize=useRef(local.size);
  useEffect(()=>{
    if(oldSize.current!==local.size){oldSize.current=local.size;camera.set(1);}
  },[local.size]);
  const pinch=useRef(0);
  useEffect(()=>{
    const el=canvas.current;
    if(!el||mode==="Character"||mode==="Cards")return;
    function wheel(e:WheelEvent){
      if(e.ctrlKey||e.metaKey)return;
      e.preventDefault();adjust(-Math.sign(e.deltaY)*.15);
    }
    el.addEventListener("wheel",wheel,{passive:false});
    return ()=>el.removeEventListener("wheel",wheel);
  },[mode,bounds]);
  const dirty=build?layout.length!==design.layout.length||layout.some((p,i)=>{
    const q=design.layout[i];return p.kind!==q.kind||p.x!==q.x||p.z!==q.z||p.turn!==q.turn;
  }):mode==="Character"&&Object.keys(choices).some(k=>look[k as keyof Look]!==design.look[k as keyof Look]);
  useEffect(()=>{tell("");if(mode!=="Walk")sit(null);},[mode]);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};
    window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);
  const ground=useMemo(()=>typeof ImageData==="undefined"?null:roomMesh(layout,theme,addons,build,solo,view,quality,camera.season),[view,quality,camera.season,solo.ports,layout,theme,addons,build,local.light,local.size,local.finish,local.seed,solo.link]);
  const scene=useMemo(()=>typeof ImageData==="undefined"?null:new Scene(),[]);
  const position=useRef(arrival);
  function paint(x:number,z:number,yaw:number,phase:number){
    if(!ground||!scene||!canvas.current)return;
    scene.copy(cameraGround.current??ground);
    if(build){
      scene.at(cursor.x,cursor.z);scene.id=-1;
      const valid=open(layout.filter((_,i)=>i!==picked),cursor.x,cursor.z)&&!(cursor.x===5&&cursor.z===5)&&(!port||cursor.x!==arrival.x||cursor.z!==arrival.z);
      const color=valid?0x5df1ba:0xff7479;
      if(valid&&(kind||layout[picked])){
        furniture(scene,{...(layout[picked]??{kind,turn:0}),...cursor},addons,local.light,local.finish,local.seed);
        scene.at(cursor.x,cursor.z);
      }
      for(const sign of [-1,1]){
        scene.box(0,.05,.46*sign,.98,.04,.055,color);
        scene.box(.46*sign,.05,0,.055,.04,.98,color);
      }
    }
    if(mode==="Character"){
      scene.center=5;scene.factor=1;scene.zoom=2.25;
      actor(scene,look,addons,5,6.65,0,0);
      scene.zoom=1;
    }else if(seat&&mode==="Walk"){
      const {item,pose}=seat;
      actor(scene,look,addons,item.x,item.z,item.turn*Math.PI/2,0,pose);
    }else actor(scene,look,addons,x,z,yaw,phase,emote);
    scene.outline();
    canvas.current.getContext("2d")?.putImageData(scene.image,0,0);
    // Only foreground pixels occlude the interactive wall cards.
    const layer=foreground.current?.getContext("2d");
    if(layer){
      layer.clearRect(0,0,width,200);
      if(follow||factor!==1||seat||z<3||mode==="Character"||layout.some(p=>p.z<2)){
        for(let j=0;j<width*200;j++)if(scene.ids[j]===-1)scene.rgb[j]=0;
        layer.putImageData(scene.image,0,0,0,0,width,200);
      }
    }
  }
  useEffect(()=>{
    path.current=[];cancelAnimationFrame(frame.current);direction.current=0;
    if(!build&&!open(layout,position.current.x,position.current.z)){position.current=spawn;move(spawn);}
    paint(position.current.x,position.current.z,0,0);
    return ()=>cancelAnimationFrame(frame.current);
  },[layout,theme,addons,local.light,local.size,local.finish,local.seed,solo.link,look,mode,cursor,seat,emote,kind,picked]);
  const cameraGround=useRef(ground);
  cameraGround.current=ground;
  useEffect(()=>{
    if(!path.current.length)paint(position.current.x,position.current.z,direction.current,0);
  },[ground]);
  useEffect(()=>{
    if(!emote)return;
    const timer=window.setTimeout(()=>gesture(""),1800);return()=>clearTimeout(timer);
  },[emote]);
  const previousDone=useRef(local.done.length);
  useEffect(()=>{
    if(local.done.length>previousDone.current){sit(null);gesture("Cheer");}
    previousDone.current=local.done.length;
  },[local.done.length]);
  useEffect(()=>{
    if((!build||!dirty)&&JSON.stringify(design.layout)!==JSON.stringify(layout))arrange(design.layout);
  },[design.layout]);
  function approachSeat(item:Piece,pose:string){
    if(dirty){inspect("Save or discard your changes before sitting.");return;}
    tab("Walk");gesture("");sit(null);aim({item,pose});
  }
  useEffect(()=>{
    if(!approach||mode!=="Walk")return;
    const {item,pose}=approach;
    const start=position.current;
    const steps=seatPath(layout,start,item,bounds);
    aim(null);
    if(!steps){inspect("Clear a path to the seat in Build mode.");return;}
    const finish=()=>{
      sit({item,pose});
      if(pose!=="Rest"&&!local.seated&&["chair","stool"].includes(item.kind))void task("seat");
    };
    if(steps.length)walk(steps,finish);else finish();
  },[approach,mode]);
  const target=objective(local,layout,filled).target;
  const marker=useMemo(()=>target==="chair"?readingSeat(layout,pos,bounds):layout.find(item=>item.kind===target),
    [layout,pos,target,bounds]);
  function read(){
    const chair=readingSeat(layout,position.current,bounds);
    if(chair){inspect("");approachSeat(chair,"Read");}
    else inspect("No seat is reachable. Move a chair or stool beside a clear path in Build.");
  }
  function startBuilding(kind=""){
    pick(-1);choose(kind);find("");tab("Build");
  }
  const markerX=marker?480+(marker.x-(left+5))*80*factor:0;
  const markerY=marker?(277+((marker.z-top)*.53-(target==="lamp"||target==="books"?1.92:1.32)*.848)*80)*factor:0;
  function goDoor(){
    if(mode!=="Walk"||seat||!port){tab("Travel");return;}
    const steps=route(layout,position.current,arrival,bounds);
    if(steps.length)walk(steps,()=>tab("Travel"));else tab("Travel");
  }
  function interact(item:Piece){
    if(["chair","stool","bed"].includes(item.kind)){approachSeat(item,item.kind==="bed"?"Rest":"Sit");return;}
    if(item.kind==="books"){read();return;}
    const p=position.current;
    if(Math.abs(p.x-item.x)+Math.abs(p.z-item.z)===1){use();return;}
    const paths=Object.values(dirs).map(([dx,dz])=>({x:item.x+dx,z:item.z+dz}))
      .filter(q=>open(layout,q.x,q.z)).map(q=>q.x===p.x&&q.z===p.z?[]:route(layout,p,q,bounds))
      .filter(steps=>steps.length).sort((a,b)=>a.length-b.length);
    function use(){if(item.kind==="lamp")void task("light");else if(item.kind==="case")tab("Cards");else inspect(label(item.kind)+" · Right-click or hold for actions.");};
    if(!paths.length)inspect("Clear a path in Build mode.");
    else if(paths[0].length)walk(paths[0],use);else use();
  }
  function walk(steps:Point[],arrive?:()=>void){
    if(seat){sit(null);return;}
    if(!steps.length)return;
    cancelAnimationFrame(frame.current);
    path.current=steps;
    const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    let start=performance.now();
    function tick(now:number){
      const p=position.current,q=path.current[0];
      if(!q)return;
      const f=reduced?1:Math.min(1,Math.max(0,(now-start)/(run?105:205)));
      const dx=q.x-p.x,dz=q.z-p.z;
      direction.current=Math.atan2(dx,dz);
      paint(p.x+dx*f,p.z+dz*f,direction.current,Math.sin(f*Math.PI)*(run?1.45:1)*(path.current.length%2?1:-1));
      if(f===1){position.current=q;move(q);path.current.shift();start=now;}
      if(path.current.length)frame.current=requestAnimationFrame(tick);else arrive?.();
    }
    frame.current=requestAnimationFrame(tick);
  }
  function step(dir:string){
    const [dx,dz]=dirs[dir],p=build?cursor:position.current,x=p.x+dx,z=p.z+dz;
    if(build){if(x>=0&&x<bounds[0]&&z>=0&&z<bounds[1])point({x,z});}
    else if(!path.current.length&&mode!=="Character"&&open(layout,x,z))walk([{x,z}]);
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(busy||pending||menu||e.repeat&&e.key.toLowerCase()==="b"||e.shiftKey&&e.key!=="+"||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.target instanceof HTMLElement&&e.target.closest("input,select,textarea,[contenteditable=true]"))return;
      const k=e.key.toLowerCase(),dir=keys[k]??k;
      if(photo){if(k==="escape")posePhoto(false);return;}
      if(["+","=","-","_","0"].includes(k)){
        e.preventDefault();if(k==="0")camera.set(0);else adjust("-_".includes(k)?-.2:.2);return;
      }
      if(k==="b"||k==="escape"&&build){e.preventDefault();tab(build?"Walk":"Build");return;}
      if(Object.hasOwn(dirs,dir)&&mode!=="Character"){e.preventDefault();step(dir);}
    }
    window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
  });
  const lastButtons=useRef<boolean[]>([]);
  useEffect(()=>{
    if(!navigator.getGamepads||mode!=="Walk"||menu||pending||busy||photo)return;
    const timer=setInterval(()=>{
      if(document.hidden)return;
      const pad=Array.from(navigator.getGamepads()).find(p=>p?.mapping==="standard");
      if(!pad)return;
      const buttons=pad.buttons.map(b=>b.pressed),[x,y]=pad.axes;
      const pressed=(i:number)=>buttons[i]&&!lastButtons.current[i];
      if(pressed(4)||pressed(5))adjust(pressed(4)?-.2:.2);
      if(pressed(0)){
        const p=position.current;
        const near=layout.find(q=>Math.abs(q.x-p.x)+Math.abs(q.z-p.z)===1);
        if(seat)sit(null);
        else if(port&&p.x===arrival.x&&p.z===arrival.z)goDoor();
        else if(near)interact(near);
      }else if(buttons[14]||x<-.5)step("arrowleft");
      else if(buttons[15]||x>.5)step("arrowright");
      else if(buttons[12]||y<-.5)step("arrowup");
      else if(buttons[13]||y>.5)step("arrowdown");
      lastButtons.current=buttons;
    },65);
    return ()=>clearInterval(timer);
  });
  function update(next:Piece[]){
    if(port&&!clearPath(next,port,bounds)){tell("Keep the doorway and its path clear.");return;}
    remember([...history.slice(-29),layout]);arrange(next);pick(-1);choose("");tell("Preview · Save layout to keep changes.");
  }
  function put(p:Point,index=picked){
    if(!kind&&index<0){tell("Select furniture or choose an item to add.");return;}
    if(!open(layout.filter((_,j)=>j!==index),p.x,p.z)||p.x===5&&p.z===5){tell("Choose an empty tile away from the gold entrance.");return;}
    if(index<0&&layout.length>=32){tell("32 item limit. Remove an item first.");return;}
    update(index<0?[...layout,{...p,kind,turn:0}]:layout.map((v,j)=>j===index?{...v,...p}:v));
  }
  function hit(e:React.PointerEvent<HTMLCanvasElement>){
    const rect=e.currentTarget.getBoundingClientRect(),u=Math.floor((e.clientX-rect.left)*width/rect.width),v=Math.floor((e.clientY-rect.top)*height/rect.height);
    return {p:tile(u,v),id:ground?.ids[v*width+u]??-1};
  }
  const selected=layout[picked];
  const destination=useRef<Point|null>(null);
  useEffect(()=>{
    if(mode==="Walk"&&destination.current){
      walk(route(layout,position.current,destination.current,bounds));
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
    if(busy||photo)return;
    const card=target.closest<HTMLButtonElement>("[data-spot]");
    const rect=canvas.current!.getBoundingClientRect();
    const u=Math.floor((x-rect.left)*width/rect.width),v=Math.floor((y-rect.top)*height/rect.height);
    const p=tile(u,v),id=scene?.ids[v*width+u]??-1;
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
      if(pose)use.unshift([pose,()=>approachSeat(item,pose)]);
      if(model==="books")use.unshift(["Read",read]);
      if(item.kind==="lamp"&&!dirty)use.unshift([local.light?"Turn off":"Turn on",()=>void task("light")]);
      if(model==="case")use.push(["View displays",()=>tab("Cards")]);
      options.push(branch("Actions",use),branch("Move item",[["Move",selectItem],["Rotate",()=>{
        selectItem();remember([...history.slice(-29),layout]);
        arrange(layout.map((a,j)=>j===id?{...a,turn:(a.turn+1)%4}:a));
      }],["Pocket",()=>{tab("Build");update(layout.filter((_,j)=>j!==id));}]]));
    }else if(open(layout,p.x,p.z)){
      title="Floor · "+(p.x+1)+", "+(p.z+1);
      if(build&&(selected||kind))options.push(["Place here",()=>{point(p);put(p);}]);
      options.push(["Walk here",()=>{
        const start=position.current;
        tab("Walk");
        if(mode==="Walk")walk(route(layout,start,p,bounds));
        else if(!dirty)destination.current=p;
      }]);
      if(p.x!==5||p.z!==5)options.push(["Build here",()=>{tab("Build");point(p);pick(-1);choose("");}]);
    }
    if(id===-3)options.unshift(["Travel",goDoor]);
    if(!build&&!card&&id!==-3&&(id!==-1||open(layout,p.x,p.z)))options.unshift(["Enter Build Mode",()=>tab("Build")]);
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
        if(e.key==="Escape"){e.preventDefault();show(null);canvas.current?.focus();}
        if(e.key==="ArrowDown"||e.key==="ArrowUp"){
          e.preventDefault();buttons[(i+(e.key==="ArrowDown"?1:-1)+buttons.length)%buttons.length].focus();
        }
      }}>
      <strong>Choose action</strong><span>{menu.title}</span>
      {menu.options.map(([name,act,sub])=><button aria-haspopup={sub?"menu":undefined} role="menuitem" key={name} onClick={()=>{show(null);act();}}>{name}</button>)}
      <button role="menuitem" onClick={()=>show(null)}>Cancel</button>
    </div>,document.body)}
    {pending&&<dialog open={!HTMLDialogElement.prototype.showModal} ref={dialog} className="leave-game" aria-label="Unsaved changes" onCancel={e=>{e.preventDefault();ask(null);}}>
      <h2>Keep your changes?</h2>
      <button disabled={busy} onClick={async()=>{
        if(await save(build?{layout}:{look})){remember([]);proceed(pending);}
        else ask(null);
      }}>Save and exit</button>
      <button disabled={busy} onClick={()=>{reset();proceed(pending);}}>Discard and exit</button>
      <button disabled={busy} onClick={()=>ask(null)}>Keep building</button>
    </dialog>}
    <div className={"world-view "+quality+(camera.night?" night":" day")+(photo?" clean-shot":"")+(local.light?" illuminated":"")} style={{"--scale":factor} as React.CSSProperties}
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
        onTouchStart={e=>{if(e.touches.length===2){
          consumed.current=true;stopHold();drag.current=-1;
          const [a,b]=Array.from(e.touches);pinch.current=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
        }}}
        onTouchMove={e=>{if(e.touches.length===2&&pinch.current){
          const [a,b]=Array.from(e.touches),d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
          adjust((d-pinch.current)/180);pinch.current=d;
        }}}
        onPointerDown={e=>{
          if(menu||busy||mode==="Character"||e.button!==0||e.ctrlKey)return;
          const {id}=hit(e);
          if(!build)return;
          drag.current=id;e.currentTarget.setPointerCapture(e.pointerId);
          if(e.pointerType!=="touch"&&id>=0){pick(id);choose("");point({x:layout[id].x,z:layout[id].z});tell("Tap a free tile to move this item.");}
        }}
        onPointerCancel={()=>{drag.current=-1;}}
        onPointerUp={e=>{
          if(photo||menu||consumed.current||busy||mode==="Character"||e.button!==0||e.ctrlKey)return;
          if(!build){
            const target=hit(e);
            if(target.id===-3){goDoor();return;}
            if(mode==="Walk"&&layout[target.id]){interact(layout[target.id]);return;}
            walk(route(layout,position.current,target.p,bounds));return;
          }
          if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
          const {p,id}=hit(e),old=drag.current;drag.current=-1;
          if(old>=0&&old===id){pick(id);choose("");point({x:layout[id].x,z:layout[id].z});return;}
          if(p.x<0||p.z<0||p.x>=bounds[0]||p.z>=bounds[1])return;
          point(p);put(p,old>=0?old:picked);
        }}/>
      {!photo&&mode!=="Character"&&<>
        <div style={{position:"absolute",inset:0,transform:"translate("+((480*(1-factor)-left*80*factor)/960*100)+"%,"+(-top*factor*80*Math.sin(32*Math.PI/180)/640*100)+"%)",pointerEvents:"none"}}>{children}</div>
        {build&&<button className="exit-build" onClick={()=>tab("Walk")}>Exit Build</button>}
        {solo.other&&<button className="travel-door" onClick={goDoor}>{solo.link==="stairs"?"↗":"▣"} {solo.here==="shop"?"Greenhouse":"Home"}</button>}
        {local.sample&&<span className="window-print">{prints[local.sample]}</span>}
        {local.cards.length>0&&<div className="exhibit">{local.cards.map(k=><span className={local.center===k?"star-print":""} key={k}>{prints[k][0]}</span>)}</div>}
      </>}
      {!photo&&mode==="Walk"&&marker&&markerX>0&&markerX<960&&markerY>0&&markerY<640&&
        <span className="quest-pin" aria-hidden="true" style={{left:markerX/9.6+"%",top:markerY/6.4+"%"}}>✦</span>}
      {!photo&&quality!=="Low"&&mode!=="Character"&&local.light&&layout.map((item,i)=>item.kind==="lamp"&&
        <i className="lamp-glow" key={i} aria-hidden="true" style={{left:(480+(item.x-left-5)*80*factor)/9.6+"%",top:(277+((item.z-top)*.53-1.28)*80)*factor/6.4+"%",width:factor*17+"%"}}/>)}
      {!photo&&quality!=="Low"&&camera.effect!=="Clear"&&<div className="atmosphere" aria-hidden="true">
        {Array.from({length:quality==="High"?38:14},(_,i)=><i key={i} style={{left:(i*37%101)+"%",animationDelay:-(i*.43)+"s",animationDuration:camera.effect==="Rain"?"1.2s":4+i%4+"s"}}>{camera.effect==="Rain"?"╱":camera.effect==="Snow"?"❄":camera.effect==="Leaves"?"❧":"✧"}</i>)}
      </div>}
      <canvas className="scene-front" ref={foreground} width={width} height={200} aria-hidden="true"/>
    </div>
    {seat&&<button onClick={()=>sit(null)}>{seat.pose==="Rest"?"Resting":"Seated"} · Stand up</button>}
    {detail&&<div className="item-info" role="status">{detail} <button onClick={()=>inspect("")}>Close</button></div>}
    <div className="room-quick">
      {photo?<><button onClick={photograph}>Save PNG</button><button onClick={()=>posePhoto(false)}>Exit photo</button><small>Private labels and cards hidden</small></>:<>
        <small>Right-click or hold · B to build</small>
        {(mode==="Walk"||build)&&<>
          <button aria-label="Zoom out" onClick={()=>adjust(-.2)}>−</button>
          <button onClick={()=>camera.set(follow?0:1.35)}>{follow?"Whole floor":"Close view"}</button>
          <button aria-label="Zoom in" onClick={()=>adjust(.2)}>+</button>
          <button onClick={()=>{if(build)point(pos);camera.set(1.2);}}>Find me</button>
          {!build&&<button aria-pressed={run} onClick={()=>sprint(!run)}>Run</button>}
        </>}
        {!build&&<button onClick={()=>posePhoto(true)}>Photo mode</button>}
        {!build&&mode!=="Character"&&<button onClick={()=>{sit(null);gesture("Wave");}}>Wave</button>}
      </>}
    </div>
    {panel&&mode==="Walk"&&createPortal(<Projects key={solo.here} solo={solo} task={task} layout={layout} filled={filled} read={read} travel={()=>tab("Travel")} build={startBuilding}/>,panel)}
    {panel&&createPortal(<details><summary>Graphics · {quality}</summary>
      <label>Detail<select value={quality} onChange={e=>camera.graphics(e.target.value)}>{["Low","Medium","High"].map(k=><option key={k}>{k}</option>)}</select></label>
      <label>Weather<select value={camera.weather} onChange={e=>camera.sky(e.target.value)}>{["Seasonal","Clear","Snow","Rain","Leaves","Sparks"].map(k=><option key={k}>{k}</option>)}</select></label>
      <small>{camera.season} · {camera.night?"Night":"Day"} · Local clock. Gamepad stick to move, A to use, shoulders to zoom.</small>
    </details>,panel)}
    <div className="world-controls">
      {mode!=="Character"&&<div className="world-pad">{Object.keys(dirs).map((dir,i)=><button key={dir} aria-label={(build?"Cursor ":"Walk ")+dir.slice(5)} onClick={()=>step(dir)}>{"←→↑↓"[i]}</button>)}</div>}
      <small>{build?`Tile ${cursor.x+1}, ${cursor.z+1}`:mode==="Character"?"Preview your look before saving.":`WASD · Arrows · Tap floor  /  ${pos.x+1}, ${pos.z+1}`}</small>
    </div>
    {panel&&(build||mode==="Character")&&createPortal(<fieldset className="design-tools" disabled={busy}>
      {build?<><p>Drag furniture, or select it and tap an empty tile. Gold marks your entrance.</p>
        <label>Search inventory<input type="search" value={query} onChange={e=>find(e.target.value)}/></label>
        <div><strong>Pocket</strong>{pocket.length===0?"Empty":pocket.filter(([key])=>key.includes(query.toLowerCase())).map(([key,n])=>
          <button key={key} onClick={()=>{choose(key);pick(-1);tell("Choose a free tile to place this piece.");}}>{label(key)} × {n}</button>)}</div>
        <label>Add furniture<select value={kind} onChange={e=>{choose(e.target.value);pick(-1);tell("Tap an empty floor tile.");}}>
          <option value="">Choose item</option>{[...items,...Object.keys(addons).filter(k=>addons[k].category==="furniture")].filter(k=>k.includes(query.toLowerCase())||k===kind).sort((a,b)=>Number(solo.favorites.includes(b))-Number(solo.favorites.includes(a))).map(k=><option key={k} value={k}>{solo.favorites.includes(k)?"★ ":""}{label(k)}</option>)}
        </select></label>
        {kind&&<button onClick={()=>task("favorite",kind)}>{solo.favorites.includes(kind)?"Unfavorite":"Favorite"} {label(kind)}</button>}
        <div><button disabled={dirty} onClick={()=>task("snapshot")}>Snapshot saved layout</button>
        {local.snapshot&&<button onClick={()=>update(local.snapshot!.map(({uid,...p})=>layout.some(q=>q.uid===uid)?{...p,uid}:p))}>Preview snapshot</button>}</div>
        <label>Move existing · {layout.length}/32<select value={picked} onChange={e=>{pick(+e.target.value);choose("");}}>
          <option value={-1}>Select on floor</option>{layout.map((p,j)=><option key={j} value={j}>{label(p.kind)} · {p.x+1}, {p.z+1}</option>)}
        </select></label>
        <div><button disabled={!selected&&!kind} onClick={()=>put(cursor)}>Place here</button>
        <button disabled={!selected} onClick={()=>{arrange(layout.map((v,j)=>j===picked?{...v,turn:(v.turn+1)%4}:v));remember([...history.slice(-29),layout]);}}>Rotate</button>
        <button disabled={!selected} onClick={()=>update(layout.filter((_,j)=>j!==picked))}>Pocket</button>
        <button disabled={!history.length} onClick={()=>{arrange(history[history.length-1]);remember(history.slice(0,-1));pick(-1);tell("");}}>Undo</button>
        <button onClick={()=>update(starter().layout.map(p=>({...p,x:10-p.x,turn:(4-p.turn)%4})))}>Mirror studio</button>
        <button onClick={()=>update(starter().layout)}>Starter layout</button></div>
      </>:<div className="closet">{(Object.keys(choices) as (keyof Look)[]).map(cat=><label key={cat}>
        {({color:"Top color",dye:"Hair color",legs:"Bottoms"} as Record<string,string>)[cat]??label(cat)}
        <select value={look[cat]} onChange={e=>{dress({...look,[cat]:e.target.value});tell("");}}>
          {[...choices[cat],...Object.keys(addons).filter(k=>addons[k].category===cat)].map(k=><option key={k} value={k}>{label(k)}</option>)}
        </select></label>)}</div>}
      {!build&&<div><button disabled={dirty} onClick={()=>task("outfit")}>Store outfit preset</button>{solo.outfits.map((v,i)=><button key={i} onClick={()=>dress(v)}>Look {i+1}</button>)}</div>}
      <div><button className="commit-design" disabled={!dirty} onClick={async()=>{
        if(await save(build?{layout}:{look})){remember([]);tell("Changes applied.");}
      }}>{build?"Save layout":"Save outfit"}</button>
      <button disabled={!dirty} onClick={reset}>Discard</button></div>
      <small role="status">{dirty?"Unsaved preview. ":""}{hint}</small>
    </fieldset>,panel)}
  </>;
}
