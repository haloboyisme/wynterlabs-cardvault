import {SurfaceTray,coat,targets} from "./SurfaceTray";
import {aisle,browseAt,customer} from "./visitors";
import {Mastery} from "./Mastery";
import {drawOrbit} from "./Requests";
import {colors} from "./arcade";
import {sequence,frames as frameCount,smooth,stride,timeline,turnToward,type Action,type Motion,type Effects} from "./motion";
import {level,total} from "./Skills";
import {material} from "./Finishes";
import {wideWindow,wallId,faces,projectWall,movePane,wallContent,wallSource} from "./WallMove";
import type {Port} from "./solo";
import {hasInternet,type Device} from "./Devices";
import {pickupSeconds,anchored,categories,Thumbnail,usePickup} from "./BuildTools";
import {useCamera} from "./camera";
import {doorAccess,clearPath} from "./Planner";
import {readingSeat,seatPath} from "./quest";
import {landing,sizes,type Solo,type TaskFn} from "./solo";
import {Projects,prints} from "./Projects";
import {createPortal} from "react-dom";
import {useLayoutEffect,useEffect,useMemo,useRef,useState} from "react";
import {Scene,orbit,corners,width,height} from "./mesh";
import {actor,furniture,roomMesh} from "./models";
import {size,offset,approaches,bedroom,cells,fits,pocketAfter,choices,items,free,nearestRoute,route,starter,type Addons,type Design,type Look,type Piece,type Point} from "./world";

const spawn={x:5,z:5};
const dirs:Record<string,number[]>={arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]};
const keys:Record<string,string>={w:"arrowup",a:"arrowleft",s:"arrowdown",d:"arrowright"};
const storeNames:Record<string,string>={cardshelf:"Card shelf",cardstand:"Card stand",boxcase:"Sealed box case",deckrack:"Deck rack"};
const label=(s:string)=>storeNames[s]??(s==="longbed"?"Long bed":s==="table"?"Dining table":s.startsWith("local:")?"Local · "+s.slice(6):s[0].toUpperCase()+s.slice(1));
export type Mode="Walk"|"Character"|"Build"|"Cards";
export type Gate={current:((next:Mode|"Travel"|"Phone"|"Computer")=>void)|null};
type Props={advanced:()=>void;effects:Effects;playArcade:()=>void;cardNames:Record<string,string>;renderCard:(id:string)=>React.ReactNode;openApps:(d:Device,quests?:boolean)=>void;dock:React.ReactNode;deviceOpen:boolean;questPanel:HTMLDivElement|null;closeDevice:()=>void;previewing:boolean;saveWindows:(v:Record<string,string>)=>Promise<boolean>;framed:React.ReactNode[];lock:number;lockView:(value:number)=>void;gate:Gate;solo:Solo;task:TaskFn;filled:number;panel:HTMLDivElement|null;design:Design;addons:Addons;theme:number;busy:boolean;mode:Mode;tab:(mode:Mode)=>void;save:(value:Partial<Design>)=>Promise<boolean>;children:React.ReactNode};

export function World({advanced,effects,playArcade,cardNames,renderCard,openApps,dock,deviceOpen,questPanel,closeDevice,previewing,saveWindows,framed,lock,lockView,panel,design,addons,theme,busy,mode,tab:setMode,save,children,gate,solo,task,filled}:Props){
  const local=solo.room,bounds=sizes[local.size-1];
  const [menu,show]=useState<{x:number;y:number;title:string;options:Option[]}|null>(null);
  const [tank,feed]=useState<number|null>(null);
  useEffect(()=>{
    if(tank===null)return;
    const timer=setTimeout(()=>feed(null),3600);
    return ()=>clearTimeout(timer);
  },[tank]);
  const [run,sprint]=useState(false);
  const port:Port=solo.ports?.[solo.here]??local.entry??["front",8];
  const display:Port=local.showcase??["front",5];
  const arrival=solo.link||local.entry?landing(port,bounds[0]):spawn;
  const open=(items:Piece[],x:number,z:number)=>free(items,x,z,bounds);
  const [pending,ask]=useState<Mode|"Travel"|"Phone"|"Computer"|null>(null);
  const emoteTime=useRef(0);
  const [emote,gesture]=useState("");
  const [browse,viewFixture]=useState(-1);
  const [cardFilter,searchCards]=useState("");
  const [drawer,openDrawer]=useState(-1);
  const [slide,setSlide]=useState({id:-1,amount:0});
  useEffect(()=>{
    const id=drawer>=0?drawer:slide.id;
    if(id<0)return;
    const from=id===slide.id?slide.amount:0,to=drawer>=0?1:0;
    if(effects.reduced||quality==="Low"){setSlide({id:drawer,amount:to});return;}
    return sequence(510,i=>{
      const t=smooth(i/(frameCount-1));
      setSlide({id:i===frameCount-1?drawer:id,amount:from+(to-from)*t});
    },()=>{});
  },[drawer]);
  const [search,filterDrawer]=useState("");
  const [reverse,sortDrawer]=useState(false);
  const [query,find]=useState("");
  const [photo,posePhoto]=useState(false);
  const [approach,aim]=useState<{item:Piece;pose:string}|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);

  function tab(next:Mode|"Travel"|"Phone"|"Computer"){
    if(busy||next===mode)return;
    if(moving){cancelMove();return;}
    if(adding)cancelAdd();
    posePhoto(false);
    if(dirty&&(build||mode==="Character")){ask(next);return;}
    proceed(next);
  }
  function proceed(next:Mode|"Travel"|"Phone"|"Computer"){
    ask(null);
    if(next==="Travel"){setMode("Walk");queueTravel(true);return;}
    if(next==="Phone"||next==="Computer"){setMode("Walk");openApps(next,true);return;}
    setMode(next);
  }
  function reset(){arrange(design.layout);dress(design.look);redo([]);remember([]);pick(-1);choose("");tell("");}
  useLayoutEffect(()=>{gate.current=tab;return ()=>{gate.current=null;};});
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
  const [turn,rotate]=useState(0);
  const [category,filterCategory]=useState("All");
  const [future,redo]=useState<Piece[][]>([]);
  const [shadow,lift]=useState<number|null>(null);
  const [hover,highlight]=useState(-1);
  const [held,holding]=useState(-1);
  const [seconds,count]=useState(pickupSeconds);
  const [fixture,selectFixture]=useState<{id:number;from:Port;to:Port;shadow:boolean}|null>(null);
  const [ring,ringAt]=useState([0,0]);
  const skipRelease=useRef(false);
  const edge=useRef([0,0]);
  const touchHold=useRef(false);
  const [placed,flash]=useState<Point|null>(null);
  const [history,remember]=useState<Piece[][]>([]);
  const [pos,move]=useState(arrival);
  const [cursor,point]=useState({x:4,z:4});
  const canvas=useRef<HTMLCanvasElement>(null);
  const foreground=useRef<HTMLCanvasElement>(null);
  const path=useRef<Point[]>([]),frame=useRef(0),direction=useRef(0);
  const drag=useRef(-1);
  const [seat,sit]=useState<{item:Piece;pose:string}|null>(null);
  const roomCapacity=32+16*Math.max(0,local.size-3);
  const guest=customer(solo);
  const aislePath=useMemo(()=>aisle(layout,arrival,bounds),[layout,arrival.x,arrival.z,bounds]);
  const lastGuest=useRef<Point|null>(null),pauseGuest=useRef(0);
  const favoriteCard=layout.find(p=>p.display?.length&&aislePath.length&&Math.hypot(p.x-aislePath[1].x,p.z-aislePath[1].z)===1)?.display?.[0];
  const [conversation,focusGuest]=useState(false);
  useEffect(()=>{if(!deviceOpen)focusGuest(false);},[deviceOpen]);
  const pocket=pocketAfter(design,layout);
  const build=mode==="Build";
  const angle=useMemo(()=>orbit(lock,bounds),[lock,bounds]);
  const focus=build?cursor:seat?.item??pos;
  const camera=useCamera(angle.map(focus.x,focus.z),angle.span,mode==="Character"||mode==="Cards",!!lock,effects.reduced);
  function swivel(delta:number){lockView(lock?(lock-1+delta+4)%4+1:delta>0?1:4);}

  const {view,follow,adjust,quality}=camera;
  const {x:left,z:top,scale:factor}=view;
  const tile=(x:number,y:number)=>angle.tile((x-480)/factor+480+left*80,y/factor+top*80*Math.sin(32*Math.PI/180));
  // Project a card onto the wall plane, using the same yaw and pitch as the mesh.
  function frameStyle(x:number,z:number,dx:number,dz:number,y:number,w:number,h:number):React.CSSProperties{
    const center=angle.map(x,z),a=angle.a*dx-angle.b*dz,b=angle.b*dx+angle.a*dz;
    return {left:(480+(center.x-left-5)*80*factor)/9.6+"%",top:(277+((center.z-top)*.53-y*.848)*80)*factor/6.4+"%",
      width:w*80*factor/9.6+"%",height:h*67.84*factor/6.4+"%",transform:"translate(-50%,-50%) matrix("+a+","+(b*.53)+",0,1,0,0)"};
  }
  const frames=Object.entries(local.surfaces??{}).filter(([key,val])=>key.startsWith("hang:")&&val.startsWith("card"));
  const artPieces=useMemo(()=>layout.map(p=>!!p.display?.length),[layout]);
  const layerHeight=lock||frames.length||artPieces.some(Boolean)?height:200;
  const oldSize=useRef(local.size);
  useEffect(()=>{
    if(oldSize.current!==local.size){oldSize.current=local.size;camera.set(1);}
  },[local.size]);
  const pinch=useRef(0);
  useEffect(()=>{
    const el=canvas.current;
    if(deviceOpen||!el||mode==="Character"||mode==="Cards")return;
    function wheel(e:WheelEvent){
      if(e.ctrlKey||e.metaKey)return;
      e.preventDefault();adjust(-Math.sign(e.deltaY)*.15);
    }
    el.addEventListener("wheel",wheel,{passive:false});
    return ()=>el.removeEventListener("wheel",wheel);
  },[mode,bounds,deviceOpen,lock]);
  const dirty=build?layout.length!==design.layout.length||layout.some((p,i)=>{
    const q=design.layout[i];return JSON.stringify(p.products??[])!==JSON.stringify(q.products??[])||(p.caption??"")!==(q.caption??"")||(p.display??[]).join()!==(q.display??[]).join()||(p.tint??"")!==(q.tint??"")||!!p.compact!==!!q.compact||p.kind!==q.kind||p.x!==q.x||p.z!==q.z||p.turn!==q.turn;
  }):mode==="Character"&&Object.keys(choices).some(k=>look[k as keyof Look]!==design.look[k as keyof Look]);
  useEffect(()=>{viewFixture(-1);tell("");if(mode!=="Walk"){sit(null);openDrawer(-1);}},[mode]);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};
    window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);
  const adding=build&&!!kind&&picked<0;
  const moving=shadow!==null&&!!layout[picked];
  useEffect(()=>{
    edge.current=[0,0];
    if(!(moving||adding)||!follow)return;
    const tick=window.setInterval(()=>{
      const [dx,dz]=angle.step(...edge.current as [number,number]);
      if(dx||dz)point(p=>({x:Math.max(0,Math.min(bounds[0]-1,p.x+dx)),z:Math.max(0,Math.min(bounds[1]-1,p.z+dz))}));
    },180);
    return ()=>clearInterval(tick);
  },[moving,adding,follow,bounds,angle]);
  const priorView=useRef(lock);
  function cancelFixture(){
    lockView(priorView.current);
    selectFixture(null);
  }
  function selectWallItem(id:number,shadow=false){
    const from=wallSource(id,port,display);
    if(!from)return;
    if(dirty||previewing){inspect("Save or discard your current edits first.");return;}
    if(!build)tab("Build");
    cancelMove();choose("");inspect("");if(!shadow)camera.set(0);
    if(!fixture)priorView.current=lock;
    selectFixture({id,from,to:from,shadow});
    if(!shadow)lockView([1,1,4,2][faces.indexOf(from[0])]);
  }
  const doorway=fixture?.id===-3,caseMove=fixture?.id===-5;
  const fixtureName=(id:number)=>id===-5?"card display":id===-3?solo.link||"door":"window";
  const finishes=local.surfaces??{};
  const accessible=useMemo(()=>doorway?doorAccess(layout,bounds):null,[doorway,layout,bounds]);
  const windowFrame=fixture&&!doorway&&!caseMove?wallContent(finishes,fixture.from)??"":"";
  function blocked(target:Port){
    const [face,n]=target;
    const radius=caseMove?2:wideWindow(windowFrame)?1:0;
    if(n<radius||n+radius>=bounds[face==="left"||face==="right"?1:0])return radius===1?"Needs space on both sides":"Needs five spaces";
    if(!caseMove&&face===display[0]&&Math.abs(n-display[1])<=2+radius)return "Reserved for cards";
    if(caseMove&&face===display[0]&&n===display[1])return "Current position";
    if(port[0]===face&&Math.abs(port[1]-n)<=radius)return "Doorway";
    for(let i=n-radius;i<=n+radius;i++)if(!(fixture?.from[0]===face&&fixture.from[1]===i)&&wallContent(finishes,[face,i]))return "Occupied";
    for(const i of [n-radius-1,n+radius+1]){
      if(fixture?.from[0]===face&&fixture.from[1]===i)continue;
      if(i>=0&&wideWindow(finishes[face==="front"?"pane:"+i:"hang:"+face+":"+i]))return "Window frame";
    }
    if(accessible&&!accessible(target))return "Blocked path";
    return "";
  }
  const ready=fixture&&!blocked(fixture.to);
  const previewRoom=useMemo(()=>{
    if(!fixture||!ready)return solo;
    if(caseMove)return {...solo,room:{...local,showcase:fixture.to}};
    if(doorway&&!solo.link)return {...solo,room:{...local,entry:fixture.to}};
    if(doorway)return {...solo,ports:{...solo.ports,[solo.here]:fixture.to}};
    return {...solo,room:{...local,surfaces:movePane(finishes,fixture.from,fixture.to)}};
  },[fixture,ready,solo,doorway]);
  const [wall,index]=previewRoom.room.showcase??display;
  const plane=wall==="front"?[index,-.18,1,0,angle.a]:wall==="bottom"?[index,bounds[1]-.82,-1,0,-angle.a]:
    wall==="left"?[-.18,index,0,-1,angle.b]:[bounds[0]-.82,index,0,1,-angle.b];
  function trackFixture(e:React.PointerEvent<HTMLCanvasElement>,pin=false){
    if(!fixture?.shadow)return;
    const {id}=hit(e);
    // A visible fixture gives an exact wall coordinate, even above the floor.
    const mounted=id===fixture.id?undefined:wallSource(id,port,display);
    // Project back along the viewing ray to the first wall above the floor.
    const rect=e.currentTarget.getBoundingClientRect();
    const u=(e.clientX-rect.left)*width/rect.width,v=(e.clientY-rect.top)*height/rect.height;
    const x=(u-480)/(80*factor)+left,z=(v/factor-277)/(80*Math.sin(32*Math.PI/180))+top;
    const wx=angle.cx+x*angle.a+z*angle.b,wz=angle.cz-x*angle.b+z*angle.a;
    const point=angle.lock?{x:wx,z:wz}:{x:x+5,z};
    const to=mounted??projectWall(point,angle.b,angle.a,bounds,caseMove?2:wideWindow(windowFrame)?1:0);
    if(pin&&blocked(to)){selectFixture({...fixture,to,shadow:true});return;}
    if(pin)lockView([1,1,4,2][faces.indexOf(to[0])]);
    if(pin||fixture.to[0]!==to[0]||fixture.to[1]!==to[1])selectFixture({...fixture,to,shadow:!pin});
  }
  async function placeFixture(){
    if(!fixture||!ready||busy||dirty||previewing)return;
    const ports=previewRoom.ports;
    const saved=caseMove||doorway&&!solo.link?await task(caseMove?"showcase":"entry",fixture.to.join(":")):
      doorway?ports&&await task("relocate",[solo.link,...ports.shop,...ports.garden].join(":")):
      await saveWindows(previewRoom.room.surfaces!);
    if(saved){lockView([1,1,4,2][faces.indexOf(fixture.to[0])]);selectFixture(null);tell("Wall position saved.");}
  }
  const movePanel=useRef<HTMLDivElement>(null);
  useEffect(()=>{if(!build)selectFixture(null);},[build]);
  useEffect(()=>{selectFixture(null);},[previewing,layout,local.surfaces,solo.ports]);
  useEffect(()=>{if(fixture&&!fixture.shadow)movePanel.current?.scrollIntoView?.({block:"nearest"});},[fixture?.id,fixture?.shadow]);
  const pickup=usePickup((id,index)=>{
    holding(-1);
    if(busy||!build&&mode!=="Walk")return;
    if(id>=100){
      skipRelease.current=true;drag.current=-1;consumed.current=true;
      selectWallItem(100-id,true);return;
    }
    if(!layout[id])return;
    pick(id);choose("");rotate(layout[id].turn);lift(index);
    point(cells(layout[id])[index]);skipRelease.current=true;drag.current=-1;
    tell("Shadow mode · R rotates · Esc cancels");
  });
  function stopPickup(){pickup.stop();holding(-1);}
  function beginPickup(id:number,p:Point){
    const index=cells(layout[id]).findIndex(t=>t.x===p.x&&t.z===p.z);
    count(pickupSeconds);holding(id);pickup.begin(id,Math.max(0,index));
  }
  function cancelMove(){stopPickup();lift(null);pick(-1);rotate(0);highlight(-1);tell("");}
  useEffect(()=>{
    if(held<0)return;
    const timer=setInterval(()=>count(n=>Math.max(1,n-1)),1000);
    const abort=()=>{stopPickup();drag.current=-1;};
    window.addEventListener("blur",abort);document.addEventListener("visibilitychange",abort);
    return ()=>{clearInterval(timer);window.removeEventListener("blur",abort);document.removeEventListener("visibilitychange",abort);};
  },[held]);
  useEffect(()=>{stopPickup();lift(null);highlight(-1);},[mode,layout,busy]);
  const candidate=moving?anchored(layout[picked],cursor,turn,shadow!):{...(layout[picked]??{kind,turn,model:addons[kind]?.model}),...cursor,compact:false};
  const dimensions=size(candidate);
  const footprint=candidate.turn%2?[dimensions[1],dimensions[0]]:dimensions;
  const others=layout.filter((_,i)=>i!==picked);
  const reason=!build?"":adding&&layout.length>=roomCapacity?"Room full · Pocket a piece first":!fits([...others,candidate],bounds)?"Clear the footprint and entrance":port&&!clearPath([...others,candidate],port,bounds)?"Keep the doorway accessible":"";
  const valid=!reason;
  function drop(at=cursor){
    if(!moving||busy)return;
    const placed=anchored(layout[picked],at,turn,shadow!);
    point(at);
    update(layout.map((v,i)=>i===picked?placed:v));lift(null);highlight(-1);
  }
  const cursorId=layout.findIndex(p=>cells(p).some(t=>t.x===cursor.x&&t.z===cursor.z));
  const activeId=!build?-1:held>=0?held:hover>=0?hover:picked>=0?picked:cursorId;
  const highlightItem=layout[activeId];
  const highlightTile=highlightItem&&cells(highlightItem)[0];
  const ground=useMemo(()=>typeof ImageData==="undefined"?null:roomMesh(layout,theme,addons,build,previewRoom,view,quality,camera.season,moving?picked:-1,angle),[fixture,angle,moving,picked,view,quality,camera.season,local.surfaces,local.entry,local.showcase,solo.ports,layout,theme,addons,build,local.light,local.size,local.finish,local.seed,solo.link]);
  const scene=useMemo(()=>typeof ImageData==="undefined"?null:new Scene(),[]);
  const position=useRef(arrival);
  const motion=useRef<Motion|null>(null),cancelClip=useRef<(()=>void)|null>(null);
  const background=useRef<{base:Scene;clean:Scene}|null>(null);
  const closetVisit=useRef<Piece|null>(null);
  const [warning,warn]=useState<Point|null>(null);
  const [contact,doing]=useState("");
  const intentKey=useRef("");
  const [goal,mark]=useState<Point|null>(null);
  const [inspected,examineCard]=useState("");
  const simple=effects.reduced||quality==="Low";
  function abortClip(){
    cancelClip.current?.();cancelClip.current=null;motion.current=null;background.current=null;
  }
  function animate(action:Action,item:Piece|undefined,finish:()=>void,reverse=false){
    if(cancelClip.current&&motion.current?.action===action&&motion.current.item===item)return;
    abortClip();
    const redraw=()=>latestPaint.current(position.current.x,position.current.z,direction.current,0);
    let contacted=false;
    const contact=()=>{
      if(contacted)return;
      contacted=true;
      if(action==="Type"||action==="Arcade"){effects.cue("keys");effects.cue("keys",.07);}
      else if(action==="Inspect"||action==="Card"||action==="Read")effects.cue("paper");
      else if(action==="Wardrobe")effects.cue("slide");
      else if(action==="Door")effects.cue("door");
      else if(action==="Switch")effects.cue("switch");
      else effects.cue("wood");
    };
    if(simple||typeof ImageData==="undefined"){contact();finish();return;}
    doing(action);
    cancelClip.current=timeline(action,reverse,progress=>{
      motion.current={action,item,progress};
      if((reverse?1-progress:progress)>.45)contact();
      redraw();
    },()=>{abortClip();doing("");redraw();finish();});
  }
  function stand(){
    if(seat)animate(seat.pose as Action,seat.item,()=>sit(null),true);
  }
  const trail=useRef<{x:number;z:number;at:number}|undefined>(undefined);
  function paint(x:number,z:number,yaw:number,phase:number){
    if(!ground||!scene||!canvas.current)return;
    scene.revealPlayer=mode==="Walk"&&!photo;
    const base=cameraGround.current??ground,clip=motion.current;
    const now=simple?0:performance.now(),t=clip?.progress??0;
    const prop=clip?.item;
    if(clip&&(clip.action==="Door"||clip.action==="Wardrobe")){
      // Cache the room without the moving part for this camera angle.
      if(background.current?.base!==base)background.current={base,clean:roomMesh(layout,theme,addons,false,solo,view,quality,camera.season,prop?layout.indexOf(prop):-1,angle,clip.action==="Door")};
      scene.copy(background.current.clean);
      if(prop){
        scene.id=layout.indexOf(prop);
        furniture(scene,prop,addons,local.light,local.finish,local.seed,t);
      }else{
        const [side]=port,door=landing(port,bounds[0]);
        const yaw=side==="front"?0:side==="bottom"?Math.PI:side==="left"?Math.PI/2:-Math.PI/2;
        const swing=t*1.36;
        const dx=.485*(1-Math.cos(swing)),dz=.485*Math.sin(swing)-.05;
        scene.at(door.x+dx*Math.cos(yaw)+dz*Math.sin(yaw),door.z-dx*Math.sin(yaw)+dz*Math.cos(yaw),yaw+swing);
        scene.id=-3;
        scene.box(0,1.17,0,.97,2.27,.07,parseInt((local.surfaces?.door??"#42c6b7").slice(1),16));
        if(local.surfaces?.doorStyle==="round")scene.ball(0,1.68,.07,.34,.34,.04,0xbffafa);
        else if(local.surfaces?.doorStyle==="slats")for(let i=0;i<6;i++)scene.box(0,1.35+i*.13,.07,.68,.06,.04,0xe58c56);
        else scene.box(0,1.68,.065,.66,.79,.05,0xbffafa);
        scene.ball(-.29,.99,.14,.08,.08,.08,0xffce58);
      }
    }else scene.copy(base);
    if(prop&&(clip?.action==="Type"||clip?.action==="Arcade")){
      scene.at(prop.x,prop.z,prop.turn*Math.PI/2);scene.id=layout.indexOf(prop);
      const arcade=clip.action==="Arcade";
      scene.box(0,(arcade?1.13:prop.kind==="laptop"?1.21:1.42)+.3*(t-.5),arcade?.49:.01,.59,.044,.02,0x89ffef);
    }
    if(path.current.length&&mode==="Walk"){
      const end=path.current[path.current.length-1];
      scene.at(end.x,end.z);scene.id=-1;
      for(const sign of [-1,1]){
        scene.box(.41*sign,.047,0,.038,.025,.84,0x82ffe6);
        scene.box(0,.047,.41*sign,.84,.025,.038,0x82ffe6);
      }
    }
    if(mode==="Walk"&&slide.id>=0&&layout[slide.id]?.kind==="drawer"){
      const d=layout[slide.id];
      scene.id=slide.id;scene.at(d.x,d.z,d.turn*Math.PI/2);
      const extension=.24*slide.amount;
      scene.box(0,.87,.47+extension/2,.78,.12,extension+.02,0x39243e);
      scene.box(0,.89,.44+extension,.86,.29,.08,d.tint?parseInt(d.tint.slice(1),16):0xe58c56);
      scene.ball(0,.89,.51+extension,.07,.07,.06,0xffce58);
    }
    if(build){
      if(highlightItem&&!moving&&!adding){
        scene.id=-1;
        for(const p of cells(highlightItem)){
          scene.at(p.x,p.z);
          for(const j of [-1,1]){
            scene.box(.47*j,.05,0,.046,.045,.95,0xffdd72);
            scene.box(0,.05,.47*j,.95,.045,.046,0xffdd72);
          }
        }
      }
      scene.at(cursor.x,cursor.z);scene.id=-1;
      const color=valid?0x5df1ba:0xff7479;
      if(moving||adding){
        if(moving)for(const p of cells(layout[picked])){
          scene.at(p.x,p.z);
          for(const j of [-1,1]){
            scene.box(.46*j,.04,0,.025,.02,.92,0x897bc2);
            scene.box(0,.04,.46*j,.92,.02,.025,0x897bc2);
          }
        }
        scene.id=-4;
        furniture(scene,candidate,addons,local.light,local.finish,local.seed);
        scene.id=-1;
      }else if(valid&&(kind||layout[picked]))furniture(scene,candidate,addons,local.light,local.finish,local.seed);
      for(const tile of cells(candidate)){
        scene.at(tile.x,tile.z);
        for(const sign of [-1,1]){
          scene.box(0,.05,.46*sign,.98,.04,.055,color);
          scene.box(.46*sign,.05,0,.055,.04,.98,color);
        }
        if(!valid)for(let i=-3;i<=3;i++)for(const sign of [-1,1])scene.box(i*.1,.08,i*.1*sign,.1,.05,.1,color);
      }
      if(kind||layout[picked])for(const tile of approaches(candidate)){
        if(!open(others,tile.x,tile.z))continue;
        scene.at(tile.x,tile.z,candidate.turn*Math.PI/2);
        for(let i=0;i<4;i++)scene.box(0,.06,i*.09-.14,.09+i*.09,.04,.08,0xffce58);
      }
    }
    if(mode==="Walk"&&tank!==null&&layout[tank]?.kind==="aquarium"){
      const fish=layout[tank];
      scene.at(fish.x,fish.z,fish.turn*Math.PI/2);scene.id=tank;
      for(let i=0;i<6;i++)scene.ball(.28*Math.sin(i*3.8),1.44-((now/2200+i*.16)%1)*.6,.37,.034,.034,.034,0xffda65);
      scene.id=-1;
    }
    if(mode==="Walk"&&guest&&aislePath.length&&!photo){
      const spot=browseAt(aislePath,simple?2000:now);
      const visitor=now<pauseGuest.current&&lastGuest.current?{...lastGuest.current,phase:0,yaw:0}:spot;
      lastGuest.current=visitor;
      if(Math.hypot(visitor.x-x,visitor.z-z)>.72)
        actor(scene,guest.look,{},visitor.x,visitor.z,visitor.yaw,visitor.phase,"",0,now,1,0,-20);
    }
    if(mode==="Walk"&&!seat)drawOrbit(scene,solo.arcade,x,z,now,trail,bounds);
    const glow=solo.arcade?.glow;
    if(glow&&glow!=="off"&&mode==="Walk"&&!seat){
      scene.at(x,z);scene.id=-1;
      for(let i=0;i<16;i++)scene.box(.47*Math.cos(i*Math.PI/8),.04,.47*Math.sin(i*Math.PI/8),.09,.035,.09,colors[glow]);
    }
    if(mode==="Character"){
      scene.center=5;scene.factor=1;scene.zoom=2.25;
      actor(scene,look,addons,5,6.65,0,0);
      scene.zoom=1;
    }else if(mode==="Walk"&&(seat||prop&&clip&&["Rest","Sit","Read"].includes(clip.action))){
      const item=seat?.item??prop!,pose=seat?.pose??clip!.action;
      const blend=clip?t:1;
      const places=approaches(item);
      const index=places.findIndex(t=>t.x===position.current.x&&t.z===position.current.z);
      const anchor=offset(item,(item.model??item.kind)==="sofa"?Math.max(0,index):0,0);
      if(pose==="Rest")scene.mattress=size(item)[1];
      scene.recline=blend;
      actor(scene,look,addons,x+(anchor.x-x)*blend,z+(anchor.z-z)*blend,turnToward(yaw,item.turn*Math.PI/2,blend),0,pose,0,now,blend);
      scene.mattress=0;scene.recline=1;
    }else{
      const hold=clip&&["Type","Arcade","Door","Wardrobe","Card","Inspect"].includes(clip.action);
      const reach=clip?Math.sin(Math.PI*Math.min(1,t*1.04))*(hold?.35:1)+(hold?.65*smooth(Math.min(1,t*3)):0):slide.amount;
      actor(scene,look,addons,x,z,yaw,phase,clip?.action??(inspected?"Card":emote),inspected?1:reach,clip?160+740*t:emote?emoteTime.current:phase||mode==="Walk"?now:0);
    }
    if(fixture?.shadow){
      const [side]=fixture.to,anchor=landing(fixture.to,bounds[0]);
      scene.at(anchor.x,anchor.z,side==="front"?0:side==="bottom"?Math.PI:side==="left"?Math.PI/2:-Math.PI/2);
      scene.id=-6;
      const tint=ready?0x56ffe2:0xff647b,w=caseMove?4.95:windowFrame.startsWith("grand-")?2.68:wideWindow(windowFrame)?2.28:1,y=doorway?1.23:windowFrame.startsWith("grand-")?1.68:2,h=doorway?2.46:caseMove?2.38:1.92;
      for(const sign of [-1,1]){
        scene.box(sign*w/2,y,.09,.06,h,.07,tint);
        scene.box(0,y+sign*h/2,.09,w,.06,.07,tint);
      }
      scene.box(0,.08,.18,w,.075,.43,tint);
      scene.id=-7;
      scene.box(0,y,.065,w-.06,h-.06,.015,tint);
      scene.box(0,.09,.49,.28,.09,.26,tint);
    }
    scene.outline();
    if(fixture?.shadow){
      for(let i=0;i<scene.ids.length;i++)if(scene.ids[i]===-7)
        scene.rgb[i]=0xff000000|((scene.rgb[i]>>>1)&0x7f7f7f)+((ground.rgb[i]>>>1)&0x7f7f7f);
    }
    if(fixture?.shadow&&ready){
      const target=doorway||caseMove?fixture.id:wallId(faces.indexOf(fixture.to[0]),fixture.to[1]);
      for(let i=0;i<scene.ids.length;i++)if(scene.ids[i]===target)
        scene.rgb[i]=0xff000000|((scene.rgb[i]>>>1)&0x7f7f7f)+0x6e7f26;
    }
    if(build&&(moving||adding||highlightItem)){
      const id=moving||adding?-4:activeId;
      for(let i=width;i<scene.ids.length-width;i++){
        if(scene.ids[i]!==id)continue;
        if([i-1,i+1,i-width,i+width].some(j=>scene.ids[j]!==id))scene.rgb[i]=(moving||adding)&&!valid?0xff6666ff:0xffaaff57;
        else if(moving||adding)scene.rgb[i]=0xff000000|((scene.rgb[i]>>>1)&0x7f7f7f)+((ground.rgb[i]>>>1)&0x7f7f7f);
      }
    }
    canvas.current.getContext("2d")?.putImageData(scene.image,0,0);
    // Only foreground pixels occlude the interactive wall cards.
    const layer=foreground.current?.getContext("2d");
    if(layer){
      layer.clearRect(0,0,width,layerHeight);
      if(layerHeight===height||follow||factor!==1||seat||z<3||mode==="Character"||layout.some(p=>p.z<2)){
        for(let j=0;j<width*layerHeight;j++)if(scene.ids[j]===-1||scene.ids[j]===-5||scene.ids[j]<=-10||artPieces[scene.ids[j]])scene.rgb[j]=0;
        layer.putImageData(scene.image,0,0,0,0,width,layerHeight);
      }
    }
  }
  useEffect(()=>{
    abortClip();doing("");intentKey.current="";warn(null);mark(null);path.current=[];cancelAnimationFrame(frame.current);
    if(!build&&!open(layout,position.current.x,position.current.z)){position.current=spawn;move(spawn);}
    paint(position.current.x,position.current.z,direction.current,0);
    return ()=>{abortClip();cancelAnimationFrame(frame.current);};
  },[layout,theme,addons,local.light,local.size,local.finish,local.seed,solo.link,look,mode,cursor,seat,kind,picked,turn,moving,activeId]);
  const cameraGround=useRef(ground);
  cameraGround.current=ground;
  useEffect(()=>{
    if(!path.current.length&&!cancelClip.current)paint(position.current.x,position.current.z,direction.current,0);
  },[ground,slide,photo,inspected,simple,emote,solo.arcade?.companion,solo.arcade?.glow,guest?.name,tank]);
  useEffect(()=>{
    if(simple||emote||mode!=="Walk"||photo||deviceOpen||!scene)return;
    const timer=window.setInterval(()=>{
      if(!document.hidden&&!path.current.length&&!cancelClip.current&&!seat&&canvas.current?.getClientRects().length)
        latestPaint.current(position.current.x,position.current.z,direction.current,0);
    },240);
    return ()=>clearInterval(timer);
  },[scene,simple,mode,photo,deviceOpen,seat,emote]);
  useEffect(()=>{examineCard("");},[browse,mode]);
  useEffect(()=>{
    if(mode==="Character")return;
    const wardrobe=closetVisit.current;
    closetVisit.current=null;
    if(wardrobe&&mode==="Walk"&&!deviceOpen&&!busy&&layout.includes(wardrobe))
      animate("Wardrobe",wardrobe,()=>{},true);
  },[mode]);
  const lastLevel=useRef(level(total(solo)));
  useEffect(()=>{
    const next=level(total(solo));
    if(next>lastLevel.current){effects.cue("win");if(mode==="Walk"&&!seat)gesture("Cheer");}
    lastLevel.current=next;
  },[solo.xp]);
  useEffect(()=>{
    if(!emote)return;
    if(simple||!scene||deviceOpen||mode!=="Walk"){
      const timer=window.setTimeout(()=>gesture(""),1800);
      return ()=>clearTimeout(timer);
    }
    return sequence(1800,i=>{
      emoteTime.current=1800*i/(frameCount-1);
      if(!path.current.length&&!cancelClip.current&&!photo)
        latestPaint.current(position.current.x,position.current.z,direction.current,0);
    },()=>{emoteTime.current=0;gesture("");});
  },[emote,simple,scene,deviceOpen,mode,photo]);
  const previousDone=useRef(local.done.length);
  useEffect(()=>{
    if(local.done.length>previousDone.current){sit(null);gesture("Cheer");}
    previousDone.current=local.done.length;
  },[local.done.length]);
  useEffect(()=>{
    if((!build||!dirty)&&JSON.stringify(design.layout)!==JSON.stringify(layout))arrange(design.layout);
  },[design.layout]);
  function showBlocked(targets:Point[]){
    const tile=targets.find(t=>t.x>=0&&t.z>=0&&t.x<bounds[0]&&t.z<bounds[1]);
    warn(tile??null);
  }
  function approachSeat(item:Piece,pose:string){
    if(busy||repeating(approaches(item),pose))return;
    if(dirty){inspect("Save or discard your changes before sitting.");return;}
    viewFixture(-1);stopWalking();openDrawer(-1);
    if(item.compact){inspect("Select this piece in Build and choose Full size before using it.");return;}
    tab("Walk");gesture("");sit(null);aim({item,pose});
  }
  useEffect(()=>{
    if(!approach||mode!=="Walk")return;
    if(busy||deviceOpen||photo||menu){aim(null);return;}
    const {item,pose}=approach;
    const start=position.current;
    const steps=layout.includes(item)?seatPath(layout,start,item,bounds):undefined;
    aim(null);
    if(!steps){
      showBlocked(approaches(item));
      inspect(pose==="Rest"?"Clear a space along either side of the bed.":"Clear a path to the seat in Build mode.");return;
    }
    const finish=()=>animate(pose as Action,item,()=>{
      sit({item,pose});
      if(pose!=="Rest"&&!local.seated&&["chair","stool"].includes(item.kind))void task("seat");
    });
    if(steps.length)walk(steps,finish);
    intentKey.current=pose+JSON.stringify(approaches(item));
    if(!steps.length)finish();
  },[approach,mode]);
  function read(){
    const chair=readingSeat(layout,position.current,bounds);
    if(chair){inspect("");approachSeat(chair,"Read");}
    else inspect("No seat is reachable. Move a chair or stool beside a clear path in Build.");
  }
  function startBuilding(kind=""){
    pick(-1);choose(kind);find("");tab("Build");
  }
  const screen=(p:Point)=>angle.map(p.x,p.z);
  function stopWalking(){
    abortClip();doing("");intentKey.current="";warn(null);mark(null);
    cancelAnimationFrame(frame.current);
    path.current=[];
    paint(position.current.x,position.current.z,direction.current,0);
  }
  useEffect(()=>{
    if(deviceOpen||photo||busy||menu||previewing)stopWalking();
  },[deviceOpen,photo,busy,menu,previewing]);
  const [request,queueUse]=useState<{targets:Point[];face:(at:Point)=>number;use:()=>void;intent:string;layout:Piece[]}|null>(null);
  function repeating(targets:Point[],intent:string){
    const key=intent+JSON.stringify(targets);
    return intentKey.current===key&&(path.current.length>0||!!cancelClip.current);
  }
  function approachObject(targets:Point[],face:(at:Point)=>number,use:()=>void,intent="use"){
    if(repeating(targets,intent))return;
    if(moving||adding){inspect("Finish placement first.");return;}
    if(dirty||busy){inspect("Save your layout first.");return;}
    viewFixture(-1);stopWalking();sit(null);gesture("");openDrawer(-1);inspect("");tab("Walk");
    queueUse({targets,face,use,intent,layout});
  }
  useEffect(()=>{
    if(!request)return;
    queueUse(null);
    if(mode!=="Walk"||request.layout!==layout||busy||deviceOpen||photo||menu)return;
    const steps=nearestRoute(layout,position.current,request.targets,bounds);
    if(!steps){showBlocked(request.targets);inspect("I can’t reach that. Clear a path in Build mode.");return;}
    const finish=()=>{
      const at=position.current;
      if(!request.targets.some(t=>t.x===at.x&&t.z===at.z)||!open(layout,at.x,at.z))return;
      direction.current=request.face(at);
      latestPaint.current(at.x,at.z,direction.current,0);
      request.use();
    };
    if(steps.length)walk(steps,finish);
    intentKey.current=request.intent+JSON.stringify(request.targets);
    if(!steps.length)finish();
  },[request,mode]);
  function wallUse([side,n]:Port,radius:number,use:()=>void){
    const targets=Array.from({length:radius*2+1},(_,i)=>landing([side,n+i-radius],bounds[0]));
    approachObject(targets,()=>side==="front"?Math.PI:side==="bottom"?0:side==="left"?-Math.PI/2:Math.PI/2,use);
  }
  function talkToGuest(){
    const p=lastGuest.current;
    if(!guest||!p)return;
    pauseGuest.current=performance.now()+15000;
    const x=Math.round(p.x),z=Math.round(p.z);
    approachObject([{x:x-1,z},{x:x+1,z},{x,z:z+1},{x,z:z-1}],
      at=>Math.atan2(p.x-at.x,p.z-at.z),()=>animate("Reach",undefined,()=>{
        focusGuest(true);openApps("Phone",true);
      }),"visitor");
  }
  function openFrame(){wallUse(display,2,()=>animate("Inspect",undefined,()=>setMode("Cards")));}
  const [travelRequested,queueTravel]=useState(false);
  useEffect(()=>{
    if(travelRequested&&mode==="Walk"&&!busy){queueTravel(false);goDoor();}
  },[travelRequested,mode,busy]);
  function goDoor(){
    if(!solo.other){inspect("Complete a project to connect this door to the greenhouse.");return;}
    wallUse(port,0,()=>animate("Door",undefined,()=>void task("travel")));
  }
  function questPlant(value:string){
    const plants=layout.filter(p=>p.kind==="plant");
    closeDevice();
    approachObject(plants.flatMap(approaches),at=>{
      const pot=plants.find(p=>Math.abs(at.x-p.x)+Math.abs(at.z-p.z)===1)!;
      return Math.atan2(pot.x-at.x,pot.z-at.z);
    },()=>animate("Plant",undefined,()=>void task("seed",value).then(saved=>{if(saved)openApps("Phone",true);})));
  }
  function questLamp(){
    const lamps=layout.filter(p=>p.kind==="lamp");
    const targets=lamps.flatMap(approaches);
    closeDevice();
    approachObject(targets,at=>{
      const lamp=lamps.find(p=>Math.abs(at.x-p.x)+Math.abs(at.z-p.z)===1)!;
      return Math.atan2(lamp.x-at.x,lamp.z-at.z);
    },()=>animate("Switch",undefined,()=>void task("light").then(saved=>{if(saved)openApps("Phone",true);})));
  }
  function interact(item:Piece,computer=false){
    const model=item.model??item.kind;
    if(["chair","stool","bed","longbed","sofa"].includes(model)){
      approachSeat(item,model.endsWith("bed")?"Rest":"Sit");return;
    }
    const footprint=cells(item);
    approachObject(approaches(item),at=>{
      const contact=footprint.find(p=>Math.abs(p.x-at.x)+Math.abs(p.z-at.z)===1)??item;
      return Math.atan2(contact.x-at.x,contact.z-at.z);
    },()=>{
      const action=computer?"Type":model==="console"?"Arcade":model==="wardrobe"?"Wardrobe":model==="lamp"?"Switch":
        storeNames[item.kind]||model==="case"?"Inspect":model==="plant"?"Plant":"Reach";
      if(model==="drawer"){effects.cue("slide");use();}
      else animate(action,item,use);
    },item.kind+layout.indexOf(item)+(computer?"app":""));
    function use(){
      if(storeNames[item.kind])viewFixture(layout.indexOf(item));
      else if(model==="aquarium"){feed(layout.indexOf(item));inspect("The fish dart up for a snack.");}
      else if(model==="pedestal"){gesture("Cheer");inspect("The prism catches the neon light.");}
      else if(model==="gumball"){gesture("Cheer");inspect("A capsule pops open. Inside is a tiny paper star.");}
      else if(model==="jukebox"){gesture("Wave");inspect("The jukebox flashes in time with your wave.");}
      else if(model==="console")playArcade();
      else if(computer)openApps("Computer");
      else if(model==="case")setMode("Cards");
      else if(item.kind==="drawer")openDrawer(layout.indexOf(item));
      else if(item.kind==="lamp")void task("light");
      else if(model==="wardrobe"){closetVisit.current=item;setMode("Character");}
      else if(model==="desk"||model==="books")read();
      else if(item.kind==="computer"||item.kind==="laptop")inspect("Right-click or press and hold the "+item.kind+", then choose Use "+item.kind+".");
      else if(model==="table"){gesture("Wave");inspect("The table is set for four.");}
      else inspect(label(item.kind)+" · Right-click or hold for actions.");
    }
  }
  const latestPaint=useRef(paint);
  latestPaint.current=paint;
  function walk(steps:Point[],arrive?:()=>void){
    if(seat){sit(null);return;}
    viewFixture(-1);stopWalking();openDrawer(-1);
    if(!steps.length)return;
    path.current=steps;mark(steps.at(-1)!);
    const reduced=effects.reduced;
    let start=performance.now(),previous=direction.current,lastDraw=-Infinity;
    function tick(now:number){
      const p=position.current,q=path.current[0];
      if(!q)return;
      const f=reduced?1:Math.min(1,Math.max(0,(now-start)/(run?105:205)));
      if(f<1&&now-lastDraw<(quality==="Low"?50:30)){frame.current=requestAnimationFrame(tick);return;}
      lastDraw=now;
      const dx=q.x-p.x,dz=q.z-p.z;
      direction.current=turnToward(previous,Math.atan2(dx,dz),Math.min(1,f*2));
      latestPaint.current(p.x+dx*f,p.z+dz*f,direction.current,stride(f,path.current.length%2?1:-1)*(run?1.45:1));
      if(f===1){previous=direction.current;if(!reduced)effects.cue(["oak","rose"].includes(local.surfaces?.floor??"oak")?"wood":"step");position.current=q;move(q);path.current.shift();start=now;}
      if(path.current.length)frame.current=requestAnimationFrame(tick);else {mark(null);arrive?.();}
    }
    frame.current=requestAnimationFrame(tick);
  }
  function step(dir:string){
    if(build)highlight(-1);
    const [dx,dz]=angle.step(dirs[dir][0],dirs[dir][1]),p=build?cursor:position.current,x=p.x+dx,z=p.z+dz;
    if(build){if(x>=0&&x<bounds[0]&&z>=0&&z<bounds[1])point({x,z});}
    else if(!path.current.length&&mode!=="Character"&&open(layout,x,z))walk([{x,z}]);
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(mode==="Cards"&&e.key==="Escape"&&!deviceOpen&&!busy&&!pending&&!menu&&!e.defaultPrevented){
        e.preventDefault();tab("Walk");return;
      }
      if(deviceOpen||busy||pending||menu||e.repeat&&e.key.toLowerCase()==="b"||e.shiftKey&&e.key!=="+"||e.ctrlKey||e.metaKey||e.altKey||e.defaultPrevented||e.target instanceof HTMLElement&&e.target.closest("input,select,textarea,[contenteditable=true]"))return;
      const k=e.key.toLowerCase(),dir=keys[k]??k;
      if(mode==="Walk"&&Object.hasOwn(dirs,dir)&&path.current.length&&!e.repeat)stopWalking();
      if(k==="escape"&&cancelClip.current){stopWalking();return;}
      if(k==="escape"&&inspected){examineCard("");return;}
      if(k==="escape"&&drawer>=0){openDrawer(-1);return;}
      if(k==="escape"&&browse>=0){viewFixture(-1);return;}
      if(k==="escape"&&path.current.length){stopWalking();return;}
      if(fixture){if(k==="escape")cancelFixture();return;}
      if(photo){if(k==="escape")posePhoto(false);return;}
      if((k==="["||k==="]")&&(build||mode==="Walk")){if(!e.repeat)swivel(k==="]"?1:-1);return;}
      if((build||mode==="Walk")&&["+","=","-","_","0"].includes(k)){
        e.preventDefault();if(k==="0")camera.set(0);else adjust("-_".includes(k)?-.2:.2);return;
      }
      if(k==="e"&&mode==="Walk"){
        const p=position.current;
        const near=layout.find(q=>approaches(q).some(t=>t.x===p.x&&t.z===p.z));
        if(e.repeat)return;
        if(seat)stand();else if(solo.link&&p.x===arrival.x&&p.z===arrival.z)goDoor();else if(near)interact(near);
        return;
      }
      if(held>=0&&k==="escape"){stopPickup();return;}
      if(adding&&(k==="escape"||k==="r"||k==="enter"&&e.target===canvas.current)){
        e.preventDefault();if(e.repeat)return;
        if(k==="escape")cancelAdd();else if(k==="r")rotate((turn+1)%4);else put(cursor);
        return;
      }
      if(moving&&["r","escape","enter"].includes(k)){
        e.preventDefault();if(e.repeat)return;
        if(k==="escape")cancelMove();else if(k==="r")rotate((turn+1)%4);else drop();
        return;
      }
      if(k==="b"||k==="escape"&&build){e.preventDefault();tab(build?"Walk":"Build");return;}
      if(Object.hasOwn(dirs,dir)&&(build||mode==="Walk")){e.preventDefault();step(dir);}
    }
    window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
  });
  const lastButtons=useRef<boolean[]>([]);
  useEffect(()=>{
    if(deviceOpen||!navigator.getGamepads||(!build&&mode!=="Walk")||menu||pending||busy||photo)return;
    const timer=setInterval(()=>{
      if(document.hidden)return;
      const pad=Array.from(navigator.getGamepads()).find(p=>p?.mapping==="standard");
      if(!pad){lastButtons.current=[];if(held>=0&&drag.current<0)stopPickup();return;}
      const buttons=pad.buttons.map(b=>b.pressed),[x,y]=pad.axes;
      const pressed=(i:number)=>buttons[i]&&!lastButtons.current[i];
      if(fixture){
        if(pressed(1))cancelFixture();
        else if(pressed(0)&&ready)void placeFixture();
        else if(pressed(4)||pressed(5)||pressed(12)||pressed(13)){
          const side=faces[(faces.indexOf(fixture.to[0])+(pressed(4)||pressed(12)?3:1))%4];
          lockView([1,1,4,2][faces.indexOf(side)]);
          selectFixture({...fixture,to:[side,caseMove?2:0],shadow:false});
        }else if(pressed(14)||pressed(15)){
          const [side,n]=fixture.to,r=caseMove?2:0;
          const length=bounds[side==="left"||side==="right"?1:0];
          selectFixture({...fixture,to:[side,Math.min(length-1-r,Math.max(r,n+(pressed(14)?-1:1)))],shadow:false});
        }
        lastButtons.current=buttons;return;
      }
      if(build){
        const id=layout.findIndex(p=>cells(p).some(q=>q.x===cursor.x&&q.z===cursor.z));
        if(pressed(1))adding?cancelAdd():cancelMove();
        else if(adding&&pressed(0))put(cursor);
        else if((moving||adding)&&pressed(5))rotate((turn+1)%4);
        else if(moving&&pressed(0))drop();
        else if(!moving&&pressed(0)&&id>=0)beginPickup(id,cursor);
        else if(!buttons[0]&&held>=0&&drag.current<0)stopPickup();
        if(held<0&&!buttons[0]){
          const dir=buttons[14]||x<-.5?"arrowleft":buttons[15]||x>.5?"arrowright":buttons[12]||y<-.5?"arrowup":buttons[13]||y>.5?"arrowdown":"";
          if(dir){step(dir);highlight(-1);}
          else if(!moving&&id>=0&&hover<0)highlight(id);
        }
        lastButtons.current=buttons;return;
      }
      if(pressed(1)){
        if(path.current.length||cancelClip.current)stopWalking();
        else if(inspected)examineCard("");
        else if(browse>=0)viewFixture(-1);
        else if(drawer>=0)openDrawer(-1);
        else if(seat)stand();
        else {warn(null);inspect("");}
        lastButtons.current=buttons;return;
      }
      if((path.current.length&&intentKey.current||cancelClip.current)&&
        (buttons.slice(12,16).some(Boolean)||Math.abs(x)>.5||Math.abs(y)>.5))stopWalking();
      if(pressed(4)||pressed(5))adjust(pressed(4)?-.2:.2);
      if(pressed(0)){
        const p=position.current;
        const near=layout.find(q=>approaches(q).some(t=>t.x===p.x&&t.z===p.z));
        if(seat)stand();
        else if(solo.link&&p.x===arrival.x&&p.z===arrival.z)goDoor();
        else if(near)interact(near);
      }else if(buttons[14]||x<-.5)step("arrowleft");
      else if(buttons[15]||x>.5)step("arrowright");
      else if(buttons[12]||y<-.5)step("arrowup");
      else if(buttons[13]||y>.5)step("arrowdown");
      lastButtons.current=buttons;
    },65);
    return ()=>clearInterval(timer);
  });
  function update(next:Piece[],keep=-1){
    if(!fits(next,bounds)){
      console.warn("Starlight placement conflict",cursor.x,cursor.z);
      tell("Clear the entire outline, including the gold entrance, or rotate the piece.");return;
    }
    if(port&&!clearPath(next,port,bounds)){tell("Keep the doorway and its path clear.");return;}
    const changed=next.find((p,i)=>p!==layout[i]);
    if(changed)flash(changed);
    redo([]);remember([...history.slice(-29),layout]);arrange(next);pick(keep);choose("");rotate(0);tell("Preview · Save layout to keep changes.");
  }
  function put(p:Point,index=picked,item=kind,rotation=turn){
    if(!item&&index<0){tell("Select furniture or choose an item to add.");return;}
    if(!open(layout.filter((_,j)=>j!==index),p.x,p.z)||p.x===5&&p.z===5){tell("Choose an empty tile away from the gold entrance.");return;}
    if(index<0&&layout.length>=roomCapacity){tell(roomCapacity+" item limit. Remove an item first.");return;}
    const store=index<0&&!!storeNames[item];
    update(index<0?[...layout,{...p,kind:item,turn:rotation,model:addons[item]?.model}]:layout.map((v,j)=>j===index?{...v,...p,compact:false}:v),store?layout.length:-1);
  }
  // Sidebar buttons keep pointer capture while crossing the gap to the canvas.
  const carry=useRef<{id:number;x:number;y:number;active:boolean}|null>(null);
  const suppressClick=useRef(false);
  const [ghost,float]=useState<{x:number;y:number;inside:boolean}|null>(null);
  function floorAt(x:number,y:number){
    const r=canvas.current?.getBoundingClientRect();
    if(!r||!r.width||!r.height||x<r.left||y<r.top||x>=r.right||y>=r.bottom)return;
    const p=tile((x-r.left)*width/r.width,(y-r.top)*height/r.height);
    if(p.x>=0&&p.z>=0&&p.x<bounds[0]&&p.z<bounds[1])return p;
  }
  function endCarry(){
    carry.current=null;float(null);edge.current=[0,0];
  }
  function cancelAdd(){
    endCarry();choose("");rotate(0);tell("");highlight(-1);
  }
  useEffect(()=>{
    const abort=()=>{if(carry.current?.active)cancelAdd();else endCarry();};
    window.addEventListener("blur",abort);
    return ()=>window.removeEventListener("blur",abort);
  },[]);
  useEffect(()=>{if(!build||busy||deviceOpen)endCarry();},[build,busy,deviceOpen]);
  function selectNew(item:string,scroll=true){
    if(fixture)cancelFixture();
    cancelMove();choose(item);
    if(!item)return;
    tell("Tap a free tile or drag the picture onto the floor.");
    if(scroll){
      const r=canvas.current?.getBoundingClientRect();
      if(r&&(r.bottom<120||r.top>window.innerHeight-100))canvas.current?.scrollIntoView?.({block:"center"});
    }
  }
  function trayProps(item:string){
    return {
      onDragStart:(e:React.DragEvent)=>e.preventDefault(),
      onPointerDown:(e:React.PointerEvent<HTMLButtonElement>)=>{
        if(e.button!==0||e.isPrimary===false||busy||carry.current)return;
        suppressClick.current=false;
        carry.current={id:e.pointerId,x:e.clientX,y:e.clientY,active:false};
        e.currentTarget.setPointerCapture?.(e.pointerId);
      },
      onPointerMove:(e:React.PointerEvent<HTMLButtonElement>)=>{
        const drag=carry.current;
        if(!drag||drag.id!==e.pointerId)return;
        const {clientX:x,clientY:y}=e;
        if(!drag.active){
          if(Math.hypot(x-drag.x,y-drag.y)<6)return;
          drag.active=true;suppressClick.current=true;selectNew(item,false);
          const box=canvas.current?.getBoundingClientRect();
          if(box&&box.bottom<120)canvas.current?.scrollIntoView?.({block:"center"});
        }
        const p=floorAt(x,y);
        if(p&&(p.x!==cursor.x||p.z!==cursor.z))point(p);
        if(!p||!ghost?.inside)float({x,y,inside:!!p});
      },
      onPointerUp:(e:React.PointerEvent<HTMLButtonElement>)=>{
        const drag=carry.current;
        if(!drag||drag.id!==e.pointerId)return;
        endCarry();
        if(!drag.active)return;
        const p=floorAt(e.clientX,e.clientY);
        if(!p){cancelAdd();return;}
        point(p);put(p,-1,item,turn);
      },
      onPointerCancel:()=>{if(carry.current?.active)cancelAdd();else endCarry();},
      onLostPointerCapture:()=>{if(carry.current?.active)cancelAdd();else endCarry();},
      onClick:(e:React.MouseEvent)=>{
        if(suppressClick.current&&e.detail){suppressClick.current=false;return;}
        selectNew(item);
      }
    };
  }
  function hit(e:React.PointerEvent<HTMLCanvasElement>){
    const rect=e.currentTarget.getBoundingClientRect(),u=Math.floor((e.clientX-rect.left)*width/rect.width),v=Math.floor((e.clientY-rect.top)*height/rect.height);
    return {p:tile(u,v),id:ground?.ids[v*width+u]??-1};
  }
  const selected=layout[picked];
  const capacity=selected?.kind==="cardshelf"?6:selected?.kind==="cardstand"?1:0;
  const shown=selected?.display??[];
  const fixtureItem=layout[browse];
  function configure(patch:Partial<Piece>){
    update(layout.map((p,i)=>i===picked?{...p,...patch}:p),picked);
  }
  const destination=useRef<Point|null>(null);
  useEffect(()=>{
    if(mode==="Walk"&&destination.current){
      walk(route(layout,position.current,destination.current,bounds));
      destination.current=null;
    }
  },[mode]);
  type Option=[string,()=>void,boolean?];
  const [detail,inspect]=useState("");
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
      if(mode!=="Cards"||card.getAttribute("aria-pressed")!=="true")options.push([card.dataset.spot==="empty"?"Display a card":"Manage card",()=>card.click()]);
    }else if(id===-5||mode==="Cards"){
      title="Card display";
    }else if(id===-20&&guest){
      title=guest.name;
      options.push(["Talk to "+guest.name,talkToGuest]);
    }else if(id===-2||mode==="Character"){
      title="Your character";
      const self:Option[]=[["Open phone",()=>openApps("Phone")],["Change outfit",()=>tab("Character")],["Walk mode",()=>tab("Walk")]];
      if(seat)self.unshift(["Stand up",stand]);
      options.push(branch("Actions",self));
    }else if(layout[id]){
      const item=layout[id];
      title=label(item.kind)+(item.kind==="drawer"?" · "+contents(item):"");
      const selectItem=()=>{tab("Build");point({x:item.x,z:item.z});pick(id);choose("");};
      const model=addons[item.kind]?.model??item.kind;
      const pose=model.endsWith("bed")?"Rest":["chair","stool","sofa"].includes(model)?"Sit":"";
      const info:Record<string,string>={...storeNames,aquarium:"Fish tank",pedestal:"Crystal display",gumball:"Capsule dispenser",jukebox:"Retro jukebox",computer:"Desktop computer",laptop:"Laptop",clock:"Grandfather clock",bonsai:"Miniature tree",vase:"Flower arrangement",console:"Arcade cabinet",drawer:"Non-food inventory",sofa:"Three seats",wardrobe:"Change outfits",table:"Dining table",longbed:"Long bed",chair:"Upholstered seat",stool:"Round seat",bed:"Cushioned daybed",desk:"Writing desk",books:"Book collection",lamp:"Accent light",case:"Display cabinet",speaker:"Stereo speaker",plant:"Potted greenery"};
      const use:Option[]=[["Examine",()=>inspect(title+" · "+info[model]+" · "+size(item).join(" × ")+" · "+(pose?pose+" or stand up. ":"Decorative. ")+"Move, rotate or pocket in your room.")]];
      const activity:Record<string,string>={aquarium:"Feed fish",gumball:"Try dispenser",pedestal:"Admire prism",jukebox:"Wave to the beat"};
      if(activity[model])use.unshift([activity[model],()=>interact(item)]);
      if(model==="console")use.unshift(["Play Cosmic Pairs",()=>interact(item)]);
      if(storeNames[item.kind])use.unshift(["Browse display",()=>interact(item)]);
      if(item.kind==="drawer")use.unshift(["Open drawer",()=>interact(item)]);
      if(pose)use.unshift([pose,()=>approachSeat(item,pose)]);
      if(["desk","wardrobe","table"].includes(model))use.unshift([model==="wardrobe"?"Change outfit":model==="desk"?"Read":"Check place settings",()=>interact(item)]);
      if(item.kind==="computer"||item.kind==="laptop"){
        options.push(["Use "+item.kind,()=>{
          if(!hasInternet(solo.here)){inspect("No internet here. Use a computer at home, in a café or at an arcade.");return;}
          if(mode!=="Walk"||dirty){inspect("Save your layout and switch to Walk to use this device.");return;}
          interact(item,true);
        }]);
      }
      if(model==="books")use.unshift(["Read",()=>interact(item)]);
      if(item.kind==="lamp"&&!dirty)use.unshift([local.light?"Turn off":"Turn on",()=>interact(item)]);
      if(model==="case")use.push(["View displays",()=>interact(item)]);
      options.push(branch("Actions",use),branch("Move item",[["Move",selectItem],["Rotate",()=>{
        selectItem();update(layout.map((a,j)=>j===id?{...a,compact:false,turn:(a.turn+1)%4}:a),id);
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
    if(id===-3&&solo.other)options.unshift(["Travel",goDoor]);
    if(card)options.push(["Move card display",()=>selectWallItem(-5)]);
    if(!card&&wallSource(id,port,display)&&(build||mode==="Walk"))
      options.unshift(["Move "+fixtureName(id),()=>selectWallItem(id)]);
    if(!build&&!card&&id!==-3&&(id!==-1||open(layout,p.x,p.z)))options.unshift(["Enter Build Mode",()=>tab("Build")]);
    if(!card&&id!==-2&&mode!=="Character")options.push(["Change outfit",()=>tab("Character")]);
    if(mode==="Cards")options.unshift(["Close display",()=>tab("Walk")]);
    else if(id===-5&&!card)options.unshift(["Open display",openFrame]);
    else if(!layout[id]&&!card)options.push(["View displays",openFrame]);
    show({x,y,title,options});
  }

  function contents(item:Piece){
    return Object.entries(solo.drawers?.[item.uid??""]??{}).filter(([,v])=>v.length).map(([k,v])=>label(k)+" × "+v.length).join(", ")||"Empty";
  }
  const stored=solo.drawers?.[layout[drawer]?.uid??""]??{};
  const drawerKinds=[...new Set([...Object.keys(stored),...Object.keys(design.pocket??{})])]
    .filter(k=>k!=="drawer"&&label(k).toLowerCase().includes(search.toLowerCase())&&((stored[k]?.length??0)||(design.pocket?.[k]??0)))
    .sort((a,b)=>(reverse?-1:1)*a.localeCompare(b));
  return <>
    {mode==="Walk"&&contact&&<button className="route-stop" onClick={stopWalking}>{contact} · Cancel</button>}
    {mode==="Walk"&&goal&&<button className="route-stop" onClick={stopWalking}>Walking to {goal.x+1}, {goal.z+1} · Cancel</button>}
    {mode==="Walk"&&fixtureItem&&<fieldset className="drawer-panel">
      <legend>{fixtureItem.caption||label(fixtureItem.kind)}</legend>
      {!!fixtureItem.products?.length&&<ol>{fixtureItem.products.map((name,i)=><li key={i}>{name||"Unlabeled"}</li>)}</ol>}
      {fixtureItem.display?.length?<div className="store-art">{fixtureItem.display.map(id=><figure key={id}><button aria-label={"Inspect "+cardNames[id]} onClick={()=>{if(inspected===id){stopWalking();examineCard("");}else animate("Card",fixtureItem,()=>examineCard(id));}}>{renderCard(id)}</button><figcaption>{cardNames[id]}</figcaption></figure>)}</div>:
       <p>{["boxcase","deckrack"].includes(fixtureItem.kind)?"Decorative sealed product models · No inventory or trade value.":"Select this fixture in Build to add cards."}</p>}
      {inspected&&<div className="card-detail" key={inspected}>{renderCard(inspected)}<strong>{cardNames[inspected]}</strong>
        <button onClick={()=>examineCard("")}>Put card back</button></div>}
      <button onClick={()=>{stopWalking();viewFixture(-1);}}>Close display</button>
    </fieldset>}
    {mode==="Walk"&&layout[drawer]?.kind==="drawer"&&<fieldset className="drawer-panel" disabled={busy}>
      <legend>Drawer · {contents(layout[drawer])}</legend>
      <input aria-label="Search drawer" placeholder="Search drawer and pocket" value={search} onChange={e=>filterDrawer(e.target.value)}/>
      <button onClick={()=>sortDrawer(!reverse)}>{reverse?"Z–A":"A–Z"}</button>
      {!drawerKinds.length&&<p>Pocket furniture in Build and save it to store it here.</p>}
      {drawerKinds.map(k=><div key={k}>{label(k)}
        {!!design.pocket?.[k]&&<button onClick={()=>task("deposit",drawer+":"+k)}>Store · {design.pocket[k]}</button>}
        {!!stored[k]?.length&&<button onClick={()=>task("retrieve",drawer+":"+k)}>Retrieve · {stored[k].length}</button>}
      </div>)}
      <button onClick={()=>{effects.cue("slide");openDrawer(-1);}}>Close drawer</button>
    </fieldset>}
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
        if(await save(build?{layout}:{look})){redo([]);remember([]);proceed(pending);}
        else ask(null);
      }}>Save and exit</button>
      <button disabled={busy} onClick={()=>{reset();proceed(pending);}}>Discard and exit</button>
      <button disabled={busy} onClick={()=>ask(null)}>Keep building</button>
    </dialog>}
    <div className="play-screen">
    {!photo&&!moving&&!fixture&&dock}
    <div className={"world-view "+(local.surfaces?.brightness||local.surfaces?.saturation?"lit-custom ":"")+quality+(camera.night?" night":" day")+(photo?" clean-shot":"")+(local.light?" illuminated":"")} style={{"--dusk":(1-camera.daylight)*(local.light?.07:.19),"--scale":factor,"--glow":local.surfaces?.glow??"#ffe185","--lum":(+(local.surfaces?.brightness??100))/100,"--sat":(+(local.surfaces?.saturation??100))/100} as React.CSSProperties}
      onContextMenu={e=>{
        e.preventDefault();if(moving||held>=0&&touchHold.current)return;stopPickup();stopHold();drag.current=-1;
        if(!consumed.current||!menu)actions(e.clientX,e.clientY,e.target as Element);
        consumed.current=true;
      }}
      onPointerDownCapture={e=>{
        origin.current=[e.clientX,e.clientY];stopHold();consumed.current=!!menu&&e.button===0;
        if(mode==="Walk"&&!busy&&!menu&&e.button===0&&!e.ctrlKey&&(e.target as Element).closest("[data-spot]")){
          const rect=canvas.current!.getBoundingClientRect();
          ringAt([(e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height]);
          touchHold.current=e.pointerType==="touch";
          drag.current=105;count(pickupSeconds);holding(105);pickup.begin(105,0);
          return;
        }
        if(build||held>=100||e.pointerType!=="touch"||!e.isPrimary)return;
        const {clientX:x,clientY:y,target}=e;
        origin.current=[x,y];
        hold.current=window.setTimeout(()=>{
          consumed.current=true;drag.current=-1;actions(x,y,target as Element);
        },500);
      }}
      onPointerMoveCapture={e=>{if(Math.hypot(e.clientX-origin.current[0],e.clientY-origin.current[1])>10)stopHold();}}
      onPointerUpCapture={e=>{
        if(e.pointerType==="touch"&&!build&&Math.hypot(e.clientX-origin.current[0],e.clientY-origin.current[1])>12)consumed.current=true;
        stopHold();
        if(held===105){stopPickup();drag.current=-1;}
      }} onPointerCancelCapture={()=>{consumed.current=true;stopHold();stopPickup();}}
      onClickCapture={e=>{if(consumed.current&&e.detail){e.preventDefault();e.stopPropagation();consumed.current=false;}}}>
      <canvas width={width} height={height} ref={canvas} tabIndex={0} aria-label={"3D room. "+(build?"Place furniture with the cursor.":mode==="Cards"?"Choose a card spot.":mode==="Character"?"Character preview.":"Tap the floor or use arrow keys to walk.")}
        style={{touchAction:build?"none":"pan-y"}}
        onTouchStart={e=>{if((build||mode==="Walk")&&e.touches.length===2){
          consumed.current=true;stopHold();drag.current=-1;
          const [a,b]=Array.from(e.touches);pinch.current=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
        }}}
        onTouchMove={e=>{if((build||mode==="Walk")&&e.touches.length===2&&pinch.current){
          const [a,b]=Array.from(e.touches),d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
          adjust((d-pinch.current)/180);pinch.current=d;
        }}}
        onPointerDown={e=>{
          if(menu||busy||mode==="Character"||e.button!==0||e.ctrlKey)return;
          if(!build&&(mode!=="Walk"||!wallSource(hit(e).id,port,display)))return;
          stopHold();
          touchHold.current=e.pointerType==="touch";skipRelease.current=false;
          const {id,p}=hit(e);
          e.currentTarget.setPointerCapture(e.pointerId);
          if(moving||adding){
            if(p.x>=0&&p.z>=0&&p.x<bounds[0]&&p.z<bounds[1])point(p);
            return;
          }
          if(fixture){trackFixture(e,true);return;}
          if(wallSource(id,port,display)){
            const rect=e.currentTarget.getBoundingClientRect();
            ringAt([(e.clientX-rect.left)*100/rect.width,(e.clientY-rect.top)*100/rect.height]);
            const token=100-id;
            drag.current=token;count(pickupSeconds);holding(token);pickup.begin(token,0);return;
          }
          drag.current=id;
          if(layout[id]){highlight(id);beginPickup(id,p);}
        }}
        onPointerMove={e=>{
          if(!build&&held<100||busy||menu)return;
          if(fixture){trackFixture(e);return;}
          const {id,p}=hit(e);
          if(moving||adding){
            if(adding&&!floorAt(e.clientX,e.clientY)){edge.current=[0,0];return;}
            const box=e.currentTarget.getBoundingClientRect();
            edge.current=[e.clientX<box.left+18?-1:e.clientX>box.right-18?1:0,e.clientY<box.top+18?-1:e.clientY>box.bottom-18?1:0];
            const x=Math.max(0,Math.min(bounds[0]-1,p.x)),z=Math.max(0,Math.min(bounds[1]-1,p.z));
            if(x!==cursor.x||z!==cursor.z)point({x,z});
          }else{
            highlight(id);
            if(held>=0&&(held>=100?100-id!==held:id!==held)&&Math.hypot(e.clientX-origin.current[0],e.clientY-origin.current[1])>10)stopPickup();
          }
        }}
        onPointerLeave={()=>{edge.current=[0,0];highlight(-1);stopPickup();}}
        onPointerCancel={()=>{stopPickup();drag.current=-1;}}
        onPointerUp={e=>{
          if(photo||menu||consumed.current||busy||mode==="Character"||e.button!==0||e.ctrlKey)return;
          if(mode==="Cards"){tab("Walk");return;}
          if(!build){
            if(mode!=="Walk")return;
            stopPickup();drag.current=-1;
            const target=hit(e);
            if(target.id===-20){talkToGuest();return;}
            if(target.id===-5){openFrame();return;}
            if(target.id===-3){goDoor();return;}
            if(mode==="Walk"&&layout[target.id]){interact(layout[target.id]);return;}
            walk(route(layout,position.current,target.p,bounds));return;
          }
          edge.current=[0,0];stopPickup();
          if(skipRelease.current){skipRelease.current=false;return;}
          if(adding){
            if(e.currentTarget.hasPointerCapture?.(e.pointerId)===false)return;
            const p=floorAt(e.clientX,e.clientY);
            if(p){point(p);put(p,-1);}
            return;
          }
          if(moving){
            const at=floorAt(e.clientX,e.clientY);
            if(at&&e.pointerType!=="touch")drop(at);
            else if(at)point(at);
            return;
          }
          if(fixture)return;
          if(drag.current>=100){
            const token=drag.current;drag.current=-1;
            if(held===token&&100-hit(e).id===token)selectWallItem(100-token);
            return;
          }
          if(!e.currentTarget.hasPointerCapture(e.pointerId))return;
          const {p,id}=hit(e),old=drag.current;drag.current=-1;
          if(old>=0&&old!==id)return;
          if(old>=0&&old===id){pick(id);choose("");point({x:layout[id].x,z:layout[id].z});return;}
          if(p.x<0||p.z<0||p.x>=bounds[0]||p.z>=bounds[1])return;
          point(p);put(p,old>=0?old:picked);
        }}/>
      {!photo&&mode!=="Character"&&<>
        {mode!=="Cards"&&layout.map((p,i)=>{
          if(!p.display?.length||moving&&picked===i)return null;
          const a=p.turn*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
          if(angle.a*c+angle.b*s<.01)return null;
          const single=p.kind==="cardstand",depth=single?.1:.23;
          return p.display.map((id,j)=>{
            const n=single?0:(j%3)*.58-.08,y=single?1.47:j<3?1.64:.67;
            return <div key={i+"-"+id} className="wall-card store-card" style={frameStyle(p.x+c*n+s*depth,p.z-s*n+c*depth,c,-s,y,single?.69:.49,single?.98:.73)}>{renderCard(id)}</div>;
          });
        })}
        {frames.map(([key,val])=>{
          const [,side,n]=key.split(":"),i=+n;
          if(port?.[0]===(side==="top"?"front":side)&&port[1]===i)return null;
          const plane=side==="top"?[i,-.19,1,0,angle.a]:side==="bottom"?[i,bounds[1]-.81,-1,0,-angle.a]:
            side==="left"?[-.19,i,0,-1,angle.b]:[bounds[0]-.81,i,0,1,-angle.b];
          return plane[4]>0?<div key={key} className="wall-card" style={frameStyle(plane[0],plane[1],plane[2],plane[3],2,.78,1.28)}>{framed[+val.slice(4)]}</div>:null;
        })}
        {mode==="Cards"&&<button type="button" className="display-close" disabled={busy} onClick={()=>tab("Walk")}>× Close display</button>}
        {(plane[4]>0||mode==="Cards")&&<div className={"case-plane"+(build?" building":"")} style={mode==="Cards"?{left:"50%",top:"26%",width:"62%",height:"39%",transform:"translate(-50%,-50%)",zIndex:4,background:"#19152f"}:
          frameStyle(plane[0],plane[1],plane[2],plane[3],1.94,4.75,2.3)}>{children}</div>}
        {mode==="Walk"&&!photo&&(warning||goal)&&[warning??goal!].map(tile=>
          <span key="target" className={"use-target"+(warning?" blocked":"")} aria-hidden="true"
            style={{left:Math.max(5,Math.min(95,(480+(screen(tile).x-left-5)*80*factor)/9.6))+"%",top:Math.max(7,Math.min(93,(277+(screen(tile).z-top)*42.39)*factor/6.4))+"%"}}>{warning?"×":"↓"}</span>)}
        {fixture?.shadow&&<span className="wall-shadow" role="status">{fixtureName(fixture.id)} · {fixture.to[0]==="front"?"top":fixture.to[0]} {fixture.to[1]+1} · {ready?"Tap to set position":blocked(fixture.to)}</span>}
        {build&&placed&&<i aria-hidden="true" className="place-pulse" onAnimationEnd={()=>flash(null)} style={{left:(480+(screen(placed).x-left-5)*80*factor)/9.6+"%",top:(277+(screen(placed).z-top)*42.39)*factor/6.4+"%"}}/>}
        {held>=100&&<span className="pickup-tag" style={{left:Math.max(12,Math.min(88,ring[0]))+"%",top:Math.max(14,ring[1]-4)+"%"}}><b>{seconds}</b></span>}
        {build&&!fixture&&held<100&&!moving&&!adding&&highlightTile&&<span className="pickup-tag" style={{left:Math.min(84,Math.max(16,(480+(screen(highlightTile).x-left-5)*80*factor)/9.6))+"%",top:Math.max(13,Math.min(88,(277+((screen(highlightTile).z-top)*.53-1.45)*80)*factor/6.4))+"%"}}>
          {held>=0?<b>{seconds}</b>:label(highlightItem.kind)+" · Hold 3s"}
        </span>}
        {build&&!moving&&<button className="exit-build" onClick={()=>tab("Walk")}>Exit Build</button>}
        {solo.other&&<button className="travel-door" onClick={goDoor}>{solo.link==="stairs"?"↗":"▣"} {solo.here==="shop"?"Greenhouse":"Home"}</button>}
        {!lock&&local.sample&&<span className="window-print">{prints[local.sample]}</span>}
      </>}

      {!photo&&quality!=="Low"&&mode!=="Character"&&local.light&&layout.map((item,i)=>item.kind==="lamp"&&
        <i className="lamp-glow" key={i} aria-hidden="true" style={{left:(480+(screen(item).x-left-5)*80*factor)/9.6+"%",top:(277+((screen(item).z-top)*.53-1.28)*80)*factor/6.4+"%",width:factor*17+"%"}}/>)}
      {!photo&&!simple&&camera.effect!=="Clear"&&<div className="atmosphere" aria-hidden="true">
        {Array.from({length:quality==="High"?38:14},(_,i)=><i key={i} style={{left:(i*37%101)+"%",animationDelay:-(i*.43)+"s",animationDuration:camera.effect==="Rain"?"1.2s":4+i%4+"s"}}>{camera.effect==="Rain"?"╱":camera.effect==="Snow"?"❄":camera.effect==="Leaves"?"❧":"✧"}</i>)}
      </div>}
      <canvas className="scene-front" ref={foreground} width={width} height={layerHeight} aria-hidden="true"/>
    </div>
    </div>
    {build&&fixture&&<div ref={movePanel} className="wall-move">
      <strong>Move {fixtureName(fixture.id)}</strong>
      <small>Controller · ↑ ↓ wall · ← → position · A save · B cancel</small>
      {!ready&&<small role="status">{blocked(fixture.to)}</small>}
      <label>Destination wall<select value={fixture.to[0]} onChange={e=>{
        const side=e.target.value;
        lockView([1,1,4,2][faces.indexOf(side)]);
        const n=Array.from({length:side==="left"||side==="right"?bounds[1]:bounds[0]},(_,i)=>i).find(i=>!blocked([side,i]));
        selectFixture({...fixture,shadow:false,to:[side,n??0]});
      }}>{faces.map(f=><option key={f} value={f}>{f==="front"?"top":f}</option>)}</select></label>
      <label>Wall position<select value={fixture.to[1]} onChange={e=>selectFixture({...fixture,shadow:false,to:[fixture.to[0],+e.target.value]})}>
        {Array.from({length:["left","right"].includes(fixture.to[0])?bounds[1]:bounds[0]},(_,i)=>{
          const reason=blocked([fixture.to[0],i]);
          return <option key={i} value={i} disabled={!!reason}>{i+1}{reason?" · "+reason:""}</option>;
        })}
      </select></label>
      <button disabled={!ready||busy||dirty||previewing} onClick={placeFixture}>Save position</button>
      <button onClick={cancelFixture}>Cancel move</button>
      <small>{fixture.shadow?"Move to a wall and tap to pin the shadow.":ready?"Preview · Save position to keep this move.":"Choose a free position on this wall or another wall."}</small>
    </div>}
    {adding&&ghost&&createPortal(<div aria-hidden="true" className={"tray-ghost"+(ghost.inside?" over-floor":"")}
      style={{transform:"translate3d("+ghost.x+"px,"+ghost.y+"px,0)"}}>
      <div><Thumbnail kind={kind} addons={addons}/><span>{label(kind)}</span></div>
    </div>,document.body)}
    {adding&&<div className="shadow-tools"><strong role="status">{label(kind)} · {valid?"Click a tile or release to place":reason}</strong>
      <button onClick={()=>rotate((turn+1)%4)}>Rotate · R</button>
      <button onClick={cancelAdd}>Cancel placement</button>
    </div>}
    {moving&&<div className="shadow-tools"><strong role="status">{label(candidate.kind)} · {valid?"✓ Fits":"× "+reason}</strong>
      <button onClick={()=>rotate((turn+1)%4)}>Rotate · R</button><button disabled={!valid} onClick={()=>drop()}>Place</button><button onClick={cancelMove}>Cancel move</button>
    </div>}
    {mode==="Walk"&&!seat&&drawer<0&&layout.map((p,i)=>p.kind==="drawer"&&<button key={i} onClick={()=>interact(p)}>Open drawer · {p.x+1}, {p.z+1}</button>)}
    {mode==="Walk"&&!seat&&layout.some(p=>p.kind==="console")&&<button onClick={()=>interact(layout.find(p=>p.kind==="console")!)}>Play at arcade cabinet</button>}
    {mode==="Walk"&&!seat&&layout.some(p=>(p.model??p.kind).endsWith("bed"))&&<button className="rest-action" onClick={()=>interact(layout.find(p=>(p.model??p.kind).endsWith("bed")&&!p.compact&&seatPath(layout,pos,p,bounds))??layout.find(p=>(p.model??p.kind).endsWith("bed"))!)}>Rest in bed</button>}
    {seat&&<button onClick={stand}>{seat.pose==="Rest"?"Resting":"Seated"} · Stand up</button>}
    {detail&&<div className="item-info" role="status">{detail} <button onClick={()=>{warn(null);inspect("");}}>Close</button></div>}
    <div className="room-quick">
      {photo?<><button onClick={photograph}>Save PNG</button><button onClick={()=>posePhoto(false)}>Exit photo</button><small>Private labels and cards hidden</small></>:<>
        <small>{build?"Hold 3s to move · B to exit":mode==="Cards"?"Choose a spot to edit. Tap it again or press Esc to close.":mode==="Character"?"Choose an outfit and save.":"Right-click or hold · B to build"}</small>
        {(mode==="Walk"||build)&&<>
          <button aria-label="Rotate view left" title="[" onClick={()=>swivel(-1)}>↶</button>
          <button title="Return to front view" onClick={()=>lockView(0)}>{corners[lock]} · Reset view</button>
          <button aria-label="Rotate view right" title="]" onClick={()=>swivel(1)}>↷</button>
          <button aria-label="Zoom out" onClick={()=>adjust(-.2)}>−</button>
          <button onClick={()=>camera.set(follow?0:1.35)}>{follow?"Whole floor":"Close view"}</button>
          <button aria-label="Zoom in" onClick={()=>adjust(.2)}>+</button>
          <button onClick={()=>{if(build)point(pos);camera.set(1.2);}}>Find me</button>
          {!build&&<button aria-pressed={run} onClick={()=>sprint(!run)}>Run</button>}
        </>}
        {!build&&<button onClick={()=>posePhoto(true)}>Photo mode</button>}
        {!build&&mode!=="Character"&&["Wave","Cheer"].map(name=><button key={name} onClick={()=>{stopWalking();sit(null);gesture(name);}}>{name}</button>)}
      </>}
    </div>
    {questPanel&&mode==="Walk"&&createPortal(<><Projects key={solo.here} solo={solo} plant={questPlant} lamp={questLamp} task={task} layout={layout} filled={filled} read={()=>{closeDevice();read();}} travel={()=>{closeDevice();tab("Travel");}} build={kind=>{closeDevice();startBuilding(kind);}}/><Mastery featured={favoriteCard?cardNames[favoriteCard]:undefined} conversation={conversation} solo={solo} task={task} busy={busy} /></>,questPanel)}
    {panel&&createPortal(<details className="graphics"><summary>Graphics · {quality}</summary>
      <label>Detail<select value={quality} onChange={e=>camera.graphics(e.target.value)}>{["Low","Medium","High"].map(k=><option key={k}>{k}</option>)}</select></label>
      <label>Weather<select value={camera.weather} onChange={e=>camera.sky(e.target.value)}>{["Seasonal","Clear","Snow","Rain","Leaves","Sparks"].map(k=><option key={k}>{k}</option>)}</select></label>
      <small>{camera.season} · {camera.night?"Night":"Day"} · Local clock. Gamepad stick to move, A to use, shoulders to zoom.</small>
    </details>,panel)}
    {(build||mode==="Walk")&&<div className="world-controls">
      <div className="world-pad">{Object.keys(dirs).map((dir,i)=><button key={dir} aria-label={(build?"Cursor ":"Walk ")+dir.slice(5)} onClick={()=>{if(!build)stopWalking();step(dir);}}>{"←→↑↓"[i]}</button>)}</div>
      <small>{build?`Tile ${cursor.x+1}, ${cursor.z+1}`:`WASD · E to use · Tap floor  /  ${pos.x+1}, ${pos.z+1}`}</small>
    </div>}
    {panel&&(build||mode==="Character")&&createPortal(<fieldset className="design-tools" disabled={busy||moving}>
      {build?<><p>Tap a wall fixture for controls or hold for 3 seconds to move its shadow. Hold furniture for 3 seconds. Gold arrows mark usable space.</p>
        {["computer","laptop"].includes(kind)&&<small>Save your layout, then right-click or hold the device in Walk. {hasInternet(solo.here)?"Internet available.":"No internet in this room."}</small>}
        {port&&<button disabled={busy||dirty||previewing||moving} onClick={()=>selectWallItem(-3)}>Move {solo.link||"door"}</button>}
        <button disabled={busy||dirty||previewing||moving} onClick={()=>selectWallItem(-5)}>Move card display</button>
        {faces.map((face,index)=>Array.from({length:index===1||index===2?bounds[1]:bounds[0]},(_,i)=>{
          if(port?.[0]===face&&port[1]===i||!material("windows",wallContent(finishes,[face,i])))return null;
          const id=wallId(index,i);
          return <button key={id} disabled={dirty||previewing} onClick={()=>selectWallItem(id)}>Move window · {face==="front"?"top":face} {i+1}</button>;
        }))}
        {local.packedSurfaces&&<button disabled={dirty||previewing} onClick={()=>saveWindows(local.packedSurfaces!)}>Restore packed décor</button>}
        {selected&&storeNames[selected.kind]&&<div className="fixture-edit">
          <strong>{label(selected.kind)}</strong>
          <label>Display name<input maxLength={48} value={selected.caption??""} onChange={e=>configure({caption:e.target.value})}/></label>
          {capacity?<><small>{shown.length} / {capacity} · Save layout to keep these cards.</small>
            {shown.map(id=><button key={id} onClick={()=>configure({display:shown.filter(k=>k!==id)})}>Remove · {cardNames[id]}</button>)}
            {shown.length<capacity&&<><label>Search collection<input type="search" value={cardFilter} onChange={e=>searchCards(e.target.value)}/></label>
              <div className="shop-list">{Object.keys(cardNames).filter(id=>!shown.includes(id)&&cardNames[id].toLowerCase().includes(cardFilter.toLowerCase())).slice(0,20).map(id=>
                <button key={id} onClick={()=>configure({display:[...shown,id]})}>Add · {cardNames[id]}</button>)}</div></>}
          </>:<><small>Labels for decorative models only. These do not add inventory.</small>
            {Array.from({length:selected.kind==="boxcase"?6:4},(_,i)=><label key={i}>{selected.kind==="boxcase"?"Box":"Deck"} {i+1}
              <input maxLength={48} value={selected.products?.[i]??""} onChange={e=>{
                const products=Array.from({length:Math.max(i+1,selected.products?.length??0)},(_,j)=>selected.products?.[j]??"");
                products[i]=e.target.value;configure({products});
              }}/></label>)}</>}
        </div>}
        {selected?.kind==="drawer"&&<small>Contents · {contents(selected)}</small>}
        {(kind||selected)&&<strong role="status">{footprint.join(" × ")} tiles · {valid?"✓ Fits":"× Blocked"}</strong>}
        <SurfaceTray disabled={dirty||previewing||!!fixture||!!kind||busy} advanced={advanced}
          targetAt={(x,y)=>{
            const rect=canvas.current?.getBoundingClientRect();
            if(!rect||!ground||x<rect.left||y<rect.top||x>=rect.right||y>=rect.bottom)return;
            const u=Math.floor((x-rect.left)*width/rect.width),v=Math.floor((y-rect.top)*height/rect.height);
            return targets[-ground.ids[v*width+u]-10];
          }}
          apply={async(item,target)=>{
            const next=coat(finishes,item,target,bounds[0]);
            return !!next&&await saveWindows(next);
          }}/>
        <label>Search inventory<input type="search" value={query} onChange={e=>find(e.target.value)}/></label>
        <div><strong>Pocket</strong>{pocket.length===0?"Empty":pocket.filter(([key])=>key.includes(query.toLowerCase())).map(([key,n])=>
          <button key={key} className="pocket-pick" {...trayProps(key)}>{label(key)} × {n}</button>)}</div>
        <label>Category<select value={category} onChange={e=>filterCategory(e.target.value)}>
          {["All","Favorites",...Object.keys(categories)].map(c=><option key={c}>{c}</option>)}
        </select></label>
        {selected&&<div className="room-templates">{[["Aurora","#55d6ca"],["Bubblegum","#f475b8"],["Stardust","#8173ef"]].map(([name,tint])=>
          <button key={name} onClick={()=>update(layout.map((p,i)=>i===picked?{...p,tint}:p),picked)}>{name}</button>)}</div>}
        {selected&&<label>Furniture color<input type="color" value={selected.tint||"#42c6b7"} onChange={e=>update(layout.map((p,i)=>i===picked?{...p,tint:e.target.value}:p),picked)}/></label>}
        {selected?.tint&&<button onClick={()=>update(layout.map((p,i)=>i===picked?{...p,tint:""}:p),picked)}>Original color</button>}
        <small>Drag a picture onto the floor or tap an item, then a tile.</small>
        <div className="piece-tray" aria-label="Furniture tray">
          {items.filter(k=>category==="All"||(category==="Favorites"?solo.favorites:categories[category]).includes(k)).filter(k=>label(k).toLowerCase().includes(query.toLowerCase())).map(k=><button type="button" key={k} aria-pressed={kind===k} {...trayProps(k)}>
            <Thumbnail kind={k} addons={addons}/><span>{label(k)}</span><small>{size({kind:k,x:0,z:0,turn:0}).join(" × ")}</small>
          </button>)}
        </div>
        <label>Add furniture<select value={kind} onChange={e=>selectNew(e.target.value)}>
          <option value="">Choose item</option>{[...items,...Object.keys(addons).filter(k=>addons[k].category==="furniture")].filter(k=>k.includes(query.toLowerCase())||k===kind).sort((a,b)=>Number(solo.favorites.includes(b))-Number(solo.favorites.includes(a))).map(k=><option key={k} value={k}>{solo.favorites.includes(k)?"★ ":""}{label(k)}</option>)}
        </select></label>
        {kind&&<button onClick={()=>task("favorite",kind)}>{solo.favorites.includes(kind)?"Unfavorite":"Favorite"} {label(kind)}</button>}
        <div><button disabled={dirty} onClick={()=>task("snapshot")}>Snapshot saved layout</button>
        {local.snapshot&&<button onClick={()=>update(local.snapshot!.map(({uid,...p})=>layout.some(q=>q.uid===uid)?{...p,uid}:p))}>Preview snapshot</button>}</div>
        <label>Move existing · {layout.length}/{roomCapacity}<select value={picked} onChange={e=>{const p=layout[+e.target.value];if(p)point({x:p.x,z:p.z});pick(+e.target.value);choose("");}}>
          <option value={-1}>Select on floor</option>{layout.map((p,j)=><option key={j} value={j}>{label(p.kind)}{p.compact?" (compact)":""} · {p.x+1}, {p.z+1}</option>)}
        </select></label>
        <div className="build-dock"><button disabled={!selected&&!kind} onClick={()=>put(cursor)}>Place here</button>
        <button disabled={!selected&&!kind} onClick={()=>selected?update(layout.map((v,j)=>j===picked?{...v,compact:false,turn:(v.turn+1)%4}:v),picked):rotate((turn+1)%4)}>Rotate</button>
        {selected?.compact&&<button onClick={()=>update(layout.map((p,j)=>j===picked?{...p,compact:false}:p),picked)}>Full size</button>}
        <button disabled={!selected} onClick={()=>update(layout.filter((_,j)=>j!==picked))}>Pocket</button>
        <button disabled={!history.length} onClick={()=>{redo([...future,layout]);arrange(history[history.length-1]);remember(history.slice(0,-1));pick(-1);tell("");}}>Undo</button>
        <button disabled={!future.length} onClick={()=>{remember([...history,layout]);arrange(future.at(-1)!);redo(future.slice(0,-1));pick(-1);choose("");}}>Redo build</button>
        </div><div className="room-templates"><button onClick={()=>update(bedroom())}>Bedroom layout</button>
        <button onClick={()=>update(starter().layout.map(p=>({...p,x:11-p.x-size(p)[0],turn:0})))}>Mirror studio</button>
        <button onClick={()=>update(starter().layout)}>Starter layout</button></div>
      </>:<div className="closet">{(Object.keys(choices) as (keyof Look)[]).map(cat=><label key={cat}>
        {({color:"Top color",dye:"Hair color",legs:"Bottoms"} as Record<string,string>)[cat]??label(cat)}
        <select value={look[cat]} onChange={e=>{dress({...look,[cat]:e.target.value});tell("");}}>
          {[...choices[cat],...Object.keys(addons).filter(k=>addons[k].category===cat)].map(k=><option key={k} value={k}>{label(k)}</option>)}
        </select></label>)}</div>}
      {!build&&<div><button disabled={dirty} onClick={()=>task("outfit")}>Store outfit preset</button>{solo.outfits.map((v,i)=><button key={i} onClick={()=>dress(v)}>Look {i+1}</button>)}</div>}
      <div className="save-dock"><button className="commit-design" disabled={!dirty} onClick={async()=>{
        if(await save(build?{layout}:{look})){redo([]);remember([]);tell("Changes applied.");}
      }}>{build?"Save layout":"Save outfit"}</button>
      <button disabled={!dirty} onClick={reset}>Discard</button></div>
      <small role="status">{dirty?"Unsaved preview. ":""}{hint}</small>
    </fieldset>,panel)}
  </>;
}
